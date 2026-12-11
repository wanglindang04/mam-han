# Màn hình

Các route quản trị `/admin`, `/admin/users`, `/admin/roles`, `/admin/content`, `/admin/content/:id`, `/admin/map`, `/admin/media`, `/admin/cases`, `/admin/audit`, `/admin/system`: xem [ADMIN](ADMIN.md). Dùng role/permission thật, không chặn Admin qua màn thiết lập tài khoản.

| Route đã nối | Hành vi |
|---|---|
| `/`, `/showcase` | Landing, ôn thẻ từ mẫu và thư viện component. **Học thử 3 câu** mở bài khách, **Vào lớp** mở Hành trình và đưa khách qua đăng nhập. Cách học, Lộ trình và Góc luyện tập cuộn đến mục tương ứng trong trang. Landing dùng diện mạo "Đảo phiêu lưu" (Design System V2): hero ban ngày trong khung blob, chữ Hán nổi (chạm/Tab + Enter để xem pinyin và nghĩa), vùng đất theo cấp, thẻ chuỗi ngày và ấn triện minh họa, CTA cuối có Tiểu Hổ cầm bản đồ |
| `/trial` | Ba câu nhận diện và Pinyin. Chấm từng câu, tải lại để tiếp tục, xem lời giải và lưu kết quả qua tài khoản |
| `/login`, `/register` | Đăng nhập và tạo tài khoản, lỗi API, lưu đường dẫn quay lại trong các route học |
| `/onboarding` | Chọn mục tiêu và trình độ bằng thẻ tranh, thời lượng bằng chip (đều là nhóm radio, dùng được phím mũi tên). Mở sau đăng ký, có thể bỏ qua hoặc chỉnh sau |
| `/learn` | Bản đồ Làng Khởi Nguyên phủ toàn màn hình, ghép nền nước và cảnh vật rời. Đường đi nối các trạm theo tiến độ. Chip góc trái hiện hành trình đang học và số bài đã xong (vd. *Xin chào 3/10*). Trạm có biểu tượng theo loại bài: sách = học từ, thẻ = luyện tập, con dấu = kiểm tra cuối hành trình (mốc luyện tập/kiểm tra vẫn hiện khi còn khóa, tô xám). Chọn trạm và bấm **Bắt đầu** để làm bài trong bảng trên bản đồ; bài học từ mở bằng các thẻ từ mới (chữ, pinyin, nghĩa, ghi chú, câu ví dụ; **Thẻ tiếp** / **Bắt đầu luyện tập**) rồi mới tới câu hỏi. **Bảng tiến độ** mở XP, thẻ ôn, mục tiêu học, tiến độ hành trình hiện tại và danh sách bài nhóm theo hành trình (hành trình đang học mở sẵn) |
| `/lesson/attempt/:id` | Khi mở từ bản đồ, bài tập và kết quả hiện trên cùng cảnh. Đóng bảng để về bản đồ, lần mở lại tiếp tục phiên đã lưu. Truy cập đường dẫn riêng vẫn mở bài ở trang độc lập |
| `/settings` | Cài đặt ngôn ngữ lớp học, nghĩa và cách hiển thị thẻ ôn, Pinyin, múi giờ |
| `/lesson/attempt/:id` | Bài học từ có nhiều chặng: thẻ từ → ghép nghĩa → ghép cách đọc → chọn nghĩa → chọn cách đọc → điền từ vào câu → gõ pinyin và chữ Hán; thanh chặng dưới tiến độ đánh dấu chặng xong/đang làm. Ghép nối: chạm chữ Hán rồi chạm nghĩa/cách đọc (số trên mỗi cặp), chạm lại để gỡ, đủ cặp mới kiểm tra được. Chọn đáp án, nhập Pinyin (phím dấu thanh, `ni3` → `nǐ`), gõ chữ Hán bằng Pinyin với khung gợi ý chữ (chọn bằng số/phím cách/chạm), lưu từng câu, tải lại để tiếp tục, nộp bài |
| `/lesson/attempt/:id/result` | Điểm, đạt/chưa đạt, XP vừa cấp, đường về hành trình và review |
| `/review` | Queue phân trang, hiển thị giản thể/phồn thể theo dữ liệu, mở thẻ để xem nghĩa và Pinyin theo cài đặt |
| `/account` | Chọn ảnh đại diện trong 8 avatar tranh vẽ của hệ thống (hoặc chữ cái đầu), lưu ngay, hiện ở góc trên (bấm vào để mở trang tài khoản). Email/xác minh, thiết lập hoặc tắt MFA bằng mật khẩu, lưu mã dự phòng một lần, consent và thu hồi session khác |
| `/placement` | Tùy chọn từ onboarding: 12 câu thích ứng, lưu/resume, gợi ý nội bộ và 3 việc đầu tiên; không tự mở khóa hay cộng XP |
| `/forgot-password`, `/reset-password`, `/verify-email` | Khôi phục/xác minh có token fragment được xóa khỏi URL; trạng thái unavailable khi chưa cấu hình SMTP, lỗi link hết hạn/đã dùng |
| `/data-notice` | Thông báo dữ liệu của bản demo, version consent; không thay thế chính sách quyền riêng tư hoàn chỉnh |

Màn còn lại theo mục 20 của [spec](../HanziWorld_Product_Spec.md) và thứ tự trong [checklist](PROGRESS.md).
