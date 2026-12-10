ALTER TABLE mam_han.lessons ADD COLUMN guest_trial boolean NOT NULL DEFAULT false;

CREATE TABLE mam_han.guest_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  token_hash bytea NOT NULL UNIQUE,
  lesson_id text NOT NULL,
  lesson_version smallint NOT NULL,
  started_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  claimed_at timestamptz,
  FOREIGN KEY (lesson_id, lesson_version) REFERENCES mam_han.lesson_versions,
  UNIQUE (id, lesson_id, lesson_version)
);

CREATE INDEX guest_attempts_expiry_idx ON mam_han.guest_attempts (expires_at);

CREATE TABLE mam_han.guest_answers (
  attempt_id uuid NOT NULL,
  exercise_id uuid NOT NULL,
  lesson_id text NOT NULL,
  lesson_version smallint NOT NULL,
  value text NOT NULL,
  correct boolean NOT NULL,
  PRIMARY KEY (attempt_id, exercise_id),
  FOREIGN KEY (attempt_id, lesson_id, lesson_version)
    REFERENCES mam_han.guest_attempts (id, lesson_id, lesson_version) ON DELETE CASCADE,
  FOREIGN KEY (exercise_id, lesson_id, lesson_version)
    REFERENCES mam_han.exercises (id, lesson_id, lesson_version)
);
