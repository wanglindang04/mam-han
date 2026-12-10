# HANZI WORLD — 汉字世界
## Đặc tả nghiệp vụ sản phẩm, kiến trúc chức năng và hướng dẫn triển khai cho AI Agent

**Phiên bản:** 1.0 — 10/12/2026 | **Trạng thái:** đề xuất thiết kế, chưa triển khai | **Ngôn ngữ tài liệu:** tiếng Việt

> Tài liệu là nguồn yêu cầu (source of truth) cho một sản phẩm mới. Tất cả tên, ngưỡng điểm, công thức phần thưởng, quota, thời lượng và quy tắc mặc định dưới đây là quyết định thiết kế đề xuất, có thể cấu hình và thay đổi qua phiên bản. Không tự nhận là chuẩn HSK chính thức, không sao chép tài sản hoặc mã nguồn độc quyền của MaruMori. Không coi giao diện mẫu hoặc nội dung demo là chức năng đã hoàn thành.

## 0. Chỉ thị cho AI Agent tiếp nhận dự án

- Đọc hết tài liệu trước khi sửa code. Tạo `docs/REQUIREMENTS.md`, `docs/DOMAIN.md`, `docs/DECISIONS.md`, `docs/SCREEN_MAP.md`, `docs/API.md`, `docs/TEST_PLAN.md`, `docs/IMPLEMENTATION_PLAN.md` và `docs/PROGRESS.md`. Mỗi yêu cầu dùng ID đã ghi trong tài liệu để truy vết.
- Nếu có repository, kiểm tra cấu trúc, công nghệ, migration, authentication, convention trước khi tạo file. Không viết lại hệ thống hiện có nếu chưa có lý do. Nếu chưa có repo, áp dụng stack đề xuất ở mục 27.
- Triển khai từng lát cắt dọc (vertical slice): UI + API + dữ liệu + kiểm thử. Không dựng hàng chục màn hình mock rồi bỏ backend. Sau mỗi milestone, chạy build, test, migration trên DB thử nghiệm và cập nhật tài liệu tiến độ, ghi rõ lỗi còn tồn tại.
- Phân biệt seed demo, dữ liệu thật đã được biên tập, dữ liệu AI sinh và dữ liệu có bản quyền. Không bịa API bên ngoài, không bịa danh mục HSK, không dùng key thật hoặc secret trong client. Provider chưa cấu hình phải hiển thị trạng thái không khả dụng, không giả kết quả thành công.
- Giao diện không mặc định lấy gradient tím/xanh, glassmorphism, bento card đồng loạt hoặc emoji thay hình minh họa. Tạo design tokens, art direction, asset manifest. Ảnh gốc hoặc có giấy phép, lưu provenance (nguồn gốc) và attribution (ghi công).
- Mọi giá trị ảnh hưởng điểm, tiền ảo, xếp hạng, quyền truy cập do server quyết định. Không tin client. Không hardcode nội dung bài học trong React component. Có bộ render dạng bài theo registry và schema phiên bản hóa.
- Khi thiếu yêu cầu phụ, chọn phương án đơn giản có thể đảo ngược, ghi quyết định và giả định. Không tự mở rộng phạm vi MVP. Khi yêu cầu mâu thuẫn, ưu tiên an toàn, tính đúng đắn của dữ liệu học, khả năng truy cập và đặc tả nghiệm thu.

# PHẦN I — SẢN PHẨM VÀ MÔ HÌNH HỌC TẬP

## 1. Tầm nhìn, khách hàng, phạm vi

### 1.1 Tầm nhìn
Hanzi World là nền tảng học tiếng Quan thoại kết hợp học tập thích ứng, luyện chữ Hán, nhập vai và thi đấu. Người dùng không chỉ nhớ nghĩa mà có thể nhận diện, viết, nghe, nói, đặt câu, đọc hiểu và dịch theo ngữ cảnh. Thế giới game là phương tiện thúc đẩy học, không thay thế mục tiêu học.

### 1.2 Personas (nhóm người dùng)
| Nhóm | Nhu cầu | Giải pháp | Chỉ dấu thành công |
|---|---|---|---|
| Người mới hoàn toàn | Không biết Pinyin hoặc chữ Hán | Nhập môn 7 ngày, bài 5–10 phút, hướng dẫn từng nét | Hoàn thành bài đầu, tự nhớ chữ cơ bản |
| Người Việt học HSK | Có lộ trình, biết điểm yếu | Lộ trình HSK theo phiên bản, đề mô phỏng, SRS | Kết quả kiểm tra tăng và giữ được kiến thức |
| Người đã học nhưng bỏ lâu | Quên từ, thiếu động lực | Kiểm tra đầu vào, ôn tập phục hồi, mục tiêu nhẹ | Quay lại học đều, giảm nợ ôn tập |
| Học để đi làm/du lịch | Nói và phản xạ thực tế | Hội thoại phân nhánh, bài theo tình huống | Hoàn thành tình huống mà ít cần gợi ý |
| Người học tiếng Anh song song | Liên hệ Trung – Anh – Việt | Thẻ ba ngôn ngữ, bài dịch nhiều chiều, ghi chú sắc thái | Dịch đúng nghĩa trong cả hai ngôn ngữ hỗ trợ |
| Giáo viên/lớp học | Giao bài, xem tiến bộ | Lớp, bài giao, báo cáo (giai đoạn sau) | Tỷ lệ hoàn thành và khả năng phát hiện lỗ hổng |

### 1.3 Mục tiêu / không mục tiêu
- Giai đoạn đầu: Mandarin (tiếng Quan thoại), giản thể mặc định, phồn thể tùy chọn hiển thị/học khi có dữ liệu. Tiếng Việt và tiếng Anh là ngôn ngữ cầu nối; không tuyên bố dạy tiếng Anh đầy đủ trong MVP.
- Học cá nhân trên web responsive/PWA (web cài như ứng dụng); có phiên học khách, đồng bộ khi đăng nhập, quản trị biên tập. Đề luyện thi nội bộ; không cấp chứng chỉ HSK thật. Không mạo danh đơn vị tổ chức HSK.
- Sau MVP: lớp học, đối kháng trực tuyến, giọng nói AI, xã hội, ứng dụng mobile native nếu có nhu cầu. Không làm MMORPG, chợ giao dịch vật phẩm giữa người dùng, tiền mã hóa, đánh cược, loot box trả phí hoặc mạng xã hội mở trong giai đoạn đầu.
- Chấp nhận dùng online-first. Offline chỉ cho gói học đã tải, có quy tắc đồng bộ; không cho thi xếp hạng offline.

### 1.4 Nguyên tắc
Học 5 phút vẫn có giá trị; sai không bị khóa học; giải thích trước khi phạt; kiểm tra tách khỏi luyện tập; ưu tiên sự tiến bộ hơn XP; có thể tắt animation, âm thanh, thông báo và xếp hạng; không thiết kế ép học hoặc chi tiền để giữ thành tích.

## 2. Ngôn ngữ, mô hình kiến thức và chuẩn hóa

### LANG-01 — Cài đặt ngôn ngữ độc lập
- `uiLocale`: vi-VN, en-US, zh-Hans, zh-Hant khi bản dịch UI sẵn sàng; `targetLanguage`: zh (Mandarin); `supportLocale`: vi hoặc en; `secondarySupportLocale`: optional; `scriptPreference`: simplified/traditional/both; `pinyinMode`: always/onTap/hide; `audioSpeed`: 0.75/1/1.25 nếu player hỗ trợ; `toneColorEnabled` tùy người dùng.
- Đổi UI locale không đổi tiến độ, không tự đổi hướng luyện tập. Đổi script chỉ đổi dạng hiển thị và tạo mục luyện viết tương ứng, không giả định đã biết viết phồn thể chỉ vì biết giản thể.
- Mỗi bài khai báo `promptLanguage`, `answerLanguage`, `inputMode`, `scriptPolicy`, `gradingPolicy`. Các hướng: zh→vi, vi→zh, zh→en, en→zh, zh→pinyin, pinyin→zh, audio→zh/vi/en, image→zh. vi↔en có thể bổ sung trong khóa riêng, không tính vào mastery tiếng Trung nếu không kiểm tra tiếng Trung.
- Giao diện song ngữ hiển thị nghĩa chính theo support locale và mở nghĩa phụ theo nhu cầu. Trong bài kiểm tra không lộ bản dịch đáp án qua chế độ song ngữ. Nội dung thiếu bản dịch bắt buộc không được publish vào khóa yêu cầu locale đó.

### LANG-02 — Dữ liệu kiến thức chuẩn hóa
| Đối tượng | Nội dung bắt buộc |
|---|---|
| Character (chữ Hán) | Unicode glyph, biến thể script, bộ thủ, cấu phần, số nét, stroke data ref, readings, nghĩa, ví dụ, nguồn |
| Pronunciation (cách đọc) | Pinyin có dấu, dạng số thanh, âm tiết, thanh từ vựng, audio, ngữ cảnh, biến điệu nếu có |
| Lexeme (từ/đơn vị từ vựng) | Dạng viết, cách đọc, loại từ, nhiều nghĩa (sense), collocation (kết hợp từ), mức độ, chủ đề |
| Sense (nghĩa) | ID riêng, định nghĩa vi/en, sắc thái, ngữ vực, ví dụ, nghĩa dễ nhầm |
| GrammarPoint | Công thức, giải thích vi/en, điều kiện sử dụng, ví dụ đúng/sai, lỗi phổ biến, prerequisite |
| Sentence | Text zh, tokenization (tách từ) được kiểm duyệt, Pinyin theo câu, bản dịch vi/en, audio, grammar links |
| Passage/Dialogue | Đoạn/nhân vật/lượt nói, câu hỏi hiểu nội dung, audio theo lượt, bản dịch và từ khóa |
| Curriculum | Chuẩn, phiên bản, cấp độ, nguồn, trạng thái, hiệu lực; mapping tới kiến thức |

- Phân biệt chữ và từ: 学 là chữ, 学习 là từ. Không dùng một bảng phẳng chứa mọi thứ. Một chữ có nhiều cách đọc; ví dụ 行 có xíng và háng tùy ngữ cảnh. Một từ có nhiều nghĩa; điểm nghĩa cụ thể phải được theo dõi.
- Phân biệt thanh từ vựng và biến điệu khi nói, ví dụ 不、一 và cặp thanh 3. Không áp dụng quy tắc biến điệu tùy tiện vào câu hỏi nhận dạng Pinyin từ điển.
- Phồn/giản thể không phải mapping 1–1, ví dụ 发 có thể liên quan 發 hoặc 髮 theo nghĩa. Dữ liệu conversion dùng gợi ý, biên tập quyết định theo sense/context; không tự thay thế đáp án vô điều kiện.
- Tiếng Việt: giữ dấu, normalize Unicode NFC, không coi bỏ dấu là tương đương mặc định; tiếng Anh case-insensitive với bài nghĩa đơn giản, có thể kiểm tra chính tả nếu mục tiêu là chính tả; tiếng Trung không loại bỏ mọi dấu câu nếu câu hỏi đánh giá dấu câu.

### LANG-03 — Ví dụ dữ liệu mẫu (tự viết, không phải danh sách HSK chính thức)
```json
{
  "lexemeId": "word-xuexi", "simplified": "学习", "traditional": "學習",
  "readings": [{"pinyin": "xuéxí", "pinyinNumbered": "xue2 xi2", "audioAssetId": "demo-word-xuexi"}],
  "partsOfSpeech": ["verb"],
  "characterRefs": ["char-xue", "char-xi"],
  "senses": [{"id":"sense-xuexi-study", "vi":"học tập", "en":"to study; to learn", "examples":["sentence-study-daily"]}],
  "tags": ["education","daily-life"], "reviewStatus": "draft", "source": "original-demo"
}
```

## 3. Chương trình học và bản đồ thế giới

### CUR-01 — Cấu trúc
`CurriculumVersion → Course → Region → Chapter → Lesson → LessonStep → ExerciseVersion`. Một đơn vị kiến thức xuất hiện ở nhiều bài qua `LessonKnowledgeLink` có vai trò introduce/practice/review/assess; thứ tự và prerequisite rõ ràng. Side quest và boss là các loại node, không hardcode bằng tên vùng. Vùng bản đồ là cách trình bày, không phải cấp độ chuẩn.

| Vùng đề xuất | Nội dung | Sản phẩm đầu ra |
|---|---|---|
| Làng Khởi Nguyên | Pinyin, âm đầu/vần, 4 thanh + thanh nhẹ, nét cơ bản, chào hỏi | Tự đọc âm tiết đơn giản, viết chữ cơ bản |
| Rừng Trúc | Đại từ, số, thời gian, câu hỏi, gia đình, trường học | Giới thiệu bản thân, nhận diện từ cơ bản |
| Cổ Trấn | Mua sắm, đồ ăn, phương hướng, lượng từ, hội thoại | Hoàn thành hội thoại thực tế |
| Thành Thị | Công việc, kể chuyện, so sánh, bổ ngữ, đọc đoạn | Nói/viết đoạn theo chủ đề |
| Thiên Sơn | Sắc thái, cấu trúc phức hợp, nghe đọc dài | Phân tích, tóm tắt và lập luận |
| Đế Đô | Chủ đề chuyên sâu, văn bản dài, ngữ vực | Dịch, thảo luận, diễn đạt có chiều sâu |

### CUR-02 — Quản lý chuẩn HSK
- Dùng `StandardVersion` + `LevelDefinition` + `KnowledgeStandardMapping`, lưu URL nguồn và ngày truy cập; mỗi đề luyện thi tham chiếu blueprint theo phiên bản. Không tự suy ra số từ, thời lượng, tỷ trọng hay điểm đạt chính thức.
- Trang Chinese Test công bố HSK 3.0 có ba giai đoạn, chín cấp, thời điểm triển khai toàn cầu được thông báo 13/12/2026 (kiểm tra 10/12/2026). Kiểm tra quy định theo phiên bản trước khi nhập đề. HSKK nếu triển khai phải có blueprint riêng phù hợp quy định hiện hành.
- Lộ trình nội bộ không tuyên bố tương đương chứng chỉ. Khi cập nhật chuẩn, giữ phiên bản cũ cho người đang học, cung cấp mapping chuyển đổi; không xóa lịch sử. Từ/chữ dùng chung không bị nhân bản tiến độ.

### CUR-03 — Mở khóa
Node trạng thái `Locked | Available | InProgress | Completed | Mastered`. Khi các prerequisite bắt buộc hoàn thành và đạt ngưỡng lesson pass, node kế tiếp khả dụng. Side quest không chặn tuyến chính trừ khi có lý do học thuật rõ ràng. Boss là bài tổng hợp, có thể luyện lại không giới hạn; thi có giới hạn lượt theo event. Placement có thể đề xuất skip một số node, ghi `WaivedByPlacement` tách với `Completed`; người học vẫn mở bài đã skip để ôn. Không khóa bài học cốt lõi bằng coin/energy.

## 4. Onboarding và kế hoạch cá nhân

### ONB-01 — Luồng người mới
1. Landing → trải nghiệm bài 3 câu không cần tài khoản → chọn locale/UI và ngôn ngữ hỗ trợ → mục tiêu (HSK, giao tiếp, công việc, viết chữ, học vui) → trình độ tự đánh giá → lịch học 5/10/15/25 phút → tùy chọn kiểm tra đầu vào hoặc học từ đầu.
2. Placement 10–30 câu thích ứng theo nhóm Pinyin, nhận diện, nghĩa, ngữ pháp, nghe; viết và nói tùy khả năng thiết bị. Không dùng một bài 5 câu để khẳng định cấp HSK. Có ngưỡng dừng, lưu tiến độ, kết quả dạng gợi ý kèm độ tin cậy.
3. Kết quả: cấp nội bộ đề xuất, bản đồ điểm bắt đầu, kỹ năng thiếu dữ liệu, danh sách 3 việc đầu tiên. Cho chọn học mức thấp hơn, không ép nhảy qua căn bản.
4. Tài khoản: email/password hoặc OAuth (nếu cấu hình), xác minh email, khôi phục mật khẩu. Guest có ID ngẫu nhiên và lưu dữ liệu giới hạn; khi tạo tài khoản, server gộp theo attempt ID, tránh cấp XP hai lần. Nếu đăng nhập tài khoản đã tồn tại, merge tiến độ hợp lệ, không ghi đè dữ liệu tốt hơn; nếu conflict cho chọn giữ lịch hiện tại hoặc nhập lịch khách.

### PLAN-01 — Daily plan (kế hoạch ngày)
- Mục tiêu mặc định 10 phút, thay đổi bất cứ lúc nào. Sinh kế hoạch từ due review, prerequisite tiếp theo, kỹ năng yếu và thời gian. Ví dụ 10 phút: 3 phút ôn, 5 phút bài mới, 2 phút luyện chữ; đây là quota gợi ý không phải cam kết thời gian chính xác.
- Nếu nợ ôn quá lớn, giảm từ mới, chọn tối đa 20 mục ôn trong phiên mặc định, còn lại chia phiên; luôn có nút tiếp tục/đổi hoạt động. Không xóa nợ review tự động. Tách học chính, ôn theo chủ đề, luyện tự do.
- Một hành động 'Học tiếp' đưa đến việc ưu tiên nhất; giải thích ngắn lý do. Ngày nghỉ cho phép học lại nhẹ; không dùng lời nhắc gây tội lỗi.

## 5. Lesson engine — luồng thực thi bài học

### LES-01 — Cấu trúc và trạng thái
- Bài dài mặc định 5–10 phút, 5–10 kiến thức mới tối đa tùy cấp, 8–15 tương tác; không bắt buộc số cứng cho mọi bài. Mỗi bước loại teach/example/exercise/review/summary, có phiên bản nội dung và mục tiêu rõ.
- `LessonAttempt`: Created → InProgress ↔ Paused → Submitted → Graded (hoặc PendingGrading → Graded) / Abandoned / Expired. Attempt hoàn thành và progress của node là hai khái niệm riêng. Server tạo attempt gắn `lessonVersionId`, `exerciseInstanceIds`, seed trộn, locale, startedAt, policyVersion; resume chính xác, không đổi câu giữa phiên.
- Sau teach step có tương tác ngay; sai cho giải thích, có nút thử lại và gợi ý trong practice; lần đầu không gợi ý mới tính điểm chẩn đoán. Câu sai có thể trở lại cuối phiên với item khác cùng knowledge, không chỉ đổi thứ tự đáp án. Không có đáp án trong payload câu hỏi khi đang đánh giá.
- Pass mặc định ≥80% điểm chẩn đoán trên số điểm tối đa các câu bắt buộc và hoàn thành step bắt buộc; phiên có kỹ năng bắt buộc chưa chấm thì Pending, không cấp pass sớm. Câu optional không tính mẫu số, câu bỏ qua bắt buộc = 0, gợi ý có thể giảm điểm theo policy công bố. Nếu không đạt, hiện kỹ năng cần ôn và cho học lại. Không giảm mastery đã xác nhận chỉ vì replay nhanh một bài.
- Lần hoàn thành đầu ghi reward; replay vẫn đóng góp evidence học thực chất nhưng XP giới hạn; không cấp lại vật phẩm lần đầu. Không mất kiến thức khi reset theme/map.

### LES-02 — Ví dụ bài hoàn chỉnh: 'Tự giới thiệu'
Mục tiêu: hiểu 我、你、叫、是; nhận diện và nghe tên; dùng 我叫…; viết 我 (nếu có dữ liệu nét đã duyệt).

| Bước | Nội dung | Dạng tương tác |
|---|---|---|
| 1 | NPC chào 你好 | Nghe và đọc, cho bật Pinyin |
| 2 | 我 / 你 | Thẻ nghĩa Trung–Anh–Việt |
| 3 | 我叫小明。 | Audio + tách từ + giải thích gọi tên |
| 4 | Chọn 我 theo nghĩa tôi | MCQ |
| 5 | Nghe nǐ | Chọn chữ 你 |
| 6 | Ghép 我 / 叫 / 小明 | Sắp xếp từ |
| 7 | Học cấu tạo và nét chữ 我 | Stroke demo |
| 8 | Viết 我 theo mẫu | Guided handwriting |
| 9 | Chọn câu phù hợp khi được hỏi 你叫什么名字？ | Hội thoại |
| 10 | Dịch 'Tôi tên là Tiểu Minh' | Input/word bank theo locale |
| 11 | Nhắc lại 2 mục đã sai | Review |
| 12 | Tổng kết, XP, due date, nút học tiếp | Summary |

## 6. Ngân hàng dạng bài tập (exercise registry)

### EX-01 — Yêu cầu chung
Mỗi dạng có `type`, `schemaVersion`, `prompt`, `media`, `publicConfig`, `privateRubric`, `knowledgeTargets`, `skillWeights`, `difficulty`, `maxPoints`, `hintPolicy`, `feedback`, `accessibility`, `availability`. Admin preview và validate schema. Không dùng eval để chạy công thức tự nhập. Renderer unknown version phải báo lỗi có hướng cập nhật, không render sai. Đáp án luôn nằm server-side cho bài tính điểm; feedback chi tiết sau khi cho phép.

| ID | Dạng | Ví dụ / tương tác | Quy tắc chấm chính | Pha |
|---|---|---|---|---|
| E01 | Chọn một nghĩa | 学习 → học tập | Exact option ID | MVP |
| E02 | Chọn nhiều | Chọn tất cả câu đúng cấu trúc | Exact set mặc định; partial nếu khai báo | MVP |
| E03 | Đúng/sai | 你好 dùng để chào | Boolean | MVP |
| E04 | Ghép cặp | 我–tôi, 你–bạn | Mỗi cặp đúng 1 phần | MVP |
| E05 | Chọn chữ theo nghĩa | “người” → 人 | Option ID | MVP |
| E06 | Phân biệt mặt chữ | 土/士, 未/末 | Target glyph ID | MVP |
| E07 | Chọn Pinyin | 学 → xué | Reading ID theo sense | MVP |
| E08 | Nhập Pinyin | 你好 → ni3 hao3 | Normalize Pinyin theo policy thanh | MVP |
| E09 | Chọn thanh | Nghe mā/má/mǎ/mà | Tone ID | MVP |
| E10 | Nghe chọn từ | Audio 朋友 → 朋友 | Option ID | MVP |
| E11 | Nghe chọn nghĩa/ảnh | Audio 水 → nước | Option ID | MVP |
| E12 | Điền từ | 我___学生。 | Accepted forms/context | MVP |
| E13 | Sắp xếp từ | 是 / 我 / 学生 | Token IDs, nhiều order cho phép | MVP |
| E14 | Sắp xếp hội thoại | Chào, hỏi, trả lời, tạm biệt | Sequence(s) đã duyệt | P1 |
| E15 | Dịch bằng word bank | Tôi là học sinh → 我是学生 | Allowed token sequences | MVP |
| E16 | Dịch câu nhập tự do | Trung ↔ Việt/Anh | Accepted answers; AI hỗ trợ practice | P1 |
| E17 | Chọn bộ thủ | 河 → 氵 (theo dữ liệu) | Radical ID | MVP |
| E18 | Ghép cấu phần | 女 + 子 → 好 | Component IDs + bố cục | P1 |
| E19 | Đếm nét | 人 có 2 nét | Integer | MVP |
| E20 | Chọn nét kế | Theo chữ và nét đã vẽ | Stroke index | MVP |
| E21 | Xem viết nét | Animation từng nét | Teach step, không tính đúng | MVP |
| E22 | Tô nét có hướng dẫn | Đồ theo nét sáng | Stroke rubric | MVP |
| E23 | Viết theo ô mờ | Viết 人 trong ô | Stroke rubric | MVP |
| E24 | Viết không mẫu | Nghĩa/âm → chữ | Stroke rubric, đúng glyph | MVP |
| E25 | Viết từ nhiều chữ | Audio 学习 → hai ô chữ | Từng glyph + sequence | P1 |
| E26 | Nghe chép chính tả | Audio câu → nhập chữ | Tokens/accepted answers | P1 |
| E27 | Tìm lỗi ngữ pháp | Câu sai → chọn vị trí lỗi | Span IDs | MVP |
| E28 | Sửa câu | Thay cấu trúc sai | Rubric/accepted answers | P1 |
| E29 | Chọn lượng từ | 一___书 → 本 | Option ID | MVP |
| E30 | Điền theo ngữ cảnh | Đoạn văn thiếu từ | Slot answer set | P1 |
| E31 | Đọc đoạn trắc nghiệm | Ý chính, chi tiết | Per question | MVP |
| E32 | Đọc nối tiêu đề | Đoạn ↔ tiêu đề | Pair match | P1 |
| E33 | Nghe hội thoại dài | Chọn thông tin đúng | Per question + media policy | P1 |
| E34 | Hội thoại phân nhánh | Gọi món → phản hồi | Intent/branch rubric | P1 |
| E35 | Shadowing (nói nhại) | Nghe rồi nhắc theo | ASR/âm tiết nếu provider hỗ trợ | P1 |
| E36 | Nói theo tranh | Miêu tả bức ảnh | Rubric nội dung + ngôn ngữ | P2 |
| E37 | Phân biệt âm gần | zh/z, ch/c, sh/s | Audio choice | MVP |
| E38 | Luyện biến điệu | Nghe 不/一 trong câu | Contextual reading | P1 |
| E39 | Chọn từ đồng nghĩa/trái nghĩa | 大–小 | Sense ID | P1 |
| E40 | Điền collocation | 喝___ → 水 | Accepted lexeme | P1 |
| E41 | Viết đoạn | 3–5 câu tự giới thiệu | Rubric + feedback | P2 |
| E42 | Tóm tắt đoạn nghe/đọc | Trình bày ý chính | Rubric nội dung/diễn đạt | P2 |
| E43 | Trò chơi trí nhớ | Lật thẻ chữ–nghĩa | Match + attempts; tốc độ chỉ là phụ | P1 |
| E44 | Phản xạ từ nhanh | Chọn nghĩa trong thời gian | Correctness + timer policy | P1 |
| E45 | Tìm từ trong đoạn | Highlight từ/grammar | Span ID | P1 |
| E46 | Chọn nghĩa đa âm | 行 trong 银行 | Contextual sense/reading ID | MVP |
| E47 | Chuyển giản/phồn | 书 ↔ 書 | Script mapping theo sense | P1 |
| E48 | Bài ba ngôn ngữ | 中文 ↔ Vietnamese ↔ English | Pair/slot answers | MVP |
| E49 | Phân biệt văn phong | Câu lịch sự/khẩu ngữ | Context option | P1 |
| E50 | Đọc thành tiếng | Đọc câu theo mẫu | ASR + pronunciation confidence | P2 |

### EX-02 — Ví dụ hợp đồng dữ liệu (public / private tách riêng)
```json
{
  "exerciseInstanceId":"exi-001", "type":"singleChoice", "schemaVersion":1,
  "prompt":{"locale":"vi","text":"Chọn nghĩa của 学习"},
  "options":[{"id":"a","text":"học tập"},{"id":"b","text":"ăn cơm"},{"id":"c","text":"đi bộ"}],
  "maxPoints":1, "hintAvailable":true
}
```
Private rubric (DB/server): `correctOptionIds:["a"]`, `knowledgeId:sense-xuexi-study`, `skill:recognition_meaning`, `feedback:{vi:...,en:...}`. Submit: `attemptId, exerciseInstanceId, answer:{optionId:"a"}, clientRequestId`. Không nhận `score`, `isCorrect`, `XP` làm dữ liệu đáng tin. Option IDs được shuffle cố định cho mỗi attempt, không lộ correct qua field name, thứ tự hay endpoint phụ.

### EX-03 — Chấm khách quan, normalize và feedback
- MCQ exact; multiple select exact mặc định; nếu partial `max(0,(correctSelected - wrongSelected)/correctCount)` chặn ở 1, không dùng cho bài thi trừ blueprint chỉ định. Match: số cặp đúng / tổng. Multi-blank: trọng số từng slot. Integer: parse theo locale và giới hạn. Sequence: so khớp thứ tự token ID với các chuỗi chấp nhận; token trùng có ID riêng.
- Pinyin: Unicode NFC, lower-case, bỏ khoảng trắng dư, hỗ trợ dấu và số thanh, normalize ü/v/u: nếu cấu hình. Thanh nhẹ biểu diễn 0/5 hoặc không dấu theo policy; tách syllable theo ngữ cảnh, không bỏ dấu thanh nếu bài kiểm tra thanh. Ví dụ xue2 xi2 và xuéxí tương đương khi cùng âm tiết/thanh.
- Nghĩa/dịch: danh sách accepted variant được biên tập, giữ dấu tiếng Việt; trim/collapse spaces, case fold tiếng Anh nếu phù hợp. Không fuzzy match mọi chữ gần giống. Đáp án ngữ pháp có nhiều biến thể hợp lệ; cho báo lỗi và mở review. AI không được tự coi một đáp án hợp lệ là sai chắc chắn khi thiếu bằng chứng.
- `firstAttemptScore`, `finalPracticeScore`, `hintCount`, `isAssisted`, `elapsedMs`, `responseVersion`, `gradingVersion`, `gradedAt`, `evidenceEligible` lưu riêng. Practice có feedback ngay, explain tại sao, cho xem đáp án sau submit; exam không lộ đúng sai trước thời điểm công bố.

## 7. Hanzi Lab — luyện viết và nhận diện chữ

### HAN-01 — Trang chi tiết chữ
Glyph cỡ lớn, script, số nét, radical theo hệ từ điển, cấu phần cấu tạo, Pinyin theo cách đọc, audio, nghĩa vi/en, từ ghép, câu ví dụ, chữ dễ nhầm, biểu đồ bố cục (trái-phải, trên-dưới, bao quanh, độc thể) và nguồn. Gợi nhớ hình ảnh có nhãn mnemonic (mẹo nhớ), không trình bày như nguồn gốc lịch sử nếu chưa kiểm chứng. Có nút lưu sổ tay, học nét, luyện nhận diện, nghe âm, luyện viết không mẫu.

### HAN-02 — Luồng luyện viết
1. Xem animation nét (play/pause/replay/step, tốc độ tùy chọn), bật lưới 田字格 hoặc 米字格.
2. Tô theo mẫu rõ: nét hiện sáng, người dùng rê chuột/bút/chạm; báo lỗi vị trí/hướng, giữ nét đúng; cho undo/clear.
3. Mẫu mờ: không highlight nét trừ khi xin gợi ý. Sau 3 nét sai liên tiếp cùng nét, có thể hiện mẫu theo policy; đánh dấu assisted, không phạt điểm mastery quá mức.
4. Không mẫu: prompt nghĩa/âm thanh hoặc Pinyin, không hiển thị glyph. Kiểm tra chữ đã học; chấm đúng thứ tự, hướng, hình học ở mức phù hợp; không chấm phong cách thư pháp.
5. Tổng kết: nét sai, số lần thử, hình minh họa overlay, gợi ý luyện thêm. Có thể tự đánh giá mức tự tin nhưng không biến self-report thành điểm thi.

### HAN-03 — Thu thập và chấm stroke
- Dùng Pointer Events cho mouse/touch/pen; capture pointer, touch-action none chỉ trong vùng viết, handle pointercancel, DPI scaling, keyboard alternative là dạng nhận diện (không tính chứng cứ viết). Tọa độ chuẩn hóa [0,1], timestamp tương đối, giới hạn điểm/nét và số nét. Không lưu pressure trừ có mục đích, không lưu raw handwriting vô hạn; lưu điểm/tổng hợp và mẫu raw nếu đồng ý/được phép.
- Hanzi Writer là ứng viên render SVG/quiz/animation. Dữ liệu stroke từ dự án liên quan có giấy phép riêng; kiểm tra bản quyền, ghi công, lưu dataset/version, không assume cùng MIT với thư viện. Có provider abstraction, cache data, fallback 'Chưa có dữ liệu nét' và không sinh điểm viết giả.
- Chấm luyện tập: so template theo nét và trình tự; resample points, normalize trong cùng hệ tọa độ ô, kiểm tra hướng, khoảng cách path, start/end. Không normalize riêng từng nét đến mức mất vị trí tương đối. Ngưỡng theo glyph/stroke/difficulty; hiệu chỉnh bằng mẫu thật mouse/touch/pen. Chấp nhận sai lệch tự nhiên, không yêu cầu khớp pixel.
- Đề xuất rubric thử nghiệm: S_order 30%, S_direction 20%, S_geometry 35%, S_completion 15%; điểm thành phần [0,1], tổng *100. Thiếu nét hoặc sai thứ tự trọng yếu thì không pass dù tổng cao; ngưỡng practice 70/100, independent writing 80/100, đều phải hiệu chỉnh. Guided trace và independent writing tách skill evidence. Nếu thư viện chỉ có hit/miss thì dùng rubric đơn giản đúng/sai + hints, không bịa subscore chi tiết.
- Practice có phản hồi tức thời từ client; nếu tính thành tích xếp hạng, server cần verifier riêng hoặc chấm có giám sát; không coi client event là chống gian lận. MVP không tính viết client-only vào thi đối kháng.

### HAN-04 — Character radar và chữ dễ nhầm
Bộ cặp nhầm được biên tập: 日/目, 人/入, 未/末, 土/士, 木/本; từ lỗi thực tế cá nhân tạo hàng đợi contrast practice. Hiển thị 2 chữ cùng font, tô vị trí khác, nghe cách đọc, tạo câu phân biệt. Chế độ nhìn thoáng 1–3 giây tùy chọn, không bắt buộc cho người cần hỗ trợ. Tạo cây cấu phần/bộ thủ dùng cùng character IDs, không coi mọi cấu phần là bộ thủ từ điển.

### HAN-05 — Chữ viết tự do nâng cao
P2: canvas viết từ/đoạn, nhận dạng chữ bằng OCR/handwriting recognition nếu có model hợp lệ. OCR đoán glyph không chứng minh đúng thứ tự nét; cần tách kết quả recognition vs stroke assessment. Không dùng ảnh giấy do trẻ upload để huấn luyện mặc định. Cho xuất worksheet PDF in ô vuông với chữ, nghĩa, Pinyin, attribution; đây là tính năng sau MVP.

## 8. Pinyin, thanh điệu, nghe và nói

### PIN-01 — Pinyin Academy
Bảng âm đầu, vận mẫu, thanh; click nghe âm, chọn ghép âm hợp lệ, đối chiếu cặp gần, bài nghe phân biệt; gõ Pinyin có bàn phím tone picker, hỗ trợ chuột và bàn phím. Bài phát âm giải thích khẩu hình bằng minh họa biên tập, không tự động chấm bằng việc nghe TTS đơn thuần. Pinyin mode giảm hỗ trợ dần, có chế độ âm→chữ, không buộc tắt đối với người khuyết tật.

### LIST-01 — Listening lab
Audio chuẩn do người đọc hoặc TTS đã kiểm duyệt; phân loại voice, locale, speed, script, text hash, license. Player hỗ trợ replay, tốc độ, transcript theo chế độ. Practice replay không giới hạn; exam theo blueprint, server lưu lượt phát cho client chính thức nhưng không tuyên bố ngăn ghi âm. Mất audio: retry/fallback transcript chỉ ở practice và đánh dấu không đủ evidence nghe; đề thi chính thức nội bộ phải báo incident, có quy tắc retake. Câu hỏi về ý chính, chi tiết, thứ tự, suy luận; không luôn đưa transcript trước câu hỏi.

### SPEAK-01 — Speaking lab
- Xin quyền mic lúc cần; record 1–30s theo dạng, playback, xóa, retry; không bật mic nền. ASR (nhận dạng lời nói) trả transcript/confidence; phát âm và tone cần engine chuyên biệt nếu muốn đo, không lấy độ giống transcript suy ra phát âm chuẩn. Dùng `SpeechProvider` interface, lưu modelVersion, confidence, rubric.
- Feedback tách độ đủ nội dung, độ rõ, âm tiết/âm đầu/vần, thanh điệu nếu provider thực sự có khả năng. Nếu confidence thấp hoặc nhiễu, trả `UnableToAssess`, cho thử lại, không phạt. Practice có transcript và gợi ý; thi viết/nói có chấm người nếu cần, không xếp hạng dựa hoàn toàn vào AI chưa hiệu chỉnh.
- P1 thử lặp từ/câu và shadowing. P2 hội thoại mở; không giả lập người thật, không hướng AI trò chuyện ngoài phạm vi học. Có nút skip và hoạt động thay thế, nhưng không gán mastery nói khi chưa nói.

## 9. Vocabulary, ngữ pháp, đọc hiểu, dịch thuật

### VOC-01 — Từ điển và sổ tay
Search chữ giản/phồn, Pinyin dấu/số, nghĩa vi/en; hỗ trợ từ đa âm, nhiều sense, bộ thủ, cấp/chủ đề. Search không dấu tiếng Việt chỉ để tìm kiếm, không áp dụng chấm. Kết quả ưu tiên exact glyph/lexeme, prefix, sense; có pagination, debounce. Detail hiển thị các trường kiến thức đã nêu; chọn sense trước khi tạo flashcard. Bookmark/folder cá nhân, import danh sách có giới hạn, deduplicate theo knowledge+direction; user-created card private mặc định, không vào bài thi chung. Ghi chú cá nhân không thành dữ liệu biên tập. Có export danh sách cá nhân.

### GRM-01 — Grammar Dojo
Danh mục grammar theo cấp/nhóm (trật tự từ, trợ từ, lượng từ, câu hỏi, bổ ngữ, so sánh, thời/thể…), prerequisite; học công thức, sơ đồ câu bằng token màu (không chỉ màu), ví dụ đúng/sai, ghi chú lỗi người Việt/người Anh. Practice từ chọn cấu trúc → điền → sửa → tạo câu → dùng trong hội thoại. Ví dụ: `主语 + 比 + 比较对象 + 形容词`; nội dung phải có ngữ cảnh và giới hạn, không dùng một công thức làm quy tắc tuyệt đối. Track mastery theo grammar point và loại hoạt động, không chỉ bài học chứa nó.

### READ-01 — Story reader
Truyện ngắn phân cấp, từ được đánh dấu, click xem nghĩa/Pinyin/audio, chế độ đọc thuần chữ, đọc có hỗ trợ, nghe từng câu; bản dịch ẩn mặc định hoặc bật theo nhu cầu. Có câu hỏi hiểu, suy luận, sắp xếp sự kiện. Độ khó dựa trên knowledge coverage, gợi ý truyện chứa phần lớn từ đã biết nhưng không cấm người học chọn truyện khó. Thêm từ chưa biết vào sổ tay, không mặc định đánh mastery chỉ vì click nghĩa.

### TRANS-01 — Translation workshop
Trung↔Việt, Trung↔Anh; chế độ so sánh 3 bản câu; phân biệt dịch sát nghĩa và tự nhiên, giải thích cấu trúc và từ thay thế. Word bank cho mới, free input cho cao hơn. Rubric đề xuất 40% đúng nghĩa, 25% ngữ pháp, 20% từ vựng, 15% tự nhiên; chấm AI chỉ là gợi ý khi chưa có rubric được hiệu chỉnh. Cho xem nhiều bản hợp lệ. Không coi dịch Việt→Anh là bằng chứng mastery Trung.

## 10. Mastery (mức thành thạo), SRS (ôn tập ngắt quãng) và cá nhân hóa

### MAS-01 — Mô hình đo
`KnowledgeMastery(userId, knowledgeId, skill, script, direction)` với evidence count, recent score, independent success count, lastEvidenceAt, state, modelVersion. Skill enum: recognition, meaning_recall, pinyin, tone, listening, writing_guided, writing_independent, grammar_usage, reading, speaking, translation. Chữ và từ link nhau nhưng không tự cộng toàn bộ skill. Chưa có evidence = Unknown; không coi là 0 điểm năng lực thực sự.
- Baseline minh bạch: cho mỗi evidence hợp lệ điểm r∈[0,1], nếu chưa có score thì score=r, nếu có `scoreNew=0.75*scoreOld+0.25*r`. Chỉ first independent response hoặc independent review đủ điều kiện cập nhật; hint-heavy practice lưu feedback nhưng không dùng chứng minh mastery. Câu có nhiều mục tiêu dùng rubric mapping; nếu không tách được phần đúng từng mục thì chỉ ghi evidence mức exercise/primary target, không fan-out giả.
- Trạng thái: Unknown nếu chưa có evidence; Learning nếu có nhưng chưa đủ; Familiar nếu score≥0.6 và ≥2 evidence độc lập; Mastered nếu score≥0.85, ≥3 evidence độc lập ở ≥2 ngày khác nhau, không có due quá hạn > ngưỡng chính sách; NeedsReview nếu đã familiar/mastered nhưng đến hạn hoặc thất bại mới nhất nghiêm trọng. Trạng thái due có thể overlay thay vì xóa mastery lịch sử. Chỉ số không phải chuẩn tâm lý học; theo dõi để hiệu chỉnh.
- Dashboard 6–8 kỹ năng tổng hợp theo course scope, kèm coverage: số mục có evidence / tổng mục. Không vẽ 90% khi chỉ làm 1 câu đúng; hiển thị 'chưa đủ dữ liệu'. Không dùng XP làm mastery.

### SRS-01 — Hàng đợi ôn
Mỗi card có knowledge + direction + skill + script, trạng thái New/Learning/Review/Relearning/Suspended, dueAt UTC, lastReviewAt, intervalDays, algorithmVersion, reviewLog. Ví dụ 我 nhận nghĩa và 我 viết từ trí nhớ là 2 thẻ khác nhau. Dedup theo unique user/card dimensions; `SrsCard` được tạo khi có lesson introduction/review eligibility hoặc user lưu thẻ. Xóa bookmark không tự xóa lịch ôn.
- MVP deterministic scheduler có các interval [1,3,7,14,30,60] ngày, step 0..5; New chưa có step. Again: step=0, due +10 phút, state Relearning. Hard: giữ step, due +1 ngày (New step=0). Good: New→step0; có step→min(step+1,5); due theo interval của step. Easy: New→step1; có step→min(step+2,5); due theo interval; chỉ cho Easy nếu đúng độc lập, tùy tự đánh giá. Sai → Again; đúng có hint → tối đa Hard. Đây là thuật toán đơn giản đề xuất, không gắn nhãn FSRS.
- Lưu mỗi review event bất biến (rating, outcome, previous/new due, algorithmVersion). Server cập nhật card bằng optimistic concurrency; cùng một event không tính 2 lần. Khi 2 thiết bị review cùng card, kiểm tra cardVersion; event cũ giữ audit nhưng không dời lịch lần nữa. Không dùng thời gian thiết bị làm nguồn tin duy nhất.
- P1/2 có thể chuyển FSRS bằng thư viện đã kiểm tra, migration giữ review logs, shadow compute, so sánh retention và workload trước khi bật. Không tự chế công thức FSRS.

### SRS-02 — Ưu tiên và lỗi
Sort due trước, độ khó/cường độ quên, mục tiêu khóa, chưa ôn lâu; cap new items (mặc định 10/ngày, người dùng chỉnh 0–30); khi backlog >40, đề xuất giảm mục mới. Leech (mục liên tục quên) khi ≥5 lần Again trong 14 ngày, gắn tag và tạo bài phân biệt/ngữ cảnh, không chỉ tăng tần suất. Suspend theo ý người dùng, un-suspend giữ lịch nhưng không phạt.

### ERR-01 — Sổ lỗi thông minh
Nhóm theo knowledge, skill, errorCode (ToneMismatch, ConfusableGlyph, WrongStrokeOrder, WordOrder, WrongSense, MissingParticle, ListeningConfusion...). Lưu reference attempt/item/version, câu trả lời đã rút gọn, đúng/giải thích khi được phép. Ưu tiên lỗi lặp, cho filter và tạo phiên 5–10 câu từ item tương đương, không chỉ lặp nguyên câu. Đánh dấu resolved sau 2 lần đúng độc lập ở 2 phiên, giữ lịch sử; nếu sai lại mở lại. Với exam, chỉ đưa vào sổ lỗi sau release policy.

# PHẦN II — GAME HÓA, ĐÁNH GIÁ VÀ CỘNG ĐỒNG

## 11. Adventure map và nhiệm vụ

### MAP-01 — World map
World scene gồm background/parallax, terrain/region, scenery, NPC, paths, lesson nodes, overlay. JSON map layout có nodeId, x/y normalized, layer, asset refs, path control points, accessible label, unlock policy. Node state từ API progress. Zoom/pan, minimap tùy màn lớn, route list tương đương cho keyboard/screen reader; không chỉ canvas không truy cập được. Touch không xung đột scroll, pause animation khi ngoài viewport. Map không chứa logic cấp thưởng.

### QUEST-01 — Quest engine
QuestDefinition phiên bản hóa: objective event type, target filter, threshold, eligibility, period, reward, maxClaims, start/end. QuestInstance user/period có progress, status `Active/Completed/Claimed/Expired`. Ví dụ daily: học 1 bài mới, ôn 5 mục, viết đúng 3 chữ độc lập; weekly: học 4 ngày, hoàn thành 3 chủ đề; side quest: NPC cần tìm 5 từ ở chợ. Không sinh quest không thể làm với level/thiết bị/quyền hiện tại. Cho reroll 1 quest/ngày miễn phí theo config, không cấp reward quest đã thay. Objective dựa domain event server-confirmed, dedup event ID, không đếm mở màn hình.
- Auto-claim cho XP cơ bản, vật phẩm quest claim hoặc auto tùy policy; chọn một cơ chế cho từng quest, hiển thị rõ. Expiry xử lý theo period được snapshot; reward hoàn thành trước expiry nhưng chưa claim có grace 24h (config). Atomic claim + ledger, retry không nhân đôi.

### STORY-01 — Nhập vai NPC
NPC, Location, DialogueGraph version, Node (line/prompt/choice/feedback/end), Edge (intent/condition/next). Nội dung biên tập, không cần AI ở P1. Tình huống: quán trà, mua vé, hỏi đường, phỏng vấn, thương lượng, khám bệnh chỉ học ngôn ngữ không tư vấn y tế. Mỗi nhiệm vụ có mục tiêu giao tiếp, choices có thể đúng nhiều cách, feedback lỗi ngôn ngữ vs lựa chọn lịch sự. Có transcript và dịch sau lượt, retry nhánh; completion dựa mục tiêu đạt, không bắt click mọi nhánh. Ví dụ: NPC hỏi 你想喝什么？ chọn 我想喝茶。 rồi xác nhận số lượng; đáp án không phù hợp có giải thích, quay lại, không dead-end.

## 12. XP, streak, thành tựu và avatar

### GAME-01 — XP và level
XP là mức hoạt động, không đại diện trình độ HSK. Đề xuất: mỗi lesson pass lần đầu +30 XP, bonus ≥95% first independent score +10; review hợp lệ +2/item lần đầu theo due event (tối đa 40 XP/ngày), luyện viết độc lập +3/glyph đủ điều kiện (tối đa 30/ngày), chapter boss lần đầu +60, quest +10–50 config. Replay cùng lesson +5 tối đa 2 lần/ngày nếu có evidence mới; practice không đạt không mất XP, có thể không nhận completion reward. Tránh double award nếu review nằm trong lesson: event có reward category và policy rõ, bonus quest được phép cộng riêng. XP balance là tổng ledger, không sửa tay trực tiếp. Level n (n≥1) cần cumulative `50*(n-1)*n` XP; level 1=0, 2=100, 3=300, 4=600; server tính. Đổi curve có version và migration, không làm mất XP.

### GAME-02 — Streak (chuỗi ngày học)
Một ngày đạt nếu hoàn thành ≥1 lesson hợp lệ hoặc ≥5 review cards khác nhau được server chấm, hoặc ≥3 independent writing items nếu verifier/policy cho phép. Không đếm login. `LearningDay` unique user/localDate, timezone IANA (Asia/Ho_Chi_Minh mặc định cho vi nếu user không chọn). Server time authoritative, UTC lưu, convert theo timezone snapshot. Đổi timezone có cooldown 7 ngày, không cấp 2 ngày nhờ đổi múi giờ; xử lý DST và midnight boundary. Ghi current/longest/lastQualifiedDate, daily goal riêng. Streak freeze optional tối đa 2 ngày dự trữ, kiếm qua hoạt động, không bán ép mua; chỉ áp dụng cho ngày bị bỏ lỡ và thông báo rõ, không tăng số ngày học thực. Có thể tắt streak và reminder.

### GAME-03 — Achievements
Badge theo milestones (học 10 chữ, viết độc lập 50 chữ khác nhau, ôn 100 card, giữ chuỗi 7 ngày, hoàn thành region). Rule version, criteria từ evidence, không đếm lặp một chữ. Mỗi achievement unique user+achievementVersion nếu one-time; badge có rarity/title/asset, có showcase profile riêng tư mặc định. Không trừng phạt tài khoản mới.

### GAME-04 — Coins, cosmetics, pet
Coin ảo không quy đổi tiền, không chuyển người dùng. Earn mặc định +5 first lesson, +15 boss, +quest config. Ledger immutable `transactionId/user/currency/amount/reason/reference/idempotencyKey`. Shop cosmetic: avatar frame, áo nhân vật, theme, pet decoration, trang trí nhà. Giá niêm yết, không loot box. Purchase: kiểm tra entitlement/stock nếu có, balance atomic, grant inventory, duplicate item không trừ tiền. Refund nếu lỗi grant qua reversal entry, không sửa lịch sử. Pet phát triển qua học đều, không bị chết/buồn vì nghỉ học; lời thoại khích lệ. Không cho cosmetic tăng điểm thi hoặc ưu tiên matchmaking.

### GAME-05 — Bảng xếp hạng và mùa giải
P1: opt-in leaderboard tuần, nickname ẩn danh, cohort theo cấp nội bộ/locale nếu phù hợp. Điểm leaderboard là `eligibleXP` có cap và rule version, không dùng tổng XP lifetime. Tie-break: điểm bằng nhau đồng hạng, thứ tự hiển thị ổn định theo userId; thưởng đồng hạng hoặc quy tắc công bố trước. Season start/end UTC, snapshot ranking, trạng thái finalized, có correction audit. P2 league thăng hạng, không bắt tham gia; không đánh giá khả năng tiếng Trung dựa hạng XP. Người dưới độ tuổi cho phép mặc định không công khai, cho ẩn profile và report.

## 13. Assessment (đánh giá), luyện thi và ngân hàng đề

### EXAM-01 — Các loại
| Loại | Đặc điểm | Feedback |
|---|---|---|
| Placement | Gợi ý điểm bắt đầu, không chứng chỉ | Sau test, có confidence |
| Checkpoint | 5–15 câu theo chương, retry | Sau submit |
| Region boss | Nhiều kỹ năng, mở vùng tiếp | Sau submit |
| Practice test | Đề luyện tùy chọn, không hạng | Sau câu hoặc cuối theo mode |
| Mock HSK | Theo blueprint chuẩn/phiên bản đã duyệt | Cuối bài hoặc release |
| Contest | Thời gian, lượt thi, xếp hạng, audit | Theo release policy |
| Speaking/writing evaluation | Có rubric, có thể chờ người chấm | Sau chấm |

### EXAM-02 — Blueprint (ma trận đề)
`ExamBlueprintVersion`: standardVersionId optional, level, sections, item counts, weights, difficulty distribution, skill coverage, time limits, shuffle policy, media replay policy, allowed resources, attempts, passingRule, feedbackRelease, accommodations, gradingMode. Admin có preview coverage, check thiếu pool; đề tạo từ bank đã publish, random seed server, tránh duplicate item và nội dung lặp không chủ đích; nếu không đủ pool báo lỗi, không silently bỏ tiêu chí. Có đề fixed form và generated form; ranking công bằng ưu tiên đề chung hoặc form tương đương đã hiệu chỉnh.

### EXAM-03 — Ví dụ blueprint nội bộ (không phải HSK)
Bài cuối chương Cổ Trấn: 20 câu, 20 phút: 5 nhận diện/từ, 4 Pinyin/nghe, 5 ngữ pháp, 4 đọc, 2 viết nếu server verifier đáng tin (nếu không chuyển sang practice writing ngoài điểm). Tổng 100, mỗi câu 5; pass ≥75 và có ≥50% mỗi nhóm bắt buộc nếu blueprint chọn. Quy tắc cố định trước bắt đầu, không thay giữa lượt.

### EXAM-04 — Trạng thái và đồng hồ
`ExamSession` Draft → Scheduled → Open → Closed → Grading → Published → Archived, Cancelled từ trạng thái cho phép. `ExamAttempt` NotStarted (reservation optional) → InProgress → Submitted/AutoSubmitted → PendingGrading → Graded → Released, Invalidated có lý do audit; trạng thái Graded không đồng nghĩa đã công bố. Server lưu startAt, deadline = min(start+duration, session hardCloseAt) nếu policy hard close; timer client chỉ hiển thị theo server time. Server nhận answer trước deadline; không chấp nhận chỉ dựa client timestamp. Autosave response revision, resume trong deadline, submit atomic và idempotent. Job auto-submit snapshot cuối server nhận được khi deadline hết; nếu job trễ, vẫn chặn mọi answer sau deadline. User xem kết quả chưa release chỉ thấy trạng thái, không lộ điểm/đáp án theo policy.
- Network: client có pending indicator; retry request có cùng key; mất mạng vẫn đếm giờ; khi reconnect lấy snapshot server; không hứa giữ đáp án chưa tới server. Incident được ghi, admin có thể cấp retake theo quy định, không tự kéo dài mọi attempt. Cancel event thông báo và xử lý phí/entitlement nếu có. Accommodations thời gian/định dạng snapshot theo user trước thi, không lộ ra leaderboard.

### EXAM-05 — Chấm, review, phúc khảo
Score = sum(itemEarned * section policy) / max theo blueprint * scale. Dùng decimal hoặc integer basis points, round một lần cuối theo quy tắc. Câu bắt buộc bỏ trống =0. Rubric subjective có tiêu chí, trọng số, grader, version; pending không vào rank. Grader chấm ẩn danh nếu có, second grader khi chênh lệch > ngưỡng config; AI feedback chỉ advisory hoặc triage, không tự quyết giải thưởng. Regrade tạo version và delta, publish correction, cập nhật rank/reward reversal theo quy trình. User gửi appeal trong 7 ngày mặc định, chọn item/lý do, status Open→Reviewing→Resolved/Rejected, reviewer độc lập nếu có thể. Không chỉnh đáp án ngầm sau event.

## 14. Giải đấu và PvP (đối kháng người chơi)

### TOUR-01 — Giải đấu theo mùa (P1 asynchronous)
Organizer tạo Tournament → Division (level/cohort) → Round → Session/Form. Rule: eligibility, registration open/close, timezone, attemptLimit, schedule, scoring, tie-break, advancement, reward, release. User đăng ký division phù hợp, tránh đăng ký nhiều nếu exclusive. Có trang thể lệ, countdown theo giờ server, check-in tùy chọn, thi, xem kết quả, lịch vòng kế tiếp. Round advancement theo rank/cutoff đã công bố, xử lý tie tại cutoff (cho tất cả đồng hạng vào hoặc secondary tie-break đã công bố). No-show status, withdrawn, disqualified audit. Không có phí cược.
- Ranking đề xuất: score desc, nếu thể lệ có speed tie-break thì elapsedMs asc chỉ cho câu khách quan phù hợp và có accessibility policy; nếu bằng vẫn đồng hạng. Đề thi nên ưu tiên accuracy; server không dùng ping/client clock làm score. Tạo `LeaderboardSnapshot` từ attempts Released, filter invalid, select best/first theo rule. Public kết quả dùng nickname; admin có export riêng theo quyền.

### PVP-01 — Đấu 1v1 (P2)
Queue theo division, skill pool, locale nếu cần, max wait; nếu không có người, đề xuất practice bot có nhãn rõ (không giả người thật, không tính rank). Match states Queued→Matched→Ready→Active→Finalizing→Completed / Cancelled / Forfeited. Ready timeout, reconnect grace đề xuất 20s trong tổng thời gian, không tạm dừng match vì mất mạng. Server phát cùng item sequence và deadline, submit mỗi item một lần; server adjudicate; không phát correct answer khi đối thủ còn trả lời. Không chat tự do trong MVP/P1. Không cược coin, không mua ưu thế.
- Score mode: đúng +100, sai 0, không bonus tốc độ mặc định; 10 câu, mỗi câu 15–25s tùy loại, deadline authoritative. Tie draw; optional rating Elo sau đủ match và có anti-abuse. Disconnect trước ready hủy không phạt; sau active xử lý theo rule công bố (forfeit sau grace), tránh lạm dụng quit. Idempotent finalize, rating ledger, match replay log. Chống farming với cặp đối thủ lặp/điểm bất thường, review thủ công, không auto ban từ một tín hiệu.

## 15. Mini-game và chức năng sáng tạo

| ID | Tính năng | Luật và mục tiêu học |
|---|---|---|
| FUN-01 | Radical Forge — Lò rèn bộ thủ | Ghép cấu phần thành chữ hợp lệ, mở bộ sưu tập; chỉ dùng mapping đã biên tập |
| FUN-02 | Tone Garden — Vườn thanh điệu | Nghe âm, chọn thanh phù hợp để cây phát triển; không dùng mic nếu chưa cấp quyền |
| FUN-03 | Memory Train — Tàu ký ức | Mỗi toa là nhóm thẻ SRS đến hạn; hoàn thành theo accuracy, không phạt chậm |
| FUN-04 | Mystery Scroll — Mật thư | Đọc đoạn, tìm từ khóa, giải câu đố bằng ngữ pháp; có hint |
| FUN-05 | Lost Glyph — Chữ thất lạc | Phân biệt cặp chữ hay nhầm, tìm glyph đúng trong ngữ cảnh |
| FUN-06 | Tea House — Quán trà | Hội thoại phân nhánh, chọn món, hỏi giá, lượng từ, thanh toán giả lập |
| FUN-07 | Journey Journal — Nhật ký hành trình | Viết 1–3 câu/ngày, lưu private, nhận gợi ý cấu trúc |
| FUN-08 | Hanzi Museum — Bảo tàng | Bộ sưu tập chữ, nguồn gốc đã kiểm chứng, nhóm theo bộ thủ/chủ đề |
| FUN-09 | Time Travel Stories | Truyện theo bối cảnh lịch sử/văn hóa có biên tập; không bịa sự kiện thành fact |
| FUN-10 | Weekly Expedition | Mục tiêu hợp tác tổng hợp (ví dụ 1000 lượt ôn hợp lệ toàn cộng đồng), không ép đóng góp |
| FUN-11 | Personal Rival | So sánh với thành tích chính mình tuần trước, không cần leaderboard |
| FUN-12 | Build Your Village | Dùng cosmetic mở trang trí làng sau mốc học, không làm gián đoạn học chính |
| FUN-13 | Bản đồ nhiệt chữ khó | Nhìn bộ thủ/nhóm chữ có nhiều lỗi; drill theo cụm |
| FUN-14 | Passport thực tế | Thu dấu khi hoàn thành tình huống giao tiếp, kể cả không xếp hạng |
| FUN-15 | Daily Chinese Lens | Mỗi ngày một câu thực tế + giải thích ba ngôn ngữ; P2 OCR ảnh tự chụp có consent |

Tất cả mini-game phải sử dụng Exercise/Knowledge/Attempt/Reward engines chung; không tạo 15 hệ điểm riêng. Không cấp mastery cho việc click trang trí. P1 chọn Radical Forge, Lost Glyph, Tea House trước; các trò khác backlog.

## 16. Social, lớp học, thông báo và an toàn

### SOC-01 — Cộng đồng (P2)
Friend invite bằng code/link, accept/reject/block; profile chỉ hiển thị nickname, avatar, badge theo consent; không public email/địa chỉ/ngày sinh. Không private chat với người lạ trong MVP, trẻ em tắt discovery/chat/leaderboard mặc định theo policy phù hợp luật và độ tuổi. Report content/user, moderation queue, block ngay với người report, audit, appeal. UGC không publish vào kho giáo trình nếu chưa review. Không leaderboard lớp giữa trẻ em và người lớn công khai.

### CLASS-01 — Giáo viên (P2)
Teacher tạo class, join code hết hạn, student membership, co-teacher quyền rõ. Assignment tham chiếu lesson/exam version, dueAt, attempt policy, grading, accommodations; báo cáo completion/coverage/skill gaps. Teacher chỉ xem lớp được phân quyền, không xem chat/journal private; export theo policy, audit. Giáo viên rời lớp không xóa dữ liệu học cá nhân. Student học cá nhân không cần schoolId. Nếu sau này multi-tenant, tenant isolation và role scope server-side.

### NOT-01 — Notification
In-app, email, web push opt-in. Event: review due, assignment due, quest/round release, kết quả, bạn mời (P2). Preference per channel/type, quiet hours local, daily cap đề xuất 2 notification học/ngày, dedup period, unsubscribe. Security alert giao dịch/tài khoản tách marketing. Không gửi nội dung nhạy cảm qua lock screen. Scheduled job lấy due notifications, outbox retry, trạng thái Sent/Failed/Cancelled, exponential backoff, DLQ. Không gửi lại khi user vừa học xong/đã tắt preference.

## 17. AI Tutor và AI sinh nội dung (P1/P2, optional)

### AI-01 — Tutor
Có nút 'Giải thích thêm' theo câu đã chấm, chat tiếng Trung theo chủ đề, sửa câu, đề xuất drill, giải thích ngữ pháp Việt/Anh, role-play NPC. Retrieval (truy xuất) từ kho đã publish; context chỉ gồm knowledge/lesson đang học, error tags cần thiết, locale, level; không gửi mật khẩu, dữ liệu định danh hoặc lịch sử không cần thiết. Phản hồi cấu trúc: correction, explanation, examples, confidence/uncertainty, nextExerciseSuggestion. Nếu không chắc, nói rõ và cho report. Không trả đáp án đề thi đang diễn ra, kiểm tra attempt mode server-side; prompt injection từ UGC/câu trả lời không thay quyền hệ thống.
- Không bắt buộc AI để hoàn thành core flow. Provider abstraction, quota theo user/ngày, token budget, timeout, retry có giới hạn, cache nội dung giải thích theo contentVersion+locale (không cache riêng tư chung), fallback biên tập. Chi phí ghi per request. AI không tự thay mastery, reward, grade contest, publish content hoặc chạy SQL. User có thể tắt cá nhân hóa AI.

### AI-02 — Sinh nội dung cho admin
Chọn cấp, mục tiêu, dạng, số câu, locale; AI tạo draft có source references nếu có, accepted answers, explanation và difficulty gợi ý. Schema validator kiểm tra required fields, duplicate, option uniqueness, ambiguous distractors, Pinyin và script, asset rights, knowledge link; người biên tập kiểm tra ngữ pháp, văn hóa, đáp án; reviewer publish. Generated content ghi provider/model/promptVersion, không lưu secret; không dùng đề công khai có bản quyền nếu chưa có quyền. Không đưa raw AI output thẳng vào đề thi.

# PHẦN III — QUẢN TRỊ, GIAO DIỆN VÀ DỮ LIỆU

## 18. Vai trò và phân quyền

### RBAC-01 — Roles (vai trò) và scope (phạm vi)
| Role | Quyền chính | Không được phép mặc định |
|---|---|---|
| Guest | Xem landing, học demo, xem nội dung public | Thi đấu, mua hàng, dữ liệu người khác |
| Learner | Học, làm bài, quản lý hồ sơ, ôn tập, thi đủ điều kiện | Sửa điểm, publish, xem đáp án private |
| ContentAuthor | Tạo/sửa draft được giao, preview | Publish một mình, xem dữ liệu riêng người học |
| ContentReviewer | Review, approve/reject, yêu cầu sửa | Thay điểm thi, thay quyền người dùng |
| ContentPublisher | Publish/retire bản đã approve | Publish draft chưa duyệt |
| ContestManager | Tạo giải, blueprint, lịch, danh sách, release theo quyền | Sửa điểm trực tiếp, xem tài khoản nhạy cảm |
| Grader | Chấm bài được assign, ghi rubric | Xem toàn bộ hồ sơ, publish rank |
| Support | Xem trạng thái hỗ trợ tối thiểu, xử lý ticket, cấp retake có audit | Xem password, đọc journal, cấp XP tùy ý |
| Moderator | Report, hide/block nội dung, xử lý vi phạm | Đọc dữ liệu ngoài vụ việc |
| Teacher (P2) | Lớp được giao, assignment, báo cáo scope lớp | Dữ liệu lớp khác, journal riêng |
| FinanceAdmin (P2) | Giao dịch thuê bao, refund theo policy | Sửa nội dung, đọc bài riêng |
| SystemAdmin | Quản lý cấu hình, role, vận hành | Không bỏ qua audit, không tự approve hành động rủi ro nếu cần 2 người |

- Permission dạng `Content.CreateDraft`, `Content.Review`, `Content.Publish`, `Exam.Manage`, `Exam.Release`, `Exam.GradeAssigned`, `Exam.Invalidate`, `Reward.Adjust`, `User.SupportRead`, `User.AssignRole`, `Audit.Read`, `System.Configure`. UI kiểm quyền để ẩn nút nhưng API phải kiểm tra lại cả role, scope và ownership. Default deny. Role hệ thống và role trong lớp không dùng chung scope.
- Admin bắt buộc MFA (xác thực nhiều yếu tố) trước production; session ngắn hơn learner; các thao tác release giải, invalidate, reward adjustment, thay role admin phải có reason và audit; áp dụng phê duyệt kép cho sửa kết quả hoặc cấp thưởng giá trị cao. Không lưu PII (thông tin nhận dạng) dư thừa vào log.

## 19. CMS — Quản trị học liệu và vận hành

### CMS-01 — Luồng biên tập
`Draft → InReview → ChangesRequested → Draft → Approved → Scheduled/Published → Retired`. Không cho author publish draft không duyệt. Draft có revision (optimistic lock) để tránh ghi đè; reviewer phải thấy diff. Published version bất biến; sửa tạo draft version mới, giữ version ID cũ cho attempt đang chạy; publish atomically cập nhật current pointer, reindex search và cache invalidation qua event. Retire ẩn đối với lượt mới nhưng giữ lịch sử, dữ liệu đang thi xử lý theo incident policy. Delete chỉ cho draft chưa tham chiếu hoặc theo quy trình privacy; không hard delete nội dung đang được tham chiếu.

### CMS-02 — Các module quản trị
| Module | Nghiệp vụ |
|---|---|
| Dashboard | User active, completion, item lỗi, backlog biên tập, job, chi phí AI |
| Character bank | CRUD draft, bộ thủ, stroke source, variants, multi-readings, ví dụ |
| Dictionary | Lexeme, sense, collocation, audio, mapping từ/chữ, trùng nghĩa |
| Grammar | Cấu trúc, tags, lỗi phổ biến, prerequisite, ví dụ |
| Sentence/passage | Câu, token spans, translations, audio, dialogue graph |
| Media library | Upload, scan, preview, transcode, metadata/license, usage tracking |
| Curriculum builder | Chuẩn/version, course, region, chapter, node, prerequisite DAG |
| Map editor | Kéo thả node, layer, asset, đường, preview mobile và route list |
| Lesson editor | Kéo thả step, exercise picker, required/optional, locale preview |
| Exercise bank | Registry schema, filter skill/level/difficulty, bulk draft, duplicate check |
| Exam builder | Blueprint, form, distribution, simulation, preview, pool validation |
| Contest | Lịch, division, round, registrations, incidents, grading/release/rank |
| Quest/achievement | Rules dạng cấu hình an toàn, preview event matching, reward cap |
| Cosmetic shop | SKU, inventory, price, availability, transaction audit |
| Users/support | Tra cứu theo quyền, disable/restore, retake, tickets, consent |
| Moderation | Reports, evidence, quyết định, appeal |
| System | Feature flags, locales, scheduler, providers, limits, health |

### CMS-03 — Import dữ liệu
CSV/XLSX/JSON có template version, dry-run, mapping fields, normalize, preview thêm/sửa/bỏ qua, validate refs và language completeness, báo lỗi row/field/code. Không dùng tự động ghi đè published. Import job `Uploaded → Validating → Ready/ValidationFailed → Importing → Completed/PartialFailed/Failed/Cancelled`. MVP chỉ commit draft đã chọn; mỗi batch transaction, job row status, idempotency key file hash+mapping+operator action; retry failed rows không duplicate. Row ambiguous (ví dụ chữ đa nghĩa) cần reviewer chọn merge, không merge theo glyph duy nhất nếu là lexeme sense. Không chạy macro Excel; giới hạn kích thước/row, chống formula injection khi export, scan file, lưu file private và TTL.

### CMS-04 — Kiểm định chất lượng học liệu
Required: translation vi/en theo course, Pinyin đọc đúng sense, glyph/script, source/license, prompt rõ, answer đủ, giải thích, difficulty, knowledge link. Automated: schema, option ID distinct, correct IDs tồn tại, graph không cycle, media không missing, invalid Unicode, locale missing, exact duplicate. Human: ngữ pháp, bản dịch tự nhiên, distractor không mơ hồ, stroke đúng dạng, audio đúng thanh và câu. Review item statistics: correct rate, skip, mean response time, report rate; flag item quá dễ/khó, phân biệt thấp, có lỗi, nhưng không auto đổi difficulty hoặc invalidate exam. `ContentIssue` Open→Triaged→Fixed/Rejected; ảnh hưởng đề thi mở incident/regrade.

## 20. Sitemap và màn hình chi tiết

### UI-01 — Learner routes (đường dẫn đề xuất)
| Route | Màn hình / chức năng | Trạng thái cần thiết |
|---|---|---|
| `/` | Landing illustrated, demo, giới thiệu, CTA học | Guest/auth, reduced motion |
| `/login`, `/register`, `/recover` | Xác thực, quên mật khẩu | Invalid/locked/retry/success |
| `/onboarding/*` | Locale, mục tiêu, level, lịch, placement | Resume, skip, validation |
| `/learn` | Home: việc hôm nay, học tiếp, review due, kỹ năng, quest | New/returning/no due/offline |
| `/world` | Bản đồ các vùng, node, NPC | Locked/available/completed/mastered |
| `/world/[region]` | Map vùng + chapter list | Missing assets, fallback list |
| `/lesson/[id]` | Giới thiệu mục tiêu, kiến thức, thời lượng | Locked, changed version |
| `/lesson/attempt/[id]` | Player teach/exercise/feedback/progress/exit | Saving, paused, reconnect, pending grade |
| `/lesson/attempt/[id]/result` | Score, mistakes, XP, next | Failed/pass/pending/replay |
| `/review` | SRS queue, filters, due/new, session start | Empty, backlog, suspended |
| `/review/session/[id]` | Flashcard, answer, reveal, rating | Resume, duplicate sync |
| `/lab` | Hub luyện kỹ năng | Availability per device/provider |
| `/lab/hanzi` | Character lab, filter, random, custom list | No results, unavailable stroke |
| `/lab/hanzi/[id]` | Glyph detail, stroke, words, practice modes | Script variant, data missing |
| `/lab/pinyin` | Âm tiết, audio, thanh | Audio error, keyboard |
| `/lab/listening` | Nghe theo cấp/chủ đề | Player unavailable |
| `/lab/speaking` | Mic, record, feedback | Permission denied, no provider, low confidence |
| `/lab/grammar` | Grammar tree, detail, drill | Locked optional, no data |
| `/lab/translation` | Dịch, so sánh, lịch sử | Accepted variant, AI pending |
| `/lab/reading` | Thư viện truyện, story reader | Offline cached, missing translation |
| `/dictionary`, `/dictionary/[id]` | Search và chi tiết từ | Multi-sense, empty, loading |
| `/notebook` | Sổ tay, folder, export | Empty, private, dedup |
| `/mistakes` | Sổ lỗi, practice theo lỗi | Empty, resolved, filters |
| `/quests` | Daily/weekly/story tasks | Active/claimable/claimed/expired |
| `/stories/[id]` | Hội thoại NPC, phân nhánh | Resume, replay, choices |
| `/exams` | Hub test, checkpoint, mock, lịch | Eligibility, published only |
| `/exams/[id]` | Thể lệ, blueprint summary, start | Upcoming/open/closed/limit reached |
| `/exam/attempt/[id]` | Timer, navigation, answer save, submit | Reconnect, expired, readonly |
| `/exam/attempt/[id]/result` | Released score, breakdown, review, appeal | Pending, restricted, invalidated |
| `/tournaments`, `/tournaments/[id]` | Giải, đăng ký, round, rank | Registration lifecycle |
| `/leaderboards` | Opt-in, weekly/season rank | Private/no cohort/closed |
| `/profile`, `/achievements` | Avatar, progress, stats, badge | Private/public scope |
| `/inventory`, `/shop` | Cosmetic, equip, buy | Insufficient coins/owned |
| `/settings/*` | Locale, display, audio, notification, privacy, account | Save, conflicts, delete/export |
| `/help`, `/notifications` | FAQ, ticket, inbox | Empty, unread, errors |

P2 bổ sung `/duel`, `/classrooms`, `/friends`, `/journal`, `/tutor`, `/billing`. Không hiển thị nút vào module chưa bật feature flag. Mobile bottom nav đề xuất Học / Ôn / Luyện / Thi / Hồ sơ; desktop rail + nội dung lớn; dictionary và quest vào quick actions. URL trực tiếp cũng phải kiểm quyền.

### UI-02 — Home layout
Desktop: left rail navigation; top bar XP/streak/coin (có thể ẩn); hero bản đồ/vùng hiện tại + CTA 'Học tiếp'; daily plan gồm review, lesson, writing; cạnh phải quest và lịch; phía dưới skill radar với coverage và lịch sử học. Mobile: ưu tiên CTA và due review trước map thumbnail; không nhồi 10 thẻ giống nhau. Header không chiếm vùng học. Empty state cho tài khoản mới chỉ 2–3 hành động, không biểu đồ 0 khắp trang.

### UI-03 — Lesson player
Full-screen focus hoặc modal route, progress step, exit có dialog 'lưu và thoát' hoặc 'bỏ phiên'; câu hỏi chính, vùng tương tác, hint (nếu cho phép), check button disable khi answer invalid, feedback strip, continue. Không auto advance trước khi người đọc kịp hiểu; phím Enter chỉ submit nếu focus phù hợp, không cản IME. Tách speech/audio khỏi background music. Kết quả có first score, pass, knowledge mastered/needs review, XP ledger summary, nút ôn lỗi/học tiếp. Không confetti nếu reduced motion; success và error phân biệt bằng text/icon không chỉ màu.

### UI-04 — Exam player
Khung trung tâm câu hỏi, điều hướng số câu có trạng thái chưa làm/đã làm/đánh dấu, section tabs theo policy, timer, network/save status, submit confirm số câu trống, không hiển thị correct/hint trong contest. Mobile drawer câu số và sticky timer gọn; khi deadline kết thúc readonly và đồng bộ trạng thái. Không dùng modal che timer. Hỗ trợ bàn phím, zoom, screen reader, thời gian accommodations. Back/refresh không tự submit trừ policy rõ, không tạo attempt mới.

### UI-05 — Admin routes
`/admin/dashboard`, `/admin/content/characters`, `/words`, `/grammar`, `/sentences`, `/passages`, `/media`, `/curricula`, `/maps`, `/lessons`, `/exercises`, `/imports`, `/reviews`, `/exams`, `/tournaments`, `/grading`, `/appeals`, `/quests`, `/achievements`, `/shop`, `/users`, `/roles`, `/moderation`, `/reports`, `/jobs`, `/settings`, `/audit`. Prefix tương ứng dưới `/admin`; CRUD dạng list/detail/edit, filter server-side, pagination, sort, bulk action có preview và confirm. Review diff, workflow badges có meaning, preview learner locale. Admin UI thiên về hiệu quả, không dùng bản đồ game làm navigation quản trị.

## 21. Design system và animation — chỉ dẫn để không ra giao diện AI đại trà

### DS-01 — Art direction
Phong cách illustrated adventure phương Đông ấm áp, đường nét mềm, texture giấy/tre/mực, kiến trúc cổ trấn cách điệu, hình nhân vật có silhouette riêng. MaruMori chỉ là cảm hứng về chất lượng và kiến trúc bản đồ. Thiết kế mascot riêng (ví dụ cáo nhỏ mang túi sách và chim sẻ) và 3 tư thế chính idle/happy/encourage, không sao chép nhân vật của game khác. Mỗi vùng có palette và scenery riêng, UI system nhất quán. Tạo asset sheet và style guide trước khi vẽ hàng loạt. Icon stroke/filled cùng bộ; hình chữ Hán hiển thị font hỗ trợ Mandarin, không đưa glyph sai vào ảnh minh họa.

### DS-02 — Tokens đề xuất (điểm khởi đầu, kiểm contrast)
| Token | Value | Vai trò |
|---|---|---|
| Paper | #F8F4E8 | Nền ấm |
| Ink | #263C36 | Text chính |
| Bamboo | #3E6653 | Primary |
| Tea | #9D6549 | Accent đất |
| Gold | #E0B65D | Reward trang trí, không dùng chữ nhỏ trên trắng |
| Water | #B8DAD9 | Map scenery |
| Error | #A33D36 | Sai, kèm label |
| Success | #356648 | Đúng, kèm label |
| Radius | 6/10/16 px | Button/panel theo hierarchy |
| Space | 4/8/12/16/24/32/48 px | Grid spacing |

Font Latin/Vietnamese phải đủ dấu; font CJK riêng (ví dụ Noto Sans/Serif SC hoặc font được cấp phép phù hợp), subset/lazy load nếu cần; phân biệt glyph theo locale `lang` để tránh font fallback tiếng Nhật cho chữ Trung. Text body 16–18px, chữ học 48–96px theo task, Pinyin đủ contrast, không bôi đậm mọi thứ. Typography hierarchy: heading, body, annotation; không làm mọi panel cùng độ nổi. Layout desktop 1200–1440px tùy trang, mobile 360px trở lên; test 320px và zoom 200%.

### DS-03 — Motion system
- Microinteraction button press/hover 100–180ms, feedback 150–250ms, panel transition 200–320ms, map unlock 400–650ms, idle ambient loop 4–12s. Đây là default đề xuất, tune theo test. Không animate width/height/top liên tục khi có thể dùng transform/opacity; không chạy toàn bộ layer khi tab hidden.
- Motion cho React transitions; GSAP nếu cần timeline map/story; SVG cho map nhỏ, PixiJS nếu cần nhiều sprites và profiling chứng minh bottleneck. Không dùng cả 3 engine ngay MVP. Animation CSS đơn giản ưu tiên CSS; stroke dùng renderer riêng. Rive/Lottie chỉ dùng asset được cấp phép, lazy load.
- Reduced motion: tắt parallax, camera shake, looping ambient, confetti; giữ feedback text, chuyển trạng thái nhanh. Không autoplay âm thanh. Không nhấp nháy gây khó chịu. Không animation khiến người dùng không thể skip hoặc thao tác. Asset responsive WebP/AVIF/SVG, có poster/loading fallback; không dùng GIF nặng cho ambient.
- Nghiệm thu: kiểm trên thiết bị thấp và mobile touch; mục tiêu 60 FPS khi khả thi, fallback 30 FPS hoặc static nếu quá tải; đo frame time trên cấu hình mục tiêu thay vì hứa mọi máy 60 FPS. LCP mục tiêu ≤2.5s, INP ≤200ms, CLS ≤0.1 ở p75 khi đủ dữ liệu, map lazy load và không block lesson start. Đây là SLO đề xuất không phải kết quả đo.

### DS-04 — Component registry frontend
`AppShell`, `TopStatusBar`, `WorldMap`, `RegionScene`, `MapNode`, `NpcDialog`, `DailyPlan`, `QuestList`, `KnowledgeCard`, `HanziGlyph`, `StrokePlayer`, `WritingCanvas`, `PinyinKeyboard`, `TonePicker`, `AudioPlayer`, `ExerciseRenderer`, `SingleChoice`, `MultiChoice`, `MatchPairs`, `TokenOrder`, `FillBlank`, `ReadingPassage`, `FeedbackPanel`, `LessonPlayer`, `ExamPlayer`, `SaveIndicator`, `MasteryPanel`, `SrsCard`, `RewardSummary`, `AccessibilitySettings`. Tách data fetching, interaction state và presentation. Storybook (hoặc showcase route) có normal/loading/empty/error/disabled/reduced-motion examples. Không duplicate grading rule trong UI và server ngoài feedback tức thời có nhãn provisional.

## 22. Mô hình domain dữ liệu (logical schema)

Quy ước: ID UUID hoặc bigint nhất quán theo module; timestamp UTC (`datetimeoffset` hoặc UTC datetime2 với convention rõ), rowversion cho ghi cạnh tranh; foreign key, unique constraint, index query chính, soft retire cho content. JSON cho cấu hình đa dạng đã validate theo schema, không dùng JSON thay mọi relationship quan trọng. TenantId chỉ thêm khi thực sự hỗ trợ multi-tenant. Tránh đặt tên bảng `User`/`Order` không escape nếu reserved. Tách internal ID và external public slug. Tiền thật integer minor units + currency; coin/XP integer; điểm thi decimal/basis points. Bảng dưới là thiết kế logic, agent phải tạo ERD và migration thực tế.

| Aggregate / bảng | Fields chính | Constraint/index quan trọng |
|---|---|---|
| AppUser, UserProfile | userId, emailNormalized, authSubject, status, nickname, avatar, createdAt | unique email/auth subject theo login strategy |
| UserPreference, ConsentRecord | userId, locale, script, timezone, goal, privacy, consentType/version | unique prefs user; consent append-only |
| Role, Permission, UserRole, RolePermission | roleId, key, scopeType/id | unique mapping; scoped permission |
| StandardVersion, LevelDefinition | standard, version, effectiveDate, sourceUrl, levelCode | unique standard/version; level within version |
| Character, CharacterVariant | glyph, unicodeCodepoint/sequence, script, canonical relation | unique variant glyph+script model; không merge sense sai |
| CharacterReading, Radical, CharacterComponent | readingId, characterId, pinyin, context, radicalId, componentRole | FK; index pinyin normalized, component |
| StrokeAsset | glyphVariantId, datasetVersion, assetId, strokeCount, checksum | unique glyph+datasetVersion |
| Lexeme, LexemeForm, LexemeReading, LexemeSense | lexemeId, script/form, reading, pos, senseId | form lookup index; multiple senses allowed |
| SenseTranslation, CharacterGloss, GrammarTranslation | parentId, locale, text, register | unique parent+locale+variant key |
| LexemeCharacter, KnowledgeStandardMapping | lexemeId/characterId, position, knowledgeId, levelId | ordered relation, unique mapping |
| GrammarPoint, GrammarPrerequisite | grammarId, key, formula, prerequisiteId | DAG validation |
| Sentence, SentenceTranslation, SentenceToken | sentenceId, zh, pinyin, locale/text, spans, lexemeId | unique version/locale; span validation |
| Passage, PassageSegment, DialogueGraph, DialogueNode, DialogueEdge | text/media, node type, nextId, rubric | graph validation, version pin |
| KnowledgeItem, KnowledgeVersion | kind, entityRef, version, state, source, hash | unique logical ID/version; type-safe FK implementation |
| MediaAsset, AssetUsage | storageKey, MIME, checksum, license, attribution, state, owner | unique storage key; private/public scope |
| Course, CurriculumVersion, Region, Chapter | courseId, standardVersionId, version, order, map metadata | unique order per parent, current version pointer |
| Lesson, LessonVersion, LessonStep, LessonPrerequisite | logical id, version, type, step order, required, dependencies | immutable publish, unique step order |
| LessonKnowledgeLink | lessonVersionId, knowledgeId/version, role, weight | unique link tuple |
| Exercise, ExerciseVersion, ExerciseKnowledgeTarget | type/schema, publicConfig, privateRubric, difficulty, maxPoints, skill | private fields not serialized; published immutable |
| Enrollment, UserLessonProgress | userId, course/version, lesson logical/version, status, bestScore | unique user/course; user/node progress |
| LearningAttempt, ExerciseInstance | attemptId, mode, lesson/form version, seed, userId, deadline, status | index user/status; unique item order; version pin |
| AttemptAnswer, GradingResult | attemptId, instanceId, revision, payload, first/finalScore, gradedAt, rubricVersion | unique attempt/item/revision, authoritative current pointer |
| MasteryEvidence, KnowledgeMastery | user, knowledge, skill, direction, script, sourceEventId, score | unique evidence key; unique mastery dimensions |
| SrsCard, ReviewEvent | dimensions, dueAt, step, algorithmVersion, rating, previous/new due | unique user/dimensions; index user/status/dueAt; event key unique |
| NotebookFolder, NotebookItem, MistakeRecord | owner, knowledge, direction, errorCode, resolution | ownership; unique bookmark tuple |
| LearningDay, StreakState | userId, localDate, timezone, qualification | unique user/localDate; timezone history |
| QuestDefinitionVersion, QuestInstance, QuestEvent | rule, period, progress, claim state | unique user/quest/period; unique quest/event |
| AchievementDefinitionVersion, UserAchievement | criteria, user, awardedAt | unique user/achievement/version or policy |
| RewardLedger, WalletBalance | user, currency, amount, reason, reference, key | unique idempotency key; nonnegative coin balance |
| CosmeticSku, InventoryItem, Purchase | sku, user, owned, price snapshot, equip, transaction | unique user/sku for one-time |
| ExamBlueprintVersion, ExamForm, ExamFormItem | level, sections/policies, exerciseVersion refs | item count/weight validation, immutable version |
| ExamSession, ExamRegistration | schedule, form, user, status, entitlement, attemptLimit | index session/status, unique registration as policy |
| Tournament, Division, Round, Advancement | event, registration windows, rules, rank selection | hierarchy and uniqueness |
| LeaderboardSnapshot, LeaderboardEntry | season/session, version, rank, score, elapsed | index snapshot/rank, unique snapshot/user |
| GradeAssignment, Appeal, ExamIncident | attempt/item, reviewer, reason, outcome | assigned scope, audit |
| PvpMatch, PvpParticipant, MatchAnswer, RatingLedger (P2) | match, deadlines, seed, state, rating delta | unique match/user/item, finalize key |
| Class, ClassMembership, Assignment, AssignmentSubmission (P2) | class scope, teacher, learner, due/version | unique membership, scope index |
| Notification, NotificationPreference, DeliveryAttempt | user/type/channel, dedupKey, due, state | unique dedup key; index due/state |
| ImportJob, ImportRow, ContentReview, ContentIssue | status, owner, row, errors, revision | index job/status, content/version |
| AuditLog, OutboxEvent, InboxEvent, IdempotencyRecord | actor, operation, resource, eventId, payload, status | append-only audit; unique event consumer/key; outbox due index |
| ProviderUsage, FeatureFlag, SystemConfig | provider/model, tokens, latency, cost, config version | access scope; no secrets in config export |

### DATA-01 — Quan hệ và versioning
- Knowledge logical ID ổn định; evidence và card tham chiếu logical ID + skill, lưu knowledgeVersion dùng lúc học. Nếu thay nghĩa cốt lõi, tạo sense ID mới hoặc explicit mapping, không tự coi là cùng kiến thức. Attempt pin published exercise/lesson/form version. Asset xóa khi không còn active ref và qua retention/rights policy; nếu asset bị thu hồi trong đề cũ, giữ metadata/hash và incident, không vi phạm quyền lưu bản cũ.
- `LearningAttempt` chung cho lesson/review/exam nếu dùng discriminator, policy riêng; đừng tạo 3 bảng answer thiếu nhất quán. Có thể tách aggregate ExamAttempt nếu cần isolation, nhưng reuse grader contract và idempotency. `UserLessonProgress` chỉ là projection từ kết quả; transactional source là attempt và evidence.
- Chỉ số `RewardLedger` + `WalletBalance` transactional. `MasteryEvidence` append-only, `KnowledgeMastery` rebuildable. `LeaderboardSnapshot` immutable và correction version. Audit không chứa raw answer nhạy cảm nếu không cần.

## 23. API contract và sự kiện nghiệp vụ

### API-01 — Quy ước
REST `/api/v1`, JSON camelCase, OpenAPI, request correlationId, pagination `page/pageSize` max 100 hoặc cursor cho list lớn; error RFC Problem Details với `code`, `traceId`, `fieldErrors`, không lộ stack trace. HTTP 401 chưa auth, 403 không quyền, 404 resource không tồn tại/ẩn theo policy, 409 conflict/state/version, 422 validation nghiệp vụ, 429 quota, 503 provider unavailable. Mutations quan trọng dùng `Idempotency-Key` hoặc clientRequestId, scope user+endpoint+payload hash, same key different payload =409. Không dùng GET để cấp reward hoặc đổi state. ETag/rowVersion cho admin edit và answer update. Auth cookie HttpOnly/Secure/SameSite và CSRF nếu cookie; nếu bearer token thì bảo vệ token, CORS allowlist. Không lưu access token dài hạn vào localStorage.

| Method / route | Mục đích | Yêu cầu đặc biệt |
|---|---|---|
| POST `/auth/register`, `/login`, `/logout`, `/refresh`, `/recover` | Tài khoản | Rate limit, generic recovery response |
| GET/PATCH `/me`, `/me/preferences` | Hồ sơ/cài đặt | Owner, validate locale/timezone |
| POST `/onboarding/placement/start` | Placement attempt | Idempotent, version pin |
| GET `/learning/home` | Home projection | User-scoped cache, due counts |
| GET `/courses`, `/courses/{id}/world` | Lộ trình, map | Published, user unlock state |
| GET `/lessons/{id}` | Lesson overview | Không lộ rubric |
| POST `/lessons/{id}/attempts` | Start/resume lesson | Verify unlock, return active attempt policy |
| GET `/attempts/{id}` | Resume snapshot | Ownership, remaining steps |
| PUT `/attempts/{id}/answers/{instanceId}` | Submit/update answer | Validate state/version/deadline/key |
| POST `/attempts/{id}/hints/{instanceId}` | Request hint | Practice only, record hint |
| POST `/attempts/{id}/submit` | Finalize | Atomic compare-and-set, idempotent |
| GET `/attempts/{id}/result` | Result | Release filter, pending status |
| GET `/review/queue` | Due/new | Skill/direction filter |
| POST `/review/sessions` | Start review | Select card snapshot |
| POST `/review/cards/{id}/events` | Review result/rating | Server grade/evidence, cardVersion |
| GET `/knowledge/search`, `/characters/{id}`, `/lexemes/{id}`, `/grammar/{id}` | Tra cứu | Public fields, scope, pagination |
| GET `/characters/{id}/strokes` | Stroke manifest | License metadata, version, no fake |
| POST `/handwriting/attempts` | Writing practice | Payload limits, server verification policy |
| POST `/speech/requests` | Record/evaluate | Consent, quota, async job, signed upload |
| GET `/speech/requests/{id}` | Speech result | Owner, confidence, expiry |
| GET/POST/DELETE `/notebook/items` | Sổ tay | Owner, dedup |
| GET `/mistakes`, POST `/mistakes/practice` | Sổ lỗi, drill | Exam release respected |
| GET `/me/mastery`, `/me/statistics` | Progress | Coverage, scoped aggregates |
| GET `/quests`, POST `/quests/{id}/claim` | Quest | Atomic, idempotent |
| GET `/me/wallet`, `/me/inventory`, `/shop/items` | Game economy | No hidden prices |
| POST `/shop/items/{id}/purchase`, `/me/inventory/{id}/equip` | Mua/equip cosmetic | Atomic balance+grant, entitlement |
| GET `/exams`, `/exams/{id}` | Exam hub | Public policy summary |
| POST `/exams/{id}/registrations`, `/exams/{id}/attempts` | Register/start | Eligibility, attempts, deadline |
| GET `/exam-attempts/{id}`, PUT `/exam-attempts/{id}/answers/{itemId}` | Exam snapshot/save | No feedback leakage, server clock |
| POST `/exam-attempts/{id}/submit`, GET `/exam-attempts/{id}/result` | Submit/result | Atomic, release rule |
| POST `/exam-attempts/{id}/appeals` | Appeal | Window, ownership, no duplicate open |
| GET `/tournaments`, POST `/tournaments/{id}/registrations` | Giải | Division and capacity rules |
| GET `/leaderboards/{id}` | Ranking | Opt-in privacy, snapshot version |
| GET/PATCH `/notifications`, `/notification-preferences` | Inbox/settings | Owner, dedup |
| POST `/me/export-requests`, `/me/deletion-requests` | Quyền dữ liệu | Re-auth, retention workflow |
| POST `/tutor/requests` | AI feedback | Practice mode, quota, retrieval |
| `/admin/content/*` GET/POST/PATCH | Draft CRUD | RBAC, version, audit |
| POST `/admin/content/{id}/submit-review`, `/approve`, `/publish`, `/retire` | Workflow | State machine + role separation |
| POST `/admin/imports`, GET `/admin/imports/{id}`, POST `/admin/imports/{id}/commit` | Import | Validate before commit |
| `/admin/exams/*`, `/admin/tournaments/*` | Blueprint, sessions, release | Explicit actions + audit |
| POST `/admin/grading/{id}/submit`, `/admin/appeals/{id}/resolve` | Chấm/phúc khảo | Assigned scope, rubric version |

### API-02 — Ví dụ lifecycle thực tế
Start lesson `POST /lessons/les-intro/attempts` trả `attemptId, lessonVersionId, status, serverTime, nextStep, resumeToken` (token nếu cần, không thay auth). `nextStep` exercise public không có correctAnswer. Save trả `answerRevision, acceptedAt, nextStep` và feedback chỉ practice. Submit trả `status:Graded` hoặc `PendingGrading`, `resultUrl`, `rewardStatus` (pending nếu projection async). Result trả `firstAttemptScore, pass, skillBreakdown, coverage, mistakesAllowed, rewardEntries` theo quyền. Tránh client gọi thêm endpoint cộng XP. Exam save trả `acceptedAt, answerRevision, saveStatus`, tuyệt đối không `isCorrect` hoặc độ dài feedback khác biệt làm side channel.

### EVT-01 — Domain events (sự kiện nghiệp vụ)
| Event | Producer → consumers |
|---|---|
| UserRegistered | Identity → onboarding/analytics |
| LessonAttemptStarted | Learning → analytics |
| ExerciseGraded | Grading → mastery/mistake (khi eligible), analytics |
| LessonCompleted | Learning → progress/reward/quest/streak |
| ReviewCompleted | Review → SRS/mastery/reward/quest/streak |
| WritingVerified | Writing → mastery/reward theo policy |
| ExamSubmitted | Exam → grading queue |
| ExamGraded | Grading → result projection (private) |
| ExamResultReleased | Exam → ranking/mistake/notification |
| QuestCompleted | Quest → auto claim nếu policy |
| RewardGranted | Economy → UI projection/analytics |
| ContentPublished | CMS → search/cache/index |
| UserPrivacyChanged | Identity → public projection cleanup/notification |

Envelope: `eventId, eventType, schemaVersion, aggregateId, aggregateVersion, occurredAtUtc, correlationId, causationId, payload`. Domain commit + outbox insert cùng transaction; worker at-least-once delivery (có thể giao lặp), consumer inbox unique `(consumer,eventId)`, retry, poison event → DLQ (hàng đợi lỗi). Không hứa exactly-once xuyên hệ thống. Ordering theo aggregate version nếu cần; event stale không ghi đè projection mới. Không đẩy private answer vào event analytics. Reconciliation job đối chiếu ledger/progress/snapshot.

## 24. Concurrency, bảo mật, chống gian lận và riêng tư

### SEC-01 — Baseline
HTTPS, HSTS, CSRF/XSS protection, CSP phù hợp animation/audio, parameterized SQL, encode/sanitize rich text, file MIME magic bytes + malware scan + size limits, signed short-lived URLs private assets, least privilege DB/object storage, secrets từ environment/secret store, dependency scanning, rate limit login/search/answer/AI, lockout có chống DoS. Không log JWT, password, mic blob, full PII. Backup encrypted, restore drill, security audit. Kiểm tra IDOR (truy cập đối tượng trái quyền) cho mọi `attemptId`, `cardId`, `classId`, `mediaId`. Không dựa mã hóa JS/obfuscation để bảo vệ đáp án; server không gửi đáp án đến client trước thời điểm cho phép.

### SEC-02 — Transaction và tính idempotent
- Start attempt: transaction khóa/optimistic control registration hoặc counter, đảm bảo không vượt attempt limit khi 2 tab. Unique active attempt index/filter hoặc application invariant có khóa phù hợp. Resume không tăng lượt. Deadline cố định khi start; close rule đã snapshot.
- Submit: atomic update `WHERE status = InProgress AND rowVersion = expected` hoặc equivalent transaction; nếu đã submitted trả cùng result, không tạo reward lần 2. Answer và submit cùng khóa attempt / isolation strategy; không accept answer sau submit/deadline kể cả request đến gần nhau. Auto-submit và manual submit race có một winner.
- Award key `userId:rewardRuleVersion:sourceType:sourceId:rewardKind`; unique constraint và transaction, không chỉ kiểm tra tồn tại ở code. Wallet debit conditional `balance >= price`, cùng transaction insert ledger + inventory. Reversal key riêng. SRS concurrency kiểm cardVersion; evidence unique theo source answer + dimension.
- Job crash giữa commit và publish: outbox retry; consumer crash sau xử lý: inbox dedup. Nếu consumer làm external side effect (email, provider) có idempotency bên provider nếu hỗ trợ; nếu không ghi uncertain delivery và reconcile, tránh hứa không bao giờ gửi lặp.

### SEC-03 — Thi đấu công bằng
Server grade, deadline, randomization, no answer leakage, rate limit, attempt token ownership, log anomalous timing, repeated perfect response, duplicate session, suspicious request rates; signals chỉ để review, không tự động kết tội. Practice không cần proctoring nặng. Contest mức cao có policy device/session/reconnect công bố, không thu camera hoặc screen capture mặc định, không fingerprint quá mức. Không tuyên bố chống được người dùng chụp màn hình hay sử dụng nguồn ngoài. Không cho client-only score vào rank nếu chưa có verifier. Admin invalidation có lý do, evidence, review, appeal. Không cấp thông tin anti-cheat chi tiết nhạy cảm công khai.

### PRIV-01 — Dữ liệu cá nhân
Data minimization: email, nickname, học tập, timezone; tuổi chỉ thu khi cần chính sách trẻ em, không thu địa chỉ. Voice/raw handwriting optional, retention mặc định đề xuất raw audio 7 ngày hoặc ngắn hơn nếu có thể, raw stroke 30 ngày nếu debug/consent, summary giữ cho tiến độ; xóa khi không cần. Không dùng dữ liệu để huấn luyện provider mặc định; kiểm hợp đồng, vùng lưu dữ liệu, luật áp dụng. Không bật mic nền. Export JSON/CSV dữ liệu thuộc người dùng, deletion request có re-auth và workflow; anonymize aggregate/rank nếu cần, giữ tối thiểu transaction/audit theo nghĩa vụ hợp pháp, thông báo retention. Profile private mặc định; leaderboard opt-in; người học nhỏ tuổi có policy riêng được rà soát trước launch. Không coi tài liệu này là tư vấn pháp lý hoặc bảo đảm tuân thủ mọi khu vực.

## 25. Offline, accessibility, localization, hiệu năng

### NFR-01 — Offline/PWA (P1)
Service worker cache app shell, public assets, gói practice versioned đã tải; giới hạn dung lượng, update manifest, clear khi logout; không cache private exam rubric hoặc profile nhạy cảm trong shared browser. Local queue practice events có UUID, payload, contentVersion, local timestamp chỉ tham khảo; sync idempotent, server quyết thời gian/evidence và xử lý stale version, không overwrite progress mới. Offline SRS ghi pending, reconcile khi online, không cấp streak/rank theo thời gian client chưa xác minh. Hiển thị pending state, conflict policy. Exam/PvP online-only. Guest local data có thông báo mất dữ liệu khi clear storage.

### NFR-02 — Accessibility
Mục tiêu WCAG 2.2 AA (tiêu chuẩn tiếp cận, cần kiểm tra thực tế). Semantic headings, focus visible, keyboard navigation, aria labels, dialog focus trap/restore, accessible name cho audio, transcript khi không trái mục tiêu kiểm tra, reduced motion, không chỉ màu báo đúng sai, target touch đủ lớn. Matching có alternative select pair, drag-drop có button move, map có list, Pinyin input hỗ trợ IME composition, writing alternative recognition nhưng evidence tách. Accommodations cho thi theo policy. Test screen reader và keyboard thực tế. Không tự tuyên bố đạt WCAG nếu chưa audit.

### NFR-03 — Localization
Resource keys (không concatenate câu), ICU plural/date/time formatting, vi/en/zh support, timezone user, server content locale independent. Fallback UI locale vi→en nếu bản dịch thiếu (ghi telemetry), learning content thiếu translation phải block publish cho course đó. Pinyin và Chinese strings không auto translate qua UI engine. Admin preview vi/en và script. Test font fallback, dài ngắn label và CJK line wrapping.

### NFR-04 — SLO vận hành đề xuất
- API read p95 ≤300ms, mutation thường p95 ≤500ms ở tải mục tiêu (không tính speech/AI/upload), answer autosave p95 ≤500ms; đo trong môi trường staging tương đương. Tải ban đầu kiểm 100 concurrent users thường và 300 concurrent exam users mô phỏng; tăng theo dữ liệu thật, không claim capacity trước load test.
- Uptime core 99.9%/tháng mục tiêu khi production; RPO (mất dữ liệu chấp nhận) ≤15 phút, RTO (thời gian khôi phục) ≤4h cho paid production sau khi có backup phù hợp; MVP staging có SLO khác. Health/readiness checks, structured logging, trace correlation, metrics errors/latency/queue lag/DB CPU/connection pool; alert theo threshold và runbook.
- Pagination, AsNoTracking cho EF query read-only, projection DTO, tránh N+1; index due queue, attempt lookup, content publish, ranking. Redis chỉ cache/coordination phù hợp, không là nguồn điểm authoritative. CDN public media; preload audio cần thiết, lazy load map. Load test answer spike ngay trước deadline, submit burst và job lag. Không scale bằng tăng worker vô hạn.

## 26. Monetization, analytics và đo hiệu quả

### BIZ-01 — Mô hình miễn phí/trả phí (P2, chưa chốt giá)
Free: core lessons, luyện chữ cơ bản, review, từ điển, bài kiểm tra nội bộ cơ bản. Premium: gói hội thoại nâng cao, đề luyện bổ sung, báo cáo sâu, audio/offline pack, quota AI cao hơn (chi phí thực), cosmetic tùy chọn. Không bán pass exam, mastery, leaderboard score, không khóa review đến hạn, không quảng cáo gây gián đoạn lúc học/thi. Không ép trả phí vì sai bài. Billing entitlement server-side; subscription state Trial/Active/PastDue/Cancelled/Expired; webhook verify signature, idempotent event, out-of-order handling, grace period công bố, cancel dễ tìm; refund theo policy. Không tích hợp thanh toán thật vào MVP nếu chưa có điều khoản/giá/nhà cung cấp. Coin ảo tách tiền thật. Không tuyên bố chứng chỉ HSK chính thức.

### ANA-01 — Đo kết quả, không chỉ engagement
North star đề xuất: số người học tuần có ≥1 phiên học hợp lệ và evidence ghi nhớ độc lập trên ≥2 ngày (Weekly Meaningful Learners). Đo funnel landing→demo→signup→lesson pass đầu→review đầu→D7/D30; median time-to-first-value; review adherence, delayed recall accuracy (theo khoảng cách), skill coverage, progress theo cohort, exam completion và retake. Retention D7: cohort ngày activation, quay lại ngày thứ 7 theo định nghĩa nhất quán; báo rõ timezone và denominator. Không tối ưu time spent vô hạn.
- Game metrics: quest completion, cosmetic engagement, leaderboard opt-out, streak stress feedback. Content quality: error report rate, ambiguity, item correct rate, grading disputes, audio failure. Cost: AI tokens/cost/user, TTS minutes, storage/egress, cache hit. Security: duplicate claims prevented, incident counts, false positive reviews.
- Analytics event whitelist, pseudonymous user ID, consent, không gửi raw mic, full journal, full answer hoặc email cho analytics bên thứ ba. A/B test onboarding/motion/review plan chỉ với metric học tập và guardrails; không A/B dark patterns; không đổi scoring exam giữa cohort đang thi.

# PHẦN IV — KIẾN TRÚC KỸ THUẬT, KIỂM THỬ VÀ ROADMAP

## 27. Stack đề xuất và module boundaries

| Layer | Lựa chọn mặc định | Trade-off |
|---|---|---|
| Frontend | Next.js + React + TypeScript | SEO landing, routing, UI tương tác; cần tách server/client component phù hợp |
| UI | Tailwind/CSS modules + tokens, component primitives có accessibility | Linh hoạt, tránh bê nguyên dashboard kit; tốn công art direction |
| Motion | CSS + Motion; GSAP cho timeline thực sự phức tạp | Ít dependency lúc đầu; cần profiling |
| Writing | Hanzi Writer adapter, SVG/canvas riêng khi cần | Ra MVP nhanh; license data và server verifier tách riêng |
| Backend | ASP.NET Core .NET 10 (nếu project mới), EF Core | Phù hợp modular monolith; giữ version hiện có nếu repo đã ổn |
| DB | SQL Server hoặc PostgreSQL, chọn một; đề xuất SQL Server nếu đội quen | Transactions và relational constraints; tránh hỗ trợ 2 DB cùng lúc |
| Worker | HostedService hoặc worker process riêng + outbox; Quartz nếu lịch phức tạp | Có thể bắt đầu trong app; tách process khi tải/triển khai cần độc lập |
| Cache | In-memory trước; Redis khi multi-instance cần thiết | Giảm chi phí MVP; Redis không thay DB điểm |
| Media | S3-compatible private/public object storage, CDN khi cần | License/rights manifest, signed URLs, egress cost |
| Realtime | SignalR ở P2 PvP | Không cần cho lesson thường; scale-out sau load test |
| Search | DB full-text/normalized index MVP; dedicated search nếu nhu cầu | Đơn giản hơn vận hành engine riêng; cần test CJK/Pinyin |
| AI/speech | Provider interfaces, feature flags | Tốn chi phí và chất lượng không đồng đều; core không phụ thuộc |
| CI/CD | Docker, pipeline build/test/migrate, staging/prod tách | Không cần Kubernetes lúc chưa có tải |

### ARCH-01 — Modular monolith (ứng dụng đơn khối phân module)
Identity, Content/Curriculum, Learning/Grading, Mastery/Review, Game/Reward, Assessment/Tournament, Media, Notification, Analytics, Admin, Tutor (optional). Mỗi module có domain, application, infrastructure, endpoints; giao tiếp qua explicit contracts/events, không truy cập tùy tiện bảng nội bộ. Một DB giao dịch cho MVP, có schema hoặc prefix theo module. Worker có thể chạy riêng process dùng cùng DB/outbox khi cần. Không microservices, Kafka, Kubernetes mặc định; chỉ tách khi bottleneck/ownership/deploy isolation chứng minh. Sử dụng transactional outbox để không mất event khi commit DB thành công nhưng gửi message lỗi.

### ARCH-02 — Repo layout đề xuất
```text
hanzi-world/
  apps/web/                  # Next.js learner + admin route groups
    src/app/(public)/
    src/app/(learner)/
    src/app/(admin)/
    src/features/learning/
    src/features/hanzi/
    src/features/review/
    src/features/exam/
    src/components/ui/
    src/components/illustration/
    src/lib/api/
    src/i18n/
  backend/src/HanziWorld.Api/
  backend/src/HanziWorld.Modules.Identity/
  backend/src/HanziWorld.Modules.Content/
  backend/src/HanziWorld.Modules.Learning/
  backend/src/HanziWorld.Modules.Review/
  backend/src/HanziWorld.Modules.Game/
  backend/src/HanziWorld.Modules.Assessment/
  backend/src/HanziWorld.Worker/
  backend/tests/Unit/
  backend/tests/Integration/
  tests/e2e/
  packages/contracts/        # generated OpenAPI client/schema
  content/seed/              # original demo, license manifest
  assets/manifest.json
  infra/docker-compose.yml
  docs/
```
Không tạo toàn bộ project/module rỗng nếu chưa triển khai. Local dev docker compose DB + API + web, worker tùy pha; seed idempotent, demo login chỉ dev. `.env.example` có placeholder, `.gitignore` secrets, README chạy từng bước. Migration được review, rollback plan; không auto destructive migration production.

### ARCH-03 — Caching và background jobs
Content public cache theo content version+locale, invalidate on publish; user projection cache theo user/permission, TTL nhỏ, không cache private response chung. SRS due query DB authoritative. Jobs: auto-submit deadline, grading queue, outbox delivery, quest reset (period computed, không bắt buộc reset row lúc 0h), leaderboard finalize, notification send, audio transcode, import, data retention, reconciliation. Job lease/lock có expiry, retry backoff, observability. Không gọi external AI/TTS trong DB transaction. UI polling hoặc SSE/SignalR tùy nhu cầu pending grade, không cần websocket mọi màn hình.

## 28. Seed MVP và phạm vi nội dung thực tế

### SEED-01 — Demo tối thiểu đủ kiểm thử
Tạo course `Mandarin Foundations Demo` (không gắn chuẩn HSK chính thức khi chưa mapping), 1 region Làng Khởi Nguyên, 3 chapter (Chào hỏi, Số và thời gian, Gia đình), mỗi chapter 3 lesson + 1 checkpoint, 1 boss toàn vùng; tối thiểu 30 character records, 50 lexeme/senses, 15 grammar/usage notes, 40 câu ví dụ vi/en, 3 dialogue scenes, 120 exercise instances/templates đã validate, 1 daily/weekly quest set, 6 achievements, 5 cosmetic items, 1 practice exam. Các số là mục tiêu seed đề xuất, không phải nội dung đã soạn đầy đủ. Không fake audio: có audio original/licensed đã kiểm tra hoặc hiển thị TTS provider/unavailable. Stroke data lấy từ nguồn có license và glyph coverage; không tự vẽ nét đoán.

### SEED-02 — Bài mẫu để kiểm thử luồng (dữ liệu tự viết)
| ID | Chinese | Pinyin | Vietnamese | English |
|---|---|---|---|---|
| s01 | 你好！ | Nǐ hǎo! | Xin chào! | Hello! |
| s02 | 我叫小明。 | Wǒ jiào Xiǎomíng. | Tôi tên là Tiểu Minh. | My name is Xiaoming. |
| s03 | 我是学生。 | Wǒ shì xuésheng. | Tôi là học sinh/sinh viên. | I am a student. |
| s04 | 你叫什么名字？ | Nǐ jiào shénme míngzi? | Bạn tên gì? | What is your name? |
| s05 | 我想喝茶。 | Wǒ xiǎng hē chá. | Tôi muốn uống trà. | I would like to drink tea. |
| s06 | 这是什么？ | Zhè shì shénme? | Đây là gì? | What is this? |
| s07 | 我有一本书。 | Wǒ yǒu yì běn shū. | Tôi có một quyển sách. | I have a book. |
| s08 | 我每天学习中文。 | Wǒ měitiān xuéxí Zhōngwén. | Tôi học tiếng Trung mỗi ngày. | I study Chinese every day. |
| s09 | 你喜欢什么？ | Nǐ xǐhuan shénme? | Bạn thích gì? | What do you like? |
| s10 | 谢谢！ | Xièxie! | Cảm ơn! | Thank you! |

Pinyin mẫu theo cách đọc phổ biến, editor cần kiểm tra neutral tone, segmentation và pronunciation policy trước publish. Dữ liệu cho demo phải mang nhãn original-demo, không claim đã qua giáo viên bản ngữ. Ví dụ test câu `我___学生。` accepted 是, rubric target grammar copula. `一___书` accepted 本, không dùng lựa chọn sai nhưng ngữ cảnh mơ hồ. Cặp `日/目` test recognition. Dùng câu s07 để dạy lượng từ, tách từ vựng 一 (yī) và biến điệu trong câu yì běn.

## 29. Acceptance criteria — tiêu chí nghiệm thu có thể kiểm thử

Mỗi ticket phải link ID nghiệp vụ và ít nhất một test. Dưới đây là suite tối thiểu; bổ sung edge case khi triển khai. Không bỏ test authorization và race conditions.

| ID | Given / When / Then |
|---|---|
| AC01 | Guest chưa đăng nhập → hoàn thành demo → thấy feedback, không truy cập contest hoặc user data |
| AC02 | Guest có attempt hợp lệ → đăng ký/merge 2 lần cùng ID → chỉ có 1 attempt và 1 reward |
| AC03 | User đổi UI vi→en → reload → cùng progress/course, prompt direction không đổi ngầm |
| AC04 | User chọn phồn thể → mở chữ có variant → đúng glyph/stroke data; không tự tăng mastery viết phồn thể |
| AC05 | Character đa âm → chọn reading theo sentence context → chấm đúng sense, không chấp nhận mọi reading |
| AC06 | Draft thiếu bản dịch vi/en hoặc audio bắt buộc → publish → bị chặn với field error |
| AC07 | Author không reviewer/publisher → gọi publish trực tiếp → 403 và không thay state |
| AC08 | Published version v1 đang có attempt → publish v2 → attempt cũ tiếp tục v1, lượt mới v2 |
| AC09 | Prerequisite chưa pass → gọi start node khóa → bị từ chối với reason; map UI nhất quán |
| AC10 | Lesson đủ 80% và mandatory done → submit → pass, node sau mở, ledger 1 reward |
| AC11 | Lesson 79% → submit → không mở node; cho replay; progress đã pass trước không bị hạ |
| AC12 | Hint trước answer → submit → assisted flag, không tạo independent evidence ngoài policy |
| AC13 | Refresh giữa lesson → resume đúng step, option order, saved answer |
| AC14 | 2 request submit đồng thời → chỉ một finalize, cùng result, không double XP |
| AC15 | MCQ public payload → inspect response → không có correctOptionIds/private rubric |
| AC16 | Pinyin xue2 xi2 và xuéxí → grading configured → cùng normalized reading; xue1 sai thanh |
| AC17 | Input tiếng Việt thiếu dấu trong bài yêu cầu dấu → không auto accept; search không dấu vẫn tìm được |
| AC18 | IME đang composition → Enter → không submit khi chưa commit text |
| AC19 | Chọn glyph có stroke data → xem animation → nét đúng thứ tự; mouse/touch/pen hoạt động |
| AC20 | Chữ không có stroke data → mở writing → unavailable, không tính điểm viết |
| AC21 | Trace có hint → evidence writing_guided; independent writing chưa hoàn thành thì không tăng skill đó |
| AC22 | Writing payload vượt max points → reject an toàn; không lưu blob vô hạn |
| AC23 | Audio unavailable practice → fallback có nhãn; không cộng listening mastery |
| AC24 | Mic denied/provider missing → UI fallback; không giả speech score |
| AC25 | ASR confidence thấp → UnableToAssess, không đánh fail cứng |
| AC26 | SRS New + Good → due +1 ngày; cùng event retry → due không dời nữa |
| AC27 | Hai thiết bị review cùng card version → 1 update lịch; stale event audit, không double reward |
| AC28 | User sai 5 Again/14 ngày → leech tag và contrast drill recommendation |
| AC29 | Mastery chỉ có 1 câu đúng → không Mastered; dashboard hiển thị coverage |
| AC30 | Sai một knowledge skill → tạo mistake; 2 lần đúng độc lập ở 2 phiên → resolved |
| AC31 | Exam chưa mở hoặc hết lượt → start → reject, không tăng counter |
| AC32 | Exam open → 2 tab start đồng thời → không vượt attempt limit |
| AC33 | Answer trước deadline được server nhận → save revision; sau deadline → reject kể cả client timestamp cũ |
| AC34 | Mất mạng khi thi → timer tiếp tục, reconnect snapshot, không nhận câu chưa đến server |
| AC35 | Manual submit và auto-submit race → 1 authoritative submission |
| AC36 | Exam PendingGrading → result không có score/rank nếu policy cấm; grader chỉ xem bài assigned |
| AC37 | Exam graded chưa release → endpoint learner không lộ điểm/đáp án; release đúng quyền → hiển thị |
| AC38 | Contest ties theo policy → snapshot deterministic, đồng hạng/cutoff đúng |
| AC39 | Regrade sau appeal → audit, correction version, reward adjustment nếu cần, không overwrite history |
| AC40 | Quest event duplicate → progress tăng 1 lần; claim race → 1 ledger entry |
| AC41 | Wallet balance 10, 2 giao dịch 8 đồng thời → tối đa 1 thành công, không âm |
| AC42 | Mua lại cosmetic one-time đã sở hữu → không trừ coin |
| AC43 | User học qua nửa đêm timezone → LearningDay đúng local date; đổi timezone không farm streak |
| AC44 | User opt-out leaderboard → không lộ nickname/rank public, dữ liệu cá nhân vẫn giữ |
| AC45 | User A gọi attempt/card/media của B → 403/404 theo policy, không lộ nội dung |
| AC46 | Import row lỗi → dry-run báo row/field; retry failed rows không duplicate |
| AC47 | Worker crash sau commit outbox → event được xử lý lại, consumer không nhân đôi reward |
| AC48 | Content retirement → lượt mới không thấy; historical attempt vẫn giải thích theo policy/rights |
| AC49 | Reduced motion → không parallax/confetti, toàn bộ chức năng còn hoạt động |
| AC50 | Keyboard-only → làm MCQ/matching/order, map list, submit và resume được |
| AC51 | 360px mobile và 200% zoom → không overflow chặn nút học/thi |
| AC52 | Notification opt-out/quiet hours → job không gửi sai thời điểm; dedup |
| AC53 | AI tutor đang exam → không cung cấp đáp án; provider down → core lesson hoạt động |
| AC54 | Offline cached practice sync duplicate → không duplicate attempt/evidence; exam offline bị chặn |
| AC55 | User deletion request re-auth → workflow xóa/anonymize theo retention, audit phù hợp |
| AC56 | Exam 300 concurrent submit mô phỏng → không mất answer đã xác nhận, deadline enforced, báo p95 thực đo |
| AC57 | PVP disconnect/ready timeout → match đúng state; finalize/rating không lặp |
| AC58 | Teacher lớp A truy cập lớp B (P2) → deny; không xem journal riêng |
| AC59 | Subscription webhook duplicate/out-of-order (P2) → entitlement đúng, không cấp twice |
| AC60 | Admin hoặc support sửa điểm/role/reward → cần reason, permission, audit và phê duyệt theo policy |

## 30. Roadmap triển khai — ưu tiên theo dependency

Không bắt AI làm cả 60 yêu cầu trong một prompt rồi đánh dấu done. Mỗi phase có gate, không sang phase nếu core chưa đạt. P0 = MVP, P1 = mở rộng, P2 = nâng cao. Ước lượng phụ thuộc đội ngũ, chất lượng nội dung và tài nguyên minh họa; tài liệu không cam kết lịch.

| Milestone | Phạm vi | Gate nghiệm thu |
|---|---|---|
| M0 Foundation (P0) | Repo, CI, DB, auth, RBAC, i18n, tokens, app shell, health, seed framework | Chạy local từ README, login, permission, migrations, tests |
| M1 Content (P0) | Character/lexeme/sense/grammar/sentence, media, curriculum, CMS draft/review/publish, import cơ bản | Seed đã validate, version pin, preview locale, no private rubric leakage |
| M2 Learning (P0) | Lesson player, 8–12 exercise renderers đầu, map region đơn giản, progress, feedback, 3 chapter | User từ signup học đến pass và mở node, resume, duplicate submit test |
| M3 Hanzi + Review (P0) | Hanzi lab, stroke demo/trace/no model, Pinyin, dictionary, SRS, mastery, mistake book | Chữ có data luyện được, missing data fallback, due scheduling, skill evidence đúng |
| M4 Engagement + Exam (P0) | Daily plan, quest, XP/coin ledger, achievements, checkpoint, boss, practice exam, notification in-app | Atomic reward, authoritative timer, release policy, accessible UI |
| M5 Beta hardening (P0) | Security, load test, mobile, content review, logs, privacy, backups, animation polish | AC core pass, QA học liệu, actual performance report; mở beta |
| M6 Story + HSK + tournaments (P1) | Dialogue, reading, nhiều exercise, mock HSK verified, contest async, leaderboard opt-in | Blueprint nguồn rõ, exam race/appeal tests, fairness |
| M7 Personalization (P1) | FSRS evaluation, speech practice, offline, mini-games ưu tiên, AI explanation optional | Provider failure fallback, measured learning/cost, no fake grades |
| M8 Advanced (P2) | PvP, teacher/classes, social moderation, tutor open role-play, premium | Separate threat model/privacy, concurrency and billing tests |

### MVP screen count và cắt giảm
Core MVP khoảng 15–20 màn hình logic learner và 8–12 màn admin có thể gộp route; không cần làm 40 route hoàn chỉnh trước beta. P0 bắt buộc: home, onboarding, world, lesson player/result, dictionary/hanzi, review, mistakes, profile/settings, checkpoint/exam basic, admin CMS. Trì hoãn full 3D world, shop đồ họa phức tạp, multiplayer, AI chat tự do, OCR giấy, subscription. Quest/achievement có thể dùng rule definitions đơn giản; cosmetics chỉ khi ledger ổn. Không ép animation cho admin.

### 30.1 Backlog mẫu theo epic (có thể import issue tracker)
| Epic | Stories triển khai đầu tiên | Depends |
|---|---|---|
| IDENTITY | Register/login/recovery, profile/preferences, role policies, guest merge | M0 |
| CONTENT | Character+reading+stroke, lexeme+sense+translation, curriculum, reviewer/publisher, seed | Identity/admin |
| LEARNING | Attempt lifecycle, renderer registry, objective grader, lesson progress/unlock, feedback | Content |
| HANZI | Stroke adapter, writing canvas, independent quiz, confusables, keyboard alternative | Content/Learning |
| REVIEW | Card dimensions, due scheduler, event log, session, mastery projection, error book | Learning |
| GAME | Reward ledger, streak, quest definitions, badge, map nodes, daily plan | Learning/Review |
| EXAM | Blueprint, generate form, attempt+deadline, autosave, grading, result/release | Content/Learning |
| OPERATIONS | Outbox worker, logs, audit, import, health, retention, QA | Cross-cutting |

### 30.2 Definition of Done
- Feature implemented end-to-end, not just UI; API validates authorization/state/input, migration and seed if needed, response schema documented, error/loading/empty/resume states handled.
- Unit tests grade/normalization/scheduling/rules; integration tests DB transaction, auth, race/idempotency; E2E happy path and critical failure cases; build/typecheck/lint pass; no test skipped silently.
- Accessibility/locale/mobile checked; no license unknown assets; no secret/client answer leak; telemetry and log redaction; feature flag for optional providers; README/decisions/progress updated. Known gaps explicit. Code review required before production.

## 31. Prompt giao việc cho AI coding agent (copy nguyên đoạn này)

```text
Bạn là technical lead kiêm fullstack engineer. Đọc toàn bộ HanziWorld_Product_Spec.md như nguồn yêu cầu nghiệp vụ chính. Mục tiêu xây dựng MVP Hanzi World, nền tảng học Mandarin Trung–Anh–Việt, có phong cách illustrated adventure nhưng tài nguyên riêng.

Bước 1: kiểm tra repository, stack, constraints. Nếu repo mới, dùng Next.js React TypeScript và ASP.NET Core .NET 10 + EF Core + một DB quan hệ theo đặc tả. Tạo tài liệu REQUIREMENTS, DOMAIN (ERD Mermaid), DECISIONS, SCREEN_MAP, API, TEST_PLAN, IMPLEMENTATION_PLAN, PROGRESS. Lập bảng mapping requirement ID → milestone → files → test → status. Ghi rõ mọi assumption. Không tạo UI giả toàn bộ sản phẩm.

Bước 2: đề xuất thứ tự M0–M5, triển khai M0 rồi từng vertical slice. Sau mỗi milestone, chạy build, unit/integration/e2e phù hợp, ghi command và kết quả thực, không đánh dấu pass nếu chưa chạy. Tạo seed demo original và tách dữ liệu chính thức cần biên tập. Không giả danh HSK chính thức. Chỉ dùng tài sản có license và manifest.

Bước 3: ưu tiên correctness: server-side grading, versioned content, ownership, atomic submit, idempotent reward, SRS evidence theo skill, outbox. Không expose private rubric. Không hardcode lesson data trong React. Không dùng client score cho contest. Provider chưa có thì unavailable, không bịa kết quả.

Bước 4: tạo design tokens, asset style guide, component showcase; UI ấm áp, minh họa nhất quán, animation có mục đích, reduced motion, mobile/keyboard. Không sao chép MaruMori. Dùng placeholder có nhãn trong dev, không coi là asset final.

Bước 5: sau mỗi slice cập nhật PROGRESS với completed/in progress/blocked, tests, remaining risks, next task. Không triển khai P1/P2 trước gate M5 nếu chưa được yêu cầu. Nếu quyết định nhỏ chưa có trong spec, chọn giải pháp tối giản và ghi vào DECISIONS. Nếu mâu thuẫn ảnh hưởng bảo mật/chấm điểm, ưu tiên server authoritative và báo rõ.

Bắt đầu với M0 và một demo vertical slice: đăng ký → học lesson 'Tự giới thiệu' → chấm MCQ/Pinyin → lưu progress → nhận XP một lần → xem review due. Dùng DB thật và tests. Sau đó bổ sung viết chữ và các renderer khác theo thứ tự M1–M4.
```

## 32. Nguồn tham khảo kỹ thuật đã kiểm tra và những phần chưa xác minh

- Chinese Test: https://www.chinesetest.cn/HSK?lang=en và https://www.chinesetest.cn/syllabus — thông tin chuẩn HSK và thông báo chuyển đổi, truy cập 10/12/2026. Kiểm tra lại blueprint chính thức tại thời điểm xây đề; tài liệu này không trích danh sách từ hoặc thời lượng thi chính thức.
- Hanzi Writer: https://hanziwriter.org/docs.html và https://github.com/chanind/hanzi-writer — animation nét và quiz; kiểm license thư viện và dataset riêng trước phân phối.
- Anki FAQ về scheduler: https://faqs.ankiweb.net/what-spaced-repetition-algorithm ; Open Spaced Repetition: https://github.com/open-spaced-repetition — FSRS là phương án mở rộng, không phải công thức MVP ở mục 10.
- MaruMori: https://marumori.io/ — cảm hứng bản đồ và phong cách trải nghiệm; không xác minh framework nội bộ, không yêu cầu bóc tách hoặc tái sử dụng asset độc quyền.

**Giới hạn tài liệu:** đây là đặc tả đề xuất, chưa có repo thực tế, chưa code, chưa đo hiệu năng, chưa hiệu chỉnh rubric viết/phát âm bằng người học, chưa có giáo viên bản ngữ duyệt toàn bộ seed, chưa xác nhận licensing từng asset, chưa có quy định pháp lý/chính sách thanh toán theo thị trường. Các con số, ngưỡng, tên, màu và phase là default có thể đổi. Cần human review học liệu, thử nghiệm người dùng, security/privacy review và load test trước production. AI agent không được giả định các việc đó đã hoàn thành.
