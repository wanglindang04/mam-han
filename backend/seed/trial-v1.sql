INSERT INTO mam_han.lessons (id, title, summary, position, current_version, guest_trial)
VALUES ('hoc-thu-chao-ban', 'Chào bạn!', 'Thử ba câu nhận diện và Pinyin.', 0, 1, true)
ON CONFLICT DO NOTHING;

INSERT INTO mam_han.lesson_versions (lesson_id, version, pass_percent, source)
VALUES ('hoc-thu-chao-ban', 1, 80, 'original-demo')
ON CONFLICT DO NOTHING;

INSERT INTO mam_han.exercises (
  lesson_id, lesson_version, position, type, prompt, cue, public_config, private_rubric, review_target_id, skill
) VALUES
  ('hoc-thu-chao-ban', 1, 1, 'singleChoice', 'Bạn sẽ nói gì để chào một người mới gặp?', 'Xin chào!',
    '{"options":[{"id":"p7","text":"谢谢"},{"id":"r4","text":"你好"},{"id":"k8","text":"学生"}]}',
    '{"answer":"r4","feedback":"你好 (nǐ hǎo) là lời chào khi gặp ai đó."}', 'nihao', 'recognition'),
  ('hoc-thu-chao-ban', 1, 2, 'singleChoice', 'Chữ nào có nghĩa là “tôi”?', 'tôi',
    '{"options":[{"id":"w5","text":"我"},{"id":"m2","text":"你"},{"id":"b6","text":"水"}]}',
    '{"answer":"w5","feedback":"我 (wǒ) là đại từ ngôi thứ nhất."}', 'wo', 'recognition'),
  ('hoc-thu-chao-ban', 1, 3, 'pinyin', 'Nhập Pinyin có thanh cho chữ này.', '你',
    '{}', '{"answer":"nǐ","feedback":"你 đọc là nǐ, thanh ba. Bạn cũng có thể gõ ni3."}', 'ni', 'pinyin')
ON CONFLICT (lesson_id, lesson_version, position) DO NOTHING;
