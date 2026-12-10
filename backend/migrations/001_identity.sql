CREATE TABLE mam_han.users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE,
  display_name text NOT NULL CHECK (char_length(display_name) BETWEEN 2 AND 60),
  password_hash text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE mam_han.roles (
  key text PRIMARY KEY
);

CREATE TABLE mam_han.role_permissions (
  role_key text NOT NULL REFERENCES mam_han.roles,
  permission text NOT NULL,
  PRIMARY KEY (role_key, permission)
);

CREATE TABLE mam_han.user_roles (
  user_id uuid NOT NULL REFERENCES mam_han.users ON DELETE CASCADE,
  role_key text NOT NULL REFERENCES mam_han.roles,
  PRIMARY KEY (user_id, role_key)
);

INSERT INTO mam_han.roles (key) VALUES ('Learner'), ('SystemAdmin');
INSERT INTO mam_han.role_permissions (role_key, permission) VALUES
  ('Learner', 'Learning.Use'),
  ('SystemAdmin', 'System.Configure');

CREATE TABLE mam_han.sessions (
  token_hash bytea PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES mam_han.users ON DELETE CASCADE,
  expires_at timestamptz NOT NULL
);

CREATE INDEX sessions_user_idx ON mam_han.sessions (user_id);
CREATE INDEX sessions_expiry_idx ON mam_han.sessions (expires_at);

CREATE TABLE mam_han.preferences (
  user_id uuid PRIMARY KEY REFERENCES mam_han.users ON DELETE CASCADE,
  ui_locale text NOT NULL DEFAULT 'vi-VN' CHECK (ui_locale IN ('vi-VN', 'en-US')),
  support_locale text NOT NULL DEFAULT 'vi' CHECK (support_locale IN ('vi', 'en')),
  script_preference text NOT NULL DEFAULT 'simplified' CHECK (script_preference IN ('simplified', 'traditional', 'both')),
  pinyin_mode text NOT NULL DEFAULT 'always' CHECK (pinyin_mode IN ('always', 'onTap', 'hide')),
  timezone text NOT NULL DEFAULT 'Asia/Ho_Chi_Minh'
);
