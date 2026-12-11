import { BadRequestException, Injectable,UnauthorizedException } from "@nestjs/common";
import { DatabaseService } from "../database/database.service";
import { readConfig } from "../config";
import { AccountMailService } from "./account-mail.service";
import { hashPassword,verifyPassword } from "./credentials";
import { newSession, sessionHash } from "./session";

type Purpose = "verify-email" | "reset-password";
const policyVersion = "learning-data-v1";

@Injectable()
export class AccountSecurityService {
  constructor(
    private readonly db: DatabaseService,
    private readonly mail: AccountMailService,
  ) {}

  capabilities() {
    return {
      emailDelivery: this.mail.available,
      mfaEnrollment: Boolean(readConfig().AUTH_ENCRYPTION_KEY),
      policyVersion,
    };
  }

  async summary(userId: string, currentToken: string) {
    const {
      rows: [profile],
    } = await this.db.query(
      `
      SELECT u.email,u.password_change_required AS "mustChangePassword",u.email_verified_at AS "emailVerifiedAt",c.policy_version AS "consentVersion",c.accepted_at AS "consentAt",
        m.enabled_at AS "mfaEnabledAt",
        (SELECT count(*)::int FROM mam_han.mfa_recovery_codes r WHERE r.user_id=u.id AND r.used_at IS NULL) AS "recoveryCodesRemaining"
      FROM mam_han.users u LEFT JOIN mam_han.data_consents c ON c.user_id=u.id
      LEFT JOIN mam_han.user_mfa m ON m.user_id=u.id WHERE u.id=$1
    `,
      [userId],
    );
    const { rows: sessions } = await this.db.query(
      `
      SELECT id,created_at AS "createdAt",expires_at AS "expiresAt",token_hash=$2 AS current
      FROM mam_han.sessions WHERE user_id=$1 AND expires_at>now() ORDER BY created_at DESC LIMIT 50
    `,
      [userId, sessionHash(currentToken)],
    );
    return { ...profile, sessions, ...this.capabilities() };
  }

  async consent(userId: string, accepted: boolean) {
    if (!accepted)
      throw new BadRequestException({
        code: "CONSENT_REQUIRED",
        message: "Explicit consent is required.",
      });
    const {
      rows: [consent],
    } = await this.db.query(
      `
      INSERT INTO mam_han.data_consents(user_id,policy_version) VALUES ($1,$2)
      ON CONFLICT(user_id) DO UPDATE SET policy_version=EXCLUDED.policy_version,accepted_at=now()
      RETURNING policy_version AS "policyVersion",accepted_at AS "acceptedAt"
    `,
      [userId, policyVersion],
    );
    return consent;
  }
  async changePassword(userId:string,currentToken:string,password:string,newPassword:string){
    if(password===newPassword)throw new BadRequestException({code:'PASSWORD_UNCHANGED',message:'Choose a different new password.'});
    const newHash=await hashPassword(newPassword);
    await this.db.transaction(async client=>{
      const {rows:[user]}=await client.query<{password_hash:string}>('SELECT password_hash FROM mam_han.users WHERE id=$1 FOR UPDATE',[userId]);
      if(!user||!await verifyPassword(password,user.password_hash))throw new UnauthorizedException({code:'INVALID_CREDENTIALS',message:'Current password is incorrect.'});
      const tokenHash=sessionHash(currentToken);
      if(!(await client.query('SELECT 1 FROM mam_han.sessions WHERE user_id=$1 AND token_hash=$2 AND expires_at>now()',[userId,tokenHash])).rows.length)throw new UnauthorizedException();
      await client.query('UPDATE mam_han.users SET password_hash=$2,password_change_required=false,bootstrap_expires_at=NULL WHERE id=$1',[userId,newHash]);
      await client.query('DELETE FROM mam_han.sessions WHERE user_id=$1 AND token_hash<>$2',[userId,tokenHash]);
    });return{completed:true};
  }

  async revokeOtherSessions(userId: string, currentToken: string) {
    await this.db.query(
      "DELETE FROM mam_han.sessions WHERE user_id=$1 AND token_hash<>$2",
      [userId, sessionHash(currentToken)],
    );
  }

  async requestReset(email: string) {
    this.mail.assertAvailable();
    const {
      rows: [user],
    } = await this.db.query<{ id: string; email: string }>(
      "SELECT id,email FROM mam_han.users WHERE email=$1",
      [email.trim().toLowerCase()],
    );
    if (user) await this.issue(user, "reset-password");
    return { accepted: true };
  }

  async requestVerification(userId: string) {
    this.mail.assertAvailable();
    const {
      rows: [user],
    } = await this.db.query<{
      id: string;
      email: string;
      email_verified_at: Date | null;
    }>("SELECT id,email,email_verified_at FROM mam_han.users WHERE id=$1", [
      userId,
    ]);
    if (!user.email_verified_at) await this.issue(user, "verify-email");
    return { accepted: true };
  }

  private async issue(user: { id: string; email: string }, purpose: Purpose) {
    const challenge = newSession(30 * 60_000);
    const created = await this.db.transaction(async (client) => {
      await client.query(
        "SELECT id FROM mam_han.users WHERE id=$1 FOR UPDATE",
        [user.id],
      );
      // Cooldown avoids email flooding across concurrent requests and processes.
      const { rows } = await client.query(
        "SELECT 1 FROM mam_han.account_challenges WHERE user_id=$1 AND purpose=$2 AND created_at>now()-interval '60 seconds'",
        [user.id, purpose],
      );
      if (rows.length) return false;
      await client.query(
        "DELETE FROM mam_han.account_challenges WHERE user_id=$1 AND purpose=$2",
        [user.id, purpose],
      );
      await client.query(
        "INSERT INTO mam_han.account_challenges(token_hash,user_id,purpose,expires_at) VALUES ($1,$2,$3,$4)",
        [sessionHash(challenge.token), user.id, purpose, challenge.expiresAt],
      );
      return true;
    });
    if (created) {
      const path =
        purpose === "verify-email" ? "/verify-email" : "/reset-password";
      const link = `${readConfig().WEB_ORIGIN}${path}#token=${challenge.token}`;
      await this.mail.send({ to: user.email, purpose, link });
    }
  }

  async consume(token: string, purpose: Purpose, newPassword?: string) {
    const passwordHash = newPassword
      ? await hashPassword(newPassword)
      : undefined;
    await this.db.transaction(async (client) => {
      const tokenHash = sessionHash(token);
      const lookup = await client.query<{ user_id: string }>(
        "SELECT user_id FROM mam_han.account_challenges WHERE token_hash=$1 AND purpose=$2",
        [tokenHash, purpose],
      );
      const userId = lookup.rows[0]?.user_id;
      if (!userId) throw this.invalidLink();
      await client.query(
        "SELECT id FROM mam_han.users WHERE id=$1 FOR UPDATE",
        [userId],
      );
      const challenge = await client.query(
        `SELECT 1 FROM mam_han.account_challenges WHERE token_hash=$1 AND purpose=$2 AND consumed_at IS NULL AND expires_at>now() FOR UPDATE`,
        [tokenHash, purpose],
      );
      if (!challenge.rows.length) throw this.invalidLink();
      if (purpose === "reset-password") {
        if (!passwordHash) throw this.invalidLink();
        await client.query(
          "UPDATE mam_han.users SET password_hash=$2,password_change_required=false,bootstrap_expires_at=NULL WHERE id=$1",
          [userId, passwordHash],
        );
        await client.query("DELETE FROM mam_han.sessions WHERE user_id=$1", [
          userId,
        ]);
      } else {
        await client.query(
          "UPDATE mam_han.users SET email_verified_at=COALESCE(email_verified_at,now()) WHERE id=$1",
          [userId],
        );
      }
      await client.query(
        "UPDATE mam_han.account_challenges SET consumed_at=now() WHERE user_id=$1 AND purpose=$2",
        [userId, purpose],
      );
    });
    return { completed: true };
  }
  private invalidLink() {
    return new BadRequestException({
      code: "INVALID_ACCOUNT_LINK",
      message: "This account link is invalid or expired.",
    });
  }
}
