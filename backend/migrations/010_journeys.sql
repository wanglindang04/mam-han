-- Hành trình: nhóm nhiều bài nhỏ, mỗi bài có loại (học từ / quiz / kiểm tra) và thẻ giới thiệu từ.
CREATE TABLE IF NOT EXISTS mam_han.journeys (
  id text PRIMARY KEY CHECK (id ~ '^[a-z0-9-]{2,64}$'),
  title text NOT NULL CHECK (char_length(title) BETWEEN 2 AND 80),
  title_en text NOT NULL CHECK (char_length(title_en) BETWEEN 2 AND 80),
  summary text NOT NULL DEFAULT '',
  summary_en text NOT NULL DEFAULT '',
  position smallint NOT NULL UNIQUE CHECK (position > 0),
  source text NOT NULL DEFAULT 'original',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE mam_han.lessons ADD COLUMN IF NOT EXISTS journey_id text REFERENCES mam_han.journeys(id);
ALTER TABLE mam_han.lessons ADD COLUMN IF NOT EXISTS kind text NOT NULL DEFAULT 'vocab';
ALTER TABLE mam_han.lessons DROP CONSTRAINT IF EXISTS lessons_kind_check;
ALTER TABLE mam_han.lessons ADD CONSTRAINT lessons_kind_check CHECK (kind IN ('vocab', 'quiz', 'test'));
CREATE INDEX IF NOT EXISTS lessons_journey_idx ON mam_han.lessons (journey_id, position);

-- Thẻ từ hiển thị trước câu hỏi của bài học từ: [{hanzi, pinyin, traditional, meaningVi, meaningEn, note, example}].
ALTER TABLE mam_han.lesson_versions ADD COLUMN IF NOT EXISTS intro jsonb NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE mam_han.lesson_versions DROP CONSTRAINT IF EXISTS lesson_versions_intro_array;
ALTER TABLE mam_han.lesson_versions ADD CONSTRAINT lesson_versions_intro_array CHECK (jsonb_typeof(intro) = 'array');
