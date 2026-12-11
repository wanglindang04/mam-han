-- Bài gõ chữ Hán: cho phép type 'hanzi' và skill 'hanziInput', thêm 2 câu vào bài "chao-hoi".
ALTER TABLE mam_han.exercises DROP CONSTRAINT IF EXISTS exercises_type_check;
ALTER TABLE mam_han.exercises ADD CONSTRAINT exercises_type_check
  CHECK (type IN ('singleChoice', 'pinyin', 'hanzi'));
ALTER TABLE mam_han.exercises DROP CONSTRAINT IF EXISTS exercises_skill_check;
ALTER TABLE mam_han.exercises ADD CONSTRAINT exercises_skill_check
  CHECK (skill IN ('recognition', 'pinyin', 'hanziInput'));

INSERT INTO mam_han.review_targets (id, glyph, pinyin, meaning_vi, meaning_en, traditional_glyph) VALUES
  ('xiexie', '谢谢', 'xièxie', 'cảm ơn', 'thank you', '謝謝')
ON CONFLICT DO NOTHING;

-- Trên database mới, bài học do seed tạo sau migration; seed/demo-v1.sql chứa cùng các câu này.
INSERT INTO mam_han.exercises (
  lesson_id, lesson_version, position, type, prompt, cue, public_config, private_rubric, review_target_id, skill
)
SELECT 'chao-hoi', 1, x.position, 'hanzi', x.prompt, x.cue, '{}'::jsonb, x.rubric::jsonb, x.target, 'hanziInput'
FROM (VALUES
  (3, 'Gõ chữ Hán cho lời chào này.', 'nǐ hǎo · xin chào',
    '{"answer":"你好","feedback":"你好 (nǐ hǎo) là lời chào thông dụng nhất."}', 'nihao'),
  (4, 'Gõ chữ Hán cho lời cảm ơn này.', 'xièxie · cảm ơn',
    '{"answer":"谢谢","feedback":"谢谢 (xièxie) nghĩa là cảm ơn."}', 'xiexie')
) AS x(position, prompt, cue, rubric, target)
WHERE EXISTS (SELECT 1 FROM mam_han.lesson_versions WHERE lesson_id = 'chao-hoi' AND version = 1)
ON CONFLICT (lesson_id, lesson_version, position) DO NOTHING;

-- Đồng bộ bản sao CMS của bài hệ thống (published_by IS NULL), chỉ khi chưa có câu hanzi.
WITH extra AS (
  SELECT jsonb_agg(jsonb_build_object('type', e.type, 'prompt', e.prompt, 'cue', e.cue, 'options', '[]'::jsonb,
    'expected', e.private_rubric->>'answer', 'feedback', e.private_rubric->>'feedback',
    'reviewTargetId', e.review_target_id, 'skill', e.skill) ORDER BY e.position) AS items
  FROM mam_han.exercises e WHERE e.lesson_id = 'chao-hoi' AND e.lesson_version = 1 AND e.type = 'hanzi'
), updated AS (
  UPDATE mam_han.admin_content c
  SET body = jsonb_set(c.body, '{exercises}', (c.body->'exercises') || extra.items), revision = c.revision + 1
  FROM extra
  WHERE c.kind = 'lesson' AND c.slug = 'chao-hoi' AND c.author_id IS NULL AND c.published_version = 1
    AND extra.items IS NOT NULL
    AND NOT EXISTS (SELECT 1 FROM jsonb_array_elements(c.body->'exercises') x WHERE x.value->>'type' = 'hanzi')
  RETURNING c.id, c.published_version, c.body
)
UPDATE mam_han.admin_content_versions v SET body = updated.body
FROM updated WHERE v.content_id = updated.id AND v.version = updated.published_version AND v.published_by IS NULL;
