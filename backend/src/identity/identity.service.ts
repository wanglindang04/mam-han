import { ConflictException, Injectable, UnauthorizedException } from "@nestjs/common";
import { DatabaseService } from "../database/database.service";
import { TrialClaimService } from "../trial/trial-claim.service";
import { hashPassword, verifyPassword } from "./credentials";
import type { LoginDto, RegisterDto } from "./identity.dto";
import { newSession, sessionHash, type Principal } from "./session";

@Injectable()
export class IdentityService {
  constructor(private readonly db: DatabaseService, private readonly trial: TrialClaimService) {}

  async register(input: RegisterDto, trialToken?: string) {
    const hash = await hashPassword(input.password);
    const session = newSession();

    await this.db.transaction(async (client) => {
      const { rows: [user] } = await client.query<{ id: string }>(`
        INSERT INTO mam_han.users (email, display_name, password_hash)
        VALUES ($1, $2, $3) ON CONFLICT (email) DO NOTHING RETURNING id
      `, [input.email.toLowerCase(), input.displayName, hash]);
      if (!user) {
        throw new ConflictException({ code: "ACCOUNT_EXISTS", message: "Could not create the account with this email." });
      }
      await client.query(`
        WITH learner_role AS (
          INSERT INTO mam_han.user_roles (user_id, role_key) VALUES ($1, 'Learner')
        ), preferences AS (
          INSERT INTO mam_han.preferences (user_id) VALUES ($1)
        )
        INSERT INTO mam_han.sessions (user_id, token_hash, expires_at) VALUES ($1, $2, $3)
      `, [user.id, sessionHash(session.token), session.expiresAt]);
      await this.trial.importCompleted(client, user.id, trialToken);
    });
    return session;
  }

  async login(input: LoginDto, trialToken?: string) {
    const { rows: [user] } = await this.db.query<{ id: string; password_hash: string }>(
      "SELECT id, password_hash FROM mam_han.users WHERE email = $1",
      [input.email.toLowerCase()],
    );
    const valid = await verifyPassword(input.password, user?.password_hash);
    if (!user || !valid) {
      throw new UnauthorizedException({ code: "INVALID_CREDENTIALS", message: "Invalid email or password." });
    }

    const session = newSession();
    const sql = `
      WITH expired AS (
        DELETE FROM mam_han.sessions WHERE user_id = $1 AND expires_at <= now()
      )
      INSERT INTO mam_han.sessions (user_id, token_hash, expires_at) VALUES ($1, $2, $3)
    `;
    const parameters = [user.id, sessionHash(session.token), session.expiresAt];
    if (trialToken) {
      await this.db.transaction(async (client) => {
        await client.query(sql, parameters);
        await this.trial.importCompleted(client, user.id, trialToken);
      });
    } else {
      await this.db.query(sql, parameters);
    }
    return session;
  }

  async principal(token: string): Promise<Principal | undefined> {
    const { rows: [user] } = await this.db.query<Principal>(`
      SELECT u.id, u.display_name AS "displayName",
        COALESCE(array_agg(DISTINCT rp.permission) FILTER (WHERE rp.permission IS NOT NULL), '{}') AS permissions
      FROM mam_han.sessions s
      JOIN mam_han.users u ON u.id = s.user_id
      LEFT JOIN mam_han.user_roles ur ON ur.user_id = u.id
      LEFT JOIN mam_han.role_permissions rp ON rp.role_key = ur.role_key
      WHERE s.token_hash = $1 AND s.expires_at > now()
      GROUP BY u.id
    `, [sessionHash(token)]);
    return user;
  }

  async logout(token: string | undefined) {
    if (token) await this.db.query("DELETE FROM mam_han.sessions WHERE token_hash = $1", [sessionHash(token)]);
  }
}
