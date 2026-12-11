# Migrations PostgreSQL

Thêm file SQL có số thứ tự mới. Runner khóa migration theo transaction và kiểm checksum các bản đã áp dụng. Các bảng ứng dụng nằm trong schema `mam_han`.

Kiểm thử thay đổi trên branch Neon riêng trước môi trường dùng thật. Mỗi bản phát hành cần định rõ migration thuận và cách khôi phục tương ứng. Với 001–002, rollback ứng dụng bằng cách deploy phiên bản API trước đó và giữ nguyên dữ liệu trong schema.

005 bổ sung các bảng account security/consent/placement, `email_verified_at` và metadata session; không xóa hoặc sửa đáp án/XP hiện có. Rollback API bằng phiên bản trước và giữ bảng bổ sung, không drop dữ liệu khi rollback. Các user cũ chưa được xem là đã xác minh email hoặc đã consent; cần hoàn tất trong `/account` trước khi bật policy bắt buộc. Giữ `AUTH_ENCRYPTION_KEY` cùng backup cấu hình; không thay khóa tùy tiện khi đã có MFA seed mã hóa.
