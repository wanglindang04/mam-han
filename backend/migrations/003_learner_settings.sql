CREATE TABLE mam_han.learning_profiles (
  user_id uuid PRIMARY KEY REFERENCES mam_han.users ON DELETE CASCADE,
  goal text NOT NULL CHECK (goal IN ('hsk', 'conversation', 'work', 'writing', 'curiosity')),
  self_assessed_level text NOT NULL CHECK (self_assessed_level IN ('new', 'beginner', 'returning')),
  daily_minutes smallint NOT NULL CHECK (daily_minutes IN (5, 10, 15, 25))
);

ALTER TABLE mam_han.review_targets ADD COLUMN traditional_glyph text;

UPDATE mam_han.review_targets
SET traditional_glyph = '學習'
WHERE id = 'xuexi' AND glyph = '学习';
