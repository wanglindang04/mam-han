-- Dạng câu ghép nối (type 'match'): chữ Hán ↔ nghĩa hoặc cách đọc, chấm cả câu.
ALTER TABLE mam_han.exercises DROP CONSTRAINT IF EXISTS exercises_type_check;
ALTER TABLE mam_han.exercises ADD CONSTRAINT exercises_type_check
  CHECK (type IN ('singleChoice', 'pinyin', 'hanzi', 'match'));
