import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { DatabaseService } from "../database/database.service";
import { TrialClaimService } from "../trial/trial-claim.service";
import { hashPassword, verifyPassword } from "./credentials";
import type { LoginDto, RegisterDto } from "./identity.dto";
import { newSession, sessionHash, type Principal } from "./session";
import { identityPolicy } from "../config";
import { MfaService } from "./mfa.service";
import { RuntimeSettingsService } from '../settings/runtime-settings.module';

@Injectable()
export class IdentityService {
  constructor(
    private readonly db: DatabaseService,
    private readonly trial: TrialClaimService,
    private readonly mfa: MfaService,
    private readonly settings:RuntimeSettingsService,
  ) {}

  async register(input: RegisterDto, trialToken?: string) {
    await this.settings.assertEnabled('registrationEnabled');
    if (identityPolicy().requireConsent && !input.acceptPolicy)
      throw new BadRequestException({
        code: "CONSENT_REQUIRED",
        message: "Accept the learning data notice before registering.",
      });
    const hash = await hashPassword(input.password);
    const session = newSession();

    await this.db.transaction(async (client) => {
      const {
        rows: [user],
      } = await client.query<{ id: string }>(
        `
        INSERT INTO mam_han.users (email, display_name, password_hash)
        VALUES ($1, $2, $3) ON CONFLICT (email) DO NOTHING RETURNING id
      `,
        [input.email.toLowerCase(), input.displayName, hash],
      );
      if (!user) {
        throw new ConflictException({
          code: "ACCOUNT_EXISTS",
          message: "Could not create the account with this email.",
        });
      }
      await client.query(
        `
        WITH learner_role AS (
          INSERT INTO mam_han.user_roles (user_id, role_key) VALUES ($1, 'Learner')
        ), preferences AS (
          INSERT INTO mam_han.preferences (user_id) VALUES ($1)
        )
        INSERT INTO mam_han.sessions (user_id, token_hash, expires_at) VALUES ($1, $2, $3)
      `,
        [user.id, sessionHash(session.token), session.expiresAt],
      );
      await this.trial.importCompleted(client, user.id, trialToken);
      if (input.acceptPolicy)
        await client.query(
          "INSERT INTO mam_han.data_consents(user_id,policy_version) VALUES ($1,'learning-data-v1')",
          [user.id],
        );
    });
    return session;
  }

  async login(input: LoginDto, trialToken?: string) {
    const {
      rows: [user],
    } = await this.db.query<{
      id: string;
      password_hash: string;
      is_admin: boolean;
      disabled_at:Date|null;
      password_change_required:boolean;
      bootstrap_expires_at:Date|null;
    }>(
      "SELECT id,password_hash,disabled_at,password_change_required,bootstrap_expires_at,EXISTS(SELECT 1 FROM mam_han.user_roles r JOIN mam_han.role_permissions p ON p.role_key=r.role_key WHERE r.user_id=u.id AND p.permission='Admin.Access') AS is_admin FROM mam_han.users u WHERE email=$1",
      [input.email.toLowerCase()],
    );
    const valid = await verifyPassword(input.password, user?.password_hash);
    if (!user || !valid || user.disabled_at || (user.password_change_required&&user.bootstrap_expires_at&&user.bootstrap_expires_at.getTime()<=Date.now())) {
      throw new UnauthorizedException({
        code: "INVALID_CREDENTIALS",
        message: "Invalid email or password.",
      });
    }

    const mfaVerified = await this.mfa.checkLogin(user.id, input.otp);
    const session = newSession(user.is_admin ? 30 * 60_000 : undefined);
    const sql = `
      WITH expired AS (
        DELETE FROM mam_han.sessions WHERE user_id = $1 AND expires_at <= now()
      )
      INSERT INTO mam_han.sessions (user_id, token_hash, expires_at,mfa_verified_at) VALUES ($1, $2, $3,CASE WHEN $4 THEN now() ELSE NULL END)
    `;
    const parameters = [
      user.id,
      sessionHash(session.token),
      session.expiresAt,
      mfaVerified,
    ];
    await this.db.transaction(async (client) => {
      const {
        rows: [current],
      } = await client.query<{ password_hash: string; mfa_enabled: boolean }>(
        "SELECT password_hash,EXISTS(SELECT 1 FROM mam_han.user_mfa m WHERE m.user_id=u.id AND m.enabled_at IS NOT NULL) AS mfa_enabled FROM mam_han.users u WHERE id=$1 AND disabled_at IS NULL AND (NOT password_change_required OR bootstrap_expires_at IS NULL OR bootstrap_expires_at>now()) FOR UPDATE",
        [user.id],
      );
      if (!current || current.password_hash !== user.password_hash)
        throw new UnauthorizedException({
          code: "INVALID_CREDENTIALS",
          message: "Credentials changed. Sign in again.",
        });
      if (current.mfa_enabled && !mfaVerified)
        throw new UnauthorizedException({
          code: "MFA_REQUIRED",
          message: "Authenticator code required.",
        });
      await client.query(sql, parameters);
      if (trialToken)
        await this.trial.importCompleted(client, user.id, trialToken);
    });
    return session;
  }

  async principal(token: string): Promise<Principal | undefined> {
    const {
      rows: [user],
    } = await this.db.query<Principal>(
      `
      SELECT u.id, u.display_name AS "displayName", u.avatar_id AS "avatarId",
        u.password_change_required AS "mustChangePassword",
        u.email_verified_at IS NOT NULL AS "emailVerified",
        EXISTS(SELECT 1 FROM mam_han.data_consents c WHERE c.user_id=u.id AND c.policy_version='learning-data-v1') AS "consentGranted",
        EXISTS(SELECT 1 FROM mam_han.user_mfa m WHERE m.user_id=u.id AND m.enabled_at IS NOT NULL) AS "mfaEnabled",
        bool_or(s.mfa_verified_at IS NOT NULL) AS "mfaAuthenticated",
        COALESCE(array_agg(DISTINCT rp.permission) FILTER (WHERE rp.permission IS NOT NULL), '{}') AS permissions
      FROM mam_han.sessions s
      JOIN mam_han.users u ON u.id = s.user_id
      LEFT JOIN mam_han.user_roles ur ON ur.user_id = u.id
      LEFT JOIN mam_han.role_permissions rp ON rp.role_key = ur.role_key
      WHERE s.token_hash = $1 AND s.expires_at > now() AND u.disabled_at IS NULL
      GROUP BY u.id
    `,
      [sessionHash(token)],
    );
    return user;
  }

  async logout(token: string | undefined) {
    if (token)
      await this.db.query(
        "DELETE FROM mam_han.sessions WHERE token_hash = $1",
        [sessionHash(token)],
      );
  }
}
