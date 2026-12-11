# Màn hình

| Route đã nối | Hành vi |
|---|---|
| `/`, `/showcase` | Landing, ôn thẻ từ mẫu và thư viện component. **Học thử 3 câu** mở bài khách, **Vào lớp** mở Hành trình và đưa khách qua đăng nhập. Cách học, Lộ trình và Góc luyện tập cuộn đến mục tương ứng trong trang |
| `/trial` | Ba câu nhận diện và Pinyin. Chấm từng câu, tải lại để tiếp tục, xem lời giải và lưu kết quả qua tài khoản |
| `/login`, `/register` | Đăng nhập và tạo tài khoản, lỗi API, lưu đường dẫn quay lại trong các route học |
| `/onboarding` | Chọn mục tiêu, trình độ tự đánh giá và thời lượng mỗi ngày. Mở sau đăng ký, có thể bỏ qua hoặc chỉnh sau |
| `/learn` | Bản đồ Làng Khởi Nguyên phủ toàn màn hình, ghép nền nước và cảnh vật rời. Đường đi nối hai trạm theo tiến độ. Chọn trạm và bấm **Bắt đầu** để làm bài trong bảng trên bản đồ. **Bảng tiến độ** mở danh sách bài, XP, thẻ ôn và mục tiêu học |
| `/lesson/attempt/:id` | Khi mở từ bản đồ, bài tập và kết quả hiện trên cùng cảnh. Đóng bảng để về bản đồ, lần mở lại tiếp tục phiên đã lưu. Truy cập đường dẫn riêng vẫn mở bài ở trang độc lập |
| `/settings` | Cài đặt ngôn ngữ lớp học, nghĩa và cách hiển thị thẻ ôn, Pinyin, múi giờ |
| `/lesson/attempt/:id` | Chọn đáp án, nhập Pinyin, lưu từng câu, tải lại để tiếp tục, nộp bài |
| `/lesson/attempt/:id/result` | Điểm, đạt/chưa đạt, XP vừa cấp, đường về hành trình và review |
| `/review` | Queue phân trang, hiển thị giản thể/phồn thể theo dữ liệu, mở thẻ để xem nghĩa và Pinyin theo cài đặt |
| `/account` | Email/xác minh, thiết lập hoặc tắt MFA bằng mật khẩu, lưu mã dự phòng một lần, consent và thu hồi session khác |
| `/placement` | Tùy chọn từ onboarding: 12 câu thích ứng, lưu/resume, gợi ý nội bộ và 3 việc đầu tiên; không tự mở khóa hay cộng XP |
| `/forgot-password`, `/reset-password`, `/verify-email` | Khôi phục/xác minh có token fragment được xóa khỏi URL; trạng thái unavailable khi chưa cấu hình SMTP, lỗi link hết hạn/đã dùng |
| `/data-notice` | Thông báo dữ liệu của bản demo, version consent; không thay thế chính sách quyền riêng tư hoàn chỉnh |

Màn còn lại theo mục 20 của [spec](../HanziWorld_Product_Spec.md) và thứ tự trong [checklist](PROGRESS.md).
