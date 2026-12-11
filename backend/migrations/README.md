# Migrations PostgreSQL

Thêm file SQL có số thứ tự mới. Runner khóa migration theo transaction và kiểm checksum các bản đã áp dụng. Các bảng ứng dụng nằm trong schema `mam_han`.

Kiểm thử thay đổi trên branch Neon riêng trước môi trường dùng thật. Mỗi bản phát hành cần định rõ migration thuận và cách khôi phục tương ứng. Với 001–002, rollback ứng dụng bằng cách deploy phiên bản API trước đó và giữ nguyên dữ liệu trong schema.

005 bổ sung các bảng account security/consent/placement, `email_verified_at` và metadata session; không xóa hoặc sửa đáp án/XP hiện có. Rollback API bằng phiên bản trước và giữ bảng bổ sung, không drop dữ liệu khi rollback. Các user cũ chưa được xem là đã xác minh email hoặc đã consent; cần hoàn tất trong `/account` trước khi bật policy bắt buộc. Giữ `AUTH_ENCRYPTION_KEY` cùng backup cấu hình; không thay khóa tùy tiện khi đã có MFA seed mã hóa.

010 thêm bảng `journeys`, cột `lessons.journey_id`, `lessons.kind` (`vocab`/`quiz`/`test`, mặc định `vocab`) và `lesson_versions.intro` (thẻ từ mới, mảng JSON, mặc định rỗng). Chỉ thêm cột có mặc định, API cũ vẫn chạy. Rollback: deploy API trước đó, giữ nguyên cột và bảng. Nội dung 100 bài HSK 1 nằm ở `seed/hsk1-v1.sql` (sinh bằng `node scripts/content/build-hsk1-seed.mjs`); seed này retire hai bài demo `tu-gioi-thieu`, `chao-hoi` và chuyển ghim bản đồ cũ sang bài mới. Học viên đang làm dở bài demo vẫn nộp được.

011 cho phép `exercises.type = 'match'` (ghép nối chữ Hán ↔ nghĩa/cách đọc, chấm cả câu). Chỉ nới CHECK, API cũ vẫn chạy với dữ liệu cũ. Rollback: deploy API trước đó (bài có câu `match` sẽ báo dạng câu chưa hỗ trợ). Nội dung: `seed/hsk1-v1.sql` thêm phiên bản 2 cho 70 bài học từ (thẻ từ rồi nhiều chặng: ghép nghĩa, ghép cách đọc, chọn nghĩa, chọn cách đọc, điền từ, gõ) và chuyển `current_version` sang 2; lượt làm bài cũ trên phiên bản 1 giữ nguyên.

012 thêm `users.avatar_id` (avatar hệ thống người dùng chọn, `NULL` = chữ cái đầu; CHECK dạng id). Chỉ thêm cột cho phép NULL, API cũ vẫn chạy. Rollback: deploy API trước đó, giữ nguyên cột.
