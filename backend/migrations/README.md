# Migrations PostgreSQL

Thêm file SQL có số thứ tự mới. Runner khóa migration theo transaction và kiểm checksum các bản đã áp dụng. Các bảng ứng dụng nằm trong schema `mam_han`.

Kiểm thử thay đổi trên branch Neon riêng trước môi trường dùng thật. Mỗi bản phát hành cần định rõ migration thuận và cách khôi phục tương ứng. Với 001–002, rollback ứng dụng bằng cách deploy phiên bản API trước đó và giữ nguyên dữ liệu trong schema.
