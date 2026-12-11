INSERT INTO mam_han.review_targets (id, glyph, pinyin, meaning_vi, meaning_en, traditional_glyph) VALUES
  ('wo', '我', 'wǒ', 'tôi', 'I; me', NULL),
  ('ni', '你', 'nǐ', 'bạn', 'you', NULL),
  ('jiao', '叫', 'jiào', 'tên là; gọi', 'to be called; to call', NULL),
  ('shi', '是', 'shì', 'là', 'to be', NULL),
  ('xuexi', '学习', 'xuéxí', 'học tập', 'to study; to learn', '學習'),
  ('nihao', '你好', 'nǐ hǎo', 'xin chào', 'hello', NULL),
  ('shui', '水', 'shuǐ', 'nước', 'water', NULL),
  ('xiexie', '谢谢', 'xièxie', 'cảm ơn', 'thank you', '謝謝')
ON CONFLICT DO NOTHING;

INSERT INTO mam_han.lessons (id, title, summary, position, prerequisite_id, current_version) VALUES
  ('tu-gioi-thieu', 'Tự giới thiệu', 'Đọc đại từ, nhận ra cách nói tên và luyện gõ Pinyin có thanh.', 1, NULL, 1),
  ('chao-hoi', 'Chào hỏi', 'Nhận diện lời chào và ôn lại âm tiết có thanh.', 2, 'tu-gioi-thieu', 1)
ON CONFLICT DO NOTHING;

INSERT INTO mam_han.lesson_versions (lesson_id, version, pass_percent, source) VALUES
  ('tu-gioi-thieu', 1, 80, 'original-demo'),
  ('chao-hoi', 1, 80, 'original-demo')
ON CONFLICT DO NOTHING;

INSERT INTO mam_han.exercises (
  lesson_id, lesson_version, position, type, prompt, cue, public_config, private_rubric, review_target_id, skill
) VALUES
  ('tu-gioi-thieu', 1, 1, 'singleChoice', 'Chọn chữ có nghĩa “tôi”.', 'tôi',
    '{"options":[{"id":"k3","text":"你"},{"id":"q9","text":"我"},{"id":"m2","text":"是"}]}',
    '{"answer":"q9","feedback":"我 (wǒ) là đại từ ngôi thứ nhất."}', 'wo', 'recognition'),
  ('tu-gioi-thieu', 1, 2, 'singleChoice', 'Chữ này có nghĩa gì?', '你',
    '{"options":[{"id":"p4","text":"tôi"},{"id":"y8","text":"là"},{"id":"a7","text":"bạn"}]}',
    '{"answer":"a7","feedback":"你 (nǐ) dùng để gọi người đối thoại."}', 'ni', 'recognition'),
  ('tu-gioi-thieu', 1, 3, 'singleChoice', 'Chọn từ dùng để giới thiệu tên.', '我 ___ 小明。',
    '{"options":[{"id":"c5","text":"叫"},{"id":"b8","text":"你"},{"id":"g1","text":"喝"}]}',
    '{"answer":"c5","feedback":"我叫小明。 nghĩa là Tôi tên là Tiểu Minh."}', 'jiao', 'recognition'),
  ('tu-gioi-thieu', 1, 4, 'pinyin', 'Nhập Pinyin có thanh cho chữ này.', '是',
    '{}', '{"answer":"shì","feedback":"是 đọc là shì, thanh bốn."}', 'shi', 'pinyin'),
  ('tu-gioi-thieu', 1, 5, 'pinyin', 'Nhập Pinyin có thanh cho từ này.', '学习',
    '{}', '{"answer":"xuéxí","feedback":"学习 đọc là xuéxí. Cả hai âm tiết dùng thanh hai."}', 'xuexi', 'pinyin'),
  ('chao-hoi', 1, 1, 'singleChoice', 'Chọn cụm dùng để chào.', 'xin chào',
    '{"options":[{"id":"n5","text":"谢谢"},{"id":"j7","text":"你好"},{"id":"d2","text":"学生"}]}',
    '{"answer":"j7","feedback":"你好 (nǐ hǎo) là lời chào."}', 'nihao', 'recognition'),
  ('chao-hoi', 1, 2, 'pinyin', 'Nhập Pinyin có thanh cho chữ này.', '水',
    '{}', '{"answer":"shuǐ","feedback":"水 đọc là shuǐ, thanh ba."}', 'shui', 'pinyin'),
  ('chao-hoi', 1, 3, 'hanzi', 'Gõ chữ Hán cho lời chào này.', 'nǐ hǎo · xin chào',
    '{}', '{"answer":"你好","feedback":"你好 (nǐ hǎo) là lời chào thông dụng nhất."}', 'nihao', 'hanziInput'),
  ('chao-hoi', 1, 4, 'hanzi', 'Gõ chữ Hán cho lời cảm ơn này.', 'xièxie · cảm ơn',
    '{}', '{"answer":"谢谢","feedback":"谢谢 (xièxie) nghĩa là cảm ơn."}', 'xiexie', 'hanziInput')
ON CONFLICT (lesson_id, lesson_version, position) DO NOTHING;
