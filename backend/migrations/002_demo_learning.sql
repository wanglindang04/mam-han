CREATE TABLE mam_han.lessons (
  id text PRIMARY KEY,
  title text NOT NULL,
  summary text NOT NULL,
  position smallint NOT NULL UNIQUE,
  prerequisite_id text REFERENCES mam_han.lessons,
  current_version smallint NOT NULL
);

CREATE INDEX lessons_prerequisite_idx ON mam_han.lessons (prerequisite_id);

CREATE TABLE mam_han.lesson_versions (
  lesson_id text NOT NULL REFERENCES mam_han.lessons,
  version smallint NOT NULL CHECK (version > 0),
  pass_percent smallint NOT NULL CHECK (pass_percent BETWEEN 1 AND 100),
  source text NOT NULL,
  PRIMARY KEY (lesson_id, version)
);

ALTER TABLE mam_han.lessons ADD CONSTRAINT lesson_current_version_fk
  FOREIGN KEY (id, current_version) REFERENCES mam_han.lesson_versions
  DEFERRABLE INITIALLY DEFERRED;

CREATE TABLE mam_han.review_targets (
  id text PRIMARY KEY,
  glyph text NOT NULL,
  pinyin text NOT NULL,
  meaning_vi text NOT NULL,
  meaning_en text NOT NULL
);

CREATE TABLE mam_han.exercises (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lesson_id text NOT NULL,
  lesson_version smallint NOT NULL,
  position smallint NOT NULL CHECK (position > 0),
  type text NOT NULL CHECK (type IN ('singleChoice', 'pinyin')),
  schema_version smallint NOT NULL DEFAULT 1,
  prompt text NOT NULL,
  cue text NOT NULL,
  public_config jsonb NOT NULL,
  private_rubric jsonb NOT NULL,
  review_target_id text NOT NULL REFERENCES mam_han.review_targets,
  skill text NOT NULL CHECK (skill IN ('recognition', 'pinyin')),
  FOREIGN KEY (lesson_id, lesson_version) REFERENCES mam_han.lesson_versions,
  UNIQUE (lesson_id, lesson_version, position),
  UNIQUE (id, lesson_id, lesson_version)
);

CREATE TABLE mam_han.attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES mam_han.users ON DELETE CASCADE,
  lesson_id text NOT NULL,
  lesson_version smallint NOT NULL,
  shuffle_seed uuid NOT NULL DEFAULT gen_random_uuid(),
  started_at timestamptz NOT NULL DEFAULT now(),
  submitted_at timestamptz,
  score smallint CHECK (score BETWEEN 0 AND 100),
  passed boolean,
  xp_awarded smallint NOT NULL DEFAULT 0 CHECK (xp_awarded >= 0),
  CHECK ((submitted_at IS NULL AND score IS NULL AND passed IS NULL AND xp_awarded = 0)
      OR (submitted_at IS NOT NULL AND score IS NOT NULL AND passed IS NOT NULL)),
  FOREIGN KEY (lesson_id, lesson_version) REFERENCES mam_han.lesson_versions,
  UNIQUE (id, lesson_id, lesson_version)
);

CREATE UNIQUE INDEX attempts_active_idx ON mam_han.attempts (user_id, lesson_id)
  WHERE submitted_at IS NULL;
CREATE INDEX attempts_user_idx ON mam_han.attempts (user_id);

CREATE TABLE mam_han.answers (
  attempt_id uuid NOT NULL,
  exercise_id uuid NOT NULL,
  lesson_id text NOT NULL,
  lesson_version smallint NOT NULL,
  value text NOT NULL,
  correct boolean NOT NULL,
  PRIMARY KEY (attempt_id, exercise_id),
  FOREIGN KEY (attempt_id, lesson_id, lesson_version) REFERENCES mam_han.attempts (id, lesson_id, lesson_version) ON DELETE CASCADE,
  FOREIGN KEY (exercise_id, lesson_id, lesson_version) REFERENCES mam_han.exercises (id, lesson_id, lesson_version)
);

CREATE TABLE mam_han.lesson_progress (
  user_id uuid NOT NULL REFERENCES mam_han.users ON DELETE CASCADE,
  lesson_id text NOT NULL REFERENCES mam_han.lessons,
  best_score smallint NOT NULL CHECK (best_score BETWEEN 0 AND 100),
  passed boolean NOT NULL,
  PRIMARY KEY (user_id, lesson_id)
);

CREATE TABLE mam_han.xp_ledger (
  user_id uuid NOT NULL REFERENCES mam_han.users ON DELETE CASCADE,
  lesson_id text NOT NULL REFERENCES mam_han.lessons,
  attempt_id uuid NOT NULL REFERENCES mam_han.attempts ON DELETE CASCADE,
  amount smallint NOT NULL CHECK (amount > 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, lesson_id)
);

CREATE TABLE mam_han.review_cards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES mam_han.users ON DELETE CASCADE,
  target_id text NOT NULL REFERENCES mam_han.review_targets,
  skill text NOT NULL,
  due_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, target_id, skill)
);

CREATE INDEX review_cards_due_idx ON mam_han.review_cards (user_id, due_at, id);
