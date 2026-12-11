import { Injectable, UnprocessableEntityException } from "@nestjs/common";
import { DatabaseService } from "../database/database.service";
import type { AvatarDto, LearningProfileDto, PreferencesDto } from "./identity.dto";

type Preferences = Required<PreferencesDto>;
const preferenceColumns = `
  ui_locale AS "uiLocale", support_locale AS "supportLocale",
  script_preference AS "scriptPreference", pinyin_mode AS "pinyinMode", timezone
`;
const profileColumns = `goal, self_assessed_level AS level, daily_minutes AS "dailyMinutes"`;

@Injectable()
export class LearnerProfileService {
  constructor(private readonly db: DatabaseService) {}

  // #region Avatar
  async updateAvatar(userId: string, input: AvatarDto) {
    const { rows: [user] } = await this.db.query<{ avatarId: string | null }>(
      `UPDATE mam_han.users SET avatar_id = $2 WHERE id = $1 RETURNING avatar_id AS "avatarId"`,
      [userId, input.avatarId],
    );
    return user;
  }
  // #endregion

  async settings(userId: string) {
    const { rows: [settings] } = await this.db.query<{
      preferences: Preferences;
      learningProfile: LearningProfileDto | null;
    }>(`
      SELECT to_jsonb(p) AS preferences, to_jsonb(profile) AS "learningProfile"
      FROM (SELECT ${preferenceColumns} FROM mam_han.preferences WHERE user_id = $1) p
      LEFT JOIN (SELECT ${profileColumns} FROM mam_han.learning_profiles WHERE user_id = $1) profile ON true
    `, [userId]);
    return settings;
  }

  async getPreferences(userId: string) {
    const { rows: [preferences] } = await this.db.query<Preferences>(`
      SELECT ${preferenceColumns} FROM mam_han.preferences WHERE user_id = $1
    `, [userId]);
    return preferences;
  }

  async updatePreferences(userId: string, input: PreferencesDto) {
    if (input.timezone !== undefined) {
      try {
        new Intl.DateTimeFormat("vi", { timeZone: input.timezone });
        if (!/^[a-z][a-z0-9_+/-]*$/i.test(input.timezone)) throw new RangeError();
      } catch {
        throw new UnprocessableEntityException({ code: "INVALID_TIMEZONE", message: "Use an IANA time zone." });
      }
    }
    const { rows: [preferences] } = await this.db.query<Preferences>(`
      UPDATE mam_han.preferences SET
        ui_locale = COALESCE($2, ui_locale), support_locale = COALESCE($3, support_locale),
        script_preference = COALESCE($4, script_preference), pinyin_mode = COALESCE($5, pinyin_mode),
        timezone = COALESCE($6, timezone)
      WHERE user_id = $1 RETURNING ${preferenceColumns}
    `, [userId, input.uiLocale, input.supportLocale, input.scriptPreference, input.pinyinMode, input.timezone]);
    return preferences;
  }

  async saveLearningProfile(userId: string, input: LearningProfileDto) {
    const { rows: [profile] } = await this.db.query<LearningProfileDto>(`
      INSERT INTO mam_han.learning_profiles (user_id, goal, self_assessed_level, daily_minutes)
      VALUES ($1, $2, $3, $4)
      ON CONFLICT (user_id) DO UPDATE SET goal = EXCLUDED.goal,
        self_assessed_level = EXCLUDED.self_assessed_level, daily_minutes = EXCLUDED.daily_minutes
      RETURNING ${profileColumns}
    `, [userId, input.goal, input.level, input.dailyMinutes]);
    return profile;
  }
}
