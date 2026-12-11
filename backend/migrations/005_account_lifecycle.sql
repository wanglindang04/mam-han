ALTER TABLE mam_han.users ADD COLUMN email_verified_at timestamptz;
ALTER TABLE mam_han.sessions ADD COLUMN id uuid NOT NULL DEFAULT gen_random_uuid() UNIQUE;
ALTER TABLE mam_han.sessions ADD COLUMN created_at timestamptz NOT NULL DEFAULT now();
ALTER TABLE mam_han.sessions ADD COLUMN mfa_verified_at timestamptz;

CREATE TABLE mam_han.account_challenges (
  token_hash bytea PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES mam_han.users ON DELETE CASCADE,
  purpose text NOT NULL CHECK (purpose IN ('verify-email', 'reset-password')),
  expires_at timestamptz NOT NULL,
  consumed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX account_challenges_user_idx ON mam_han.account_challenges (user_id, purpose);
CREATE INDEX account_challenges_expiry_idx ON mam_han.account_challenges (expires_at);

CREATE TABLE mam_han.data_consents (
  user_id uuid PRIMARY KEY REFERENCES mam_han.users ON DELETE CASCADE,
  policy_version text NOT NULL,
  accepted_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE mam_han.user_mfa (
  user_id uuid PRIMARY KEY REFERENCES mam_han.users ON DELETE CASCADE,
  encrypted_secret text NOT NULL,
  enabled_at timestamptz,
  last_used_step bigint,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE mam_han.placement_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES mam_han.users ON DELETE CASCADE,
  bank_version integer NOT NULL DEFAULT 1,
  bank jsonb NOT NULL,
  answers jsonb NOT NULL DEFAULT '[]',
  result jsonb,
  started_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz
);
CREATE UNIQUE INDEX placement_active_idx ON mam_han.placement_attempts (user_id) WHERE completed_at IS NULL;
CREATE INDEX placement_history_idx ON mam_han.placement_attempts (user_id, started_at DESC);

CREATE TABLE mam_han.mfa_recovery_codes (
  user_id uuid NOT NULL REFERENCES mam_han.user_mfa(user_id) ON DELETE CASCADE,
  code_hash bytea PRIMARY KEY,
  used_at timestamptz
);
CREATE INDEX mfa_recovery_user_idx ON mam_han.mfa_recovery_codes(user_id);
