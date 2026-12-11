import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import * as OTPAuth from "otpauth";
import { DatabaseService } from "../database/database.service";
import { verifyPassword } from "./credentials";
import { decryptSecret, encryptSecret } from "./security-crypto";
import { randomBytes } from "node:crypto";
import { sessionHash } from "./session";

function invalidCode() {
  return new UnauthorizedException({
    code: "MFA_INVALID",
    message: "Use a new valid authenticator code.",
  });
}

@Injectable()
export class MfaService {
  constructor(private readonly db: DatabaseService) {}
  private totp(secret?: string, label = "Mầm Hán") {
    return new OTPAuth.TOTP({
      issuer: "Mầm Hán",
      label,
      algorithm: "SHA1",
      digits: 6,
      period: 30,
      secret: secret
        ? OTPAuth.Secret.fromBase32(secret)
        : new OTPAuth.Secret({ size: 20 }),
    });
  }
  async provePassword(userId: string, password: string) {
    const {
      rows: [user],
    } = await this.db.query<{ password_hash: string }>(
      "SELECT password_hash FROM mam_han.users WHERE id=$1",
      [userId],
    );
    if (!user || !(await verifyPassword(password, user.password_hash)))
      throw new UnauthorizedException({
        code: "INVALID_CREDENTIALS",
        message: "Invalid credentials.",
      });
    return user.password_hash;
  }
  async enroll(userId: string, password: string) {
    await this.provePassword(userId, password);
    const totp = this.totp();
    const encrypted = encryptSecret(totp.secret.base32);
    const { rows } = await this.db.query(
      `
      INSERT INTO mam_han.user_mfa (user_id,encrypted_secret) VALUES ($1,$2)
      ON CONFLICT(user_id) DO UPDATE SET encrypted_secret=EXCLUDED.encrypted_secret,created_at=now(),last_used_step=NULL
      WHERE mam_han.user_mfa.enabled_at IS NULL RETURNING user_id
    `,
      [userId, encrypted],
    );
    if (!rows.length)
      throw new ConflictException({
        code: "MFA_ALREADY_ENABLED",
        message: "MFA is already enabled.",
      });
    return { secret: totp.secret.base32, otpauthUrl: totp.toString() };
  }
  async verify(
    userId: string,
    code: string,
    options: {
      confirm?: boolean;
      disable?: boolean;
      currentTokenHash?: Buffer;
      passwordProof?: string;
    } = {},
  ) {
    const {
      confirm = false,
      disable = false,
      currentTokenHash,
      passwordProof,
    } = options;
    return this.db.transaction(async (client) => {
      const {
        rows: [currentUser],
      } = await client.query<{ password_hash: string }>(
        "SELECT password_hash FROM mam_han.users WHERE id=$1 FOR UPDATE",
        [userId],
      );
      if (
        !currentUser ||
        (passwordProof && currentUser.password_hash !== passwordProof)
      )
        throw new UnauthorizedException();
      if (currentTokenHash) {
        const active = await client.query(
          "SELECT 1 FROM mam_han.sessions WHERE user_id=$1 AND token_hash=$2 AND expires_at>now()",
          [userId, currentTokenHash],
        );
        if (!active.rows.length) throw new UnauthorizedException();
      }
      const {
        rows: [record],
      } = await client.query<{
        encrypted_secret: string;
        enabled_at: Date | null;
        last_used_step: string | null;
        created_at: Date;
      }>(
        "SELECT encrypted_secret,enabled_at,last_used_step,created_at FROM mam_han.user_mfa WHERE user_id=$1 FOR UPDATE",
        [userId],
      );
      if (
        !record ||
        (!confirm && !record.enabled_at) ||
        (confirm &&
          !record.enabled_at &&
          Date.now() - record.created_at.getTime() > 600_000)
      )
        throw invalidCode();
      if (code.startsWith("R-") && record.enabled_at && !confirm) {
        const used = await client.query(
          "UPDATE mam_han.mfa_recovery_codes SET used_at=now() WHERE user_id=$1 AND code_hash=$2 AND used_at IS NULL RETURNING user_id",
          [userId, sessionHash(code)],
        );
        if (!used.rows.length) throw invalidCode();
      } else {
        const delta = this.totp(
          decryptSecret(record.encrypted_secret),
        ).validate({ token: code, window: 1 });
        const step = Math.floor(Date.now() / 30_000) + (delta ?? 0);
        if (
          delta === null ||
          (record.last_used_step !== null &&
            step <= Number(record.last_used_step))
        )
          throw invalidCode();
        await client.query(
          "UPDATE mam_han.user_mfa SET last_used_step=$2,enabled_at=COALESCE(enabled_at,now()) WHERE user_id=$1",
          [userId, step],
        );
      }
      if (disable) {
        await client.query("DELETE FROM mam_han.user_mfa WHERE user_id=$1", [
          userId,
        ]);
        await client.query("DELETE FROM mam_han.sessions WHERE user_id=$1", [
          userId,
        ]);
      }
      if (confirm) {
        if (record.enabled_at)
          throw new ConflictException({
            code: "MFA_ALREADY_ENABLED",
            message: "MFA is already enabled.",
          });
        const recoveryCodes = Array.from(
          { length: 8 },
          () => `R-${randomBytes(12).toString("base64url")}`,
        );
        await client.query(
          "DELETE FROM mam_han.mfa_recovery_codes WHERE user_id=$1",
          [userId],
        );
        await client.query(
          "INSERT INTO mam_han.mfa_recovery_codes(user_id,code_hash) SELECT $1,UNNEST($2::bytea[])",
          [userId, recoveryCodes.map(sessionHash)],
        );
        if (currentTokenHash) {
          await client.query(
            "DELETE FROM mam_han.sessions WHERE user_id=$1 AND token_hash<>$2",
            [userId, currentTokenHash],
          );
          await client.query(
            "UPDATE mam_han.sessions SET mfa_verified_at=now() WHERE user_id=$1 AND token_hash=$2",
            [userId, currentTokenHash],
          );
        }
        return { recoveryCodes };
      }
    });
  }
  async checkLogin(userId: string, code?: string) {
    const {
      rows: [record],
    } = await this.db.query<{ enabled: boolean }>(
      "SELECT enabled_at IS NOT NULL AS enabled FROM mam_han.user_mfa WHERE user_id=$1",
      [userId],
    );
    if (!record?.enabled) return false;
    if (!code)
      throw new UnauthorizedException({
        code: "MFA_REQUIRED",
        message: "Authenticator code required.",
      });
    await this.verify(userId, code);
    return true;
  }
  async disable(userId: string, password: string, code: string) {
    const passwordProof = await this.provePassword(userId, password);
    await this.verify(userId, code, { disable: true, passwordProof });
  }
}
