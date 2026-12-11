# Quyết định kỹ thuật

| Quyết định | Lý do / giới hạn |
|---|---|
| Giữ React/Vite ở root, tách NestJS ở `backend/` | Theo kiến trúc repo hiện tại. Tái sử dụng tokens, Nunito, component và tranh Tiểu Hổ. Frontend build tĩnh, API triển khai độc lập dưới cùng origin |
| Tham khảo .NET base | Áp dụng module nghiệp vụ, `/api/v1`, health live/ready, validation, OpenAPI, guard và quyền dạng `Module.Action`. Lỗi theo Problem Details trong spec |
| PostgreSQL Neon và SQL rõ ràng | `pg.Pool`, query tham số và projection theo nhóm. Tách schema `mam_han` khỏi các schema khác. Migration đối chiếu checksum và dùng advisory lock cấp transaction |
| Auth do Nest quản lý | Kết nối được cung cấp là PostgreSQL. Tích hợp Neon Auth quản lý sẵn cần endpoint riêng. Base dùng cookie HttpOnly và session token lưu hash, không chia sẻ bảng auth với Neon Auth |
| Demo theo version | Seed `original-demo` có hai bài. Thay nội dung bằng version mới khi triển khai publish. Bài chỉ chấm đáp án đầu, trả giải thích sau khi lưu |
| Policy lát cắt | Câu bắt buộc có điểm bằng nhau, pass 80%, lần đầu 30 XP hoặc 40 XP khi đạt từ 95%, tạo thẻ đến hạn ngay. Replay chưa cấp XP bổ sung. Có thể ôn xem thẻ, scheduler sẽ đến ở M3 |
| Locale và hồ sơ học | Giao diện lớp học hỗ trợ Việt/Anh. Ngôn ngữ nghĩa, chữ giản/phồn và Pinyin áp dụng ở queue ôn. Bài demo đã ghim phiên bản giữ nguyên đề tiếng Việt. Trình độ onboarding là tự đánh giá, mục tiêu thời lượng hiển thị ở hành trình và có thể chỉnh lại |
| Học thử khách | Bài ba câu riêng với thời hạn 24 giờ trên cùng trình duyệt. Gộp phiên đã trả lời đủ vào lúc đăng ký hoặc đăng nhập, hoặc lưu thủ công khi đã đăng nhập. Kết quả đạt dùng chính sách XP first-pass của bài, sổ thưởng chỉ cấp một lần theo tài khoản và bài |
| Giới hạn vận hành hiện tại | Rate limit trong một tiến trình. Cần store chia sẻ khi chạy nhiều instance, MFA trước admin production và job dọn session hết hạn. Lần đăng nhập dọn session cũ của chính tài khoản |
| Account lifecycle | Liên kết 32 byte ngẫu nhiên, DB chỉ lưu SHA-256, hiệu lực 30 phút. Consume khóa user/challenge và reset thu hồi session trong cùng transaction. SMTP chưa được cung cấp nên không gửi hoặc báo gửi thành công giả |
| MFA | OTPAuth TOTP SHA-1/6 digits/30 giây, window ±1. Secret AES-256-GCM với khóa server 32 byte và IV ngẫu nhiên; khóa phải ổn định ngoài Git. TOTP chống replay; recovery code băm dùng một lần. Admin session 30 phút. Theo chỉ đạo mới `ADMIN_MFA_REQUIRED=false`, không ép thiết lập trước khi quản trị; MFA do tài khoản tự bật vẫn hoạt động khi đăng nhập |
| Placement | 12 câu / 4 nhóm từ bank demo 24 câu, bank snapshot trong DB; tăng/giảm độ khó riêng từng nhóm. Confidence hạn chế, thiếu nghe/nói/viết được công khai. Không cấp HSK, tự waive prerequisites hoặc thưởng XP |
| UI tài khoản | Tái sử dụng form/tokens/mascot. Các trang tác vụ bảo mật nhỏ ưu tiên form tập trung, không thêm tranh lớn lặp lại. Recovery codes chỉ nằm trong bộ nhớ màn hình cho đến khi đóng; refresh không khôi phục các mã plaintext |
