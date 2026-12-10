# Màn hình

| Route đã nối | Hành vi |
|---|---|
| `/`, `/showcase` | Landing, demo thẻ từ và thư viện component. Landing có mục **Học thử 3 câu khi chưa có tài khoản** |
| `/trial` | Ba câu nhận diện và Pinyin. Chấm từng câu, tải lại để tiếp tục, xem lời giải và lưu kết quả qua tài khoản |
| `/login`, `/register` | Đăng nhập và tạo tài khoản, lỗi API, lưu đường dẫn quay lại trong các route học |
| `/onboarding` | Chọn mục tiêu, trình độ tự đánh giá và thời lượng mỗi ngày. Mở sau đăng ký, có thể bỏ qua hoặc chỉnh sau |
| `/learn` | Bản đồ Làng Khởi Nguyên phủ toàn màn hình, thanh điều hướng nổi. Kéo hoặc zoom rồi chọn trạm để mở bảng bài học. Nút **Bảng tiến độ** mở danh sách bài, XP, số thẻ đến hạn và mục tiêu học. Escape đóng bảng |
| `/settings` | Cài đặt ngôn ngữ lớp học, nghĩa và cách hiển thị thẻ ôn, Pinyin, múi giờ |
| `/lesson/attempt/:id` | Chọn đáp án, nhập Pinyin, lưu từng câu, tải lại để tiếp tục, nộp bài |
| `/lesson/attempt/:id/result` | Điểm, đạt/chưa đạt, XP vừa cấp, đường về hành trình và review |
| `/review` | Queue phân trang, hiển thị giản thể/phồn thể theo dữ liệu, mở thẻ để xem nghĩa và Pinyin theo cài đặt |

Màn còn lại theo mục 20 của [spec](../HanziWorld_Product_Spec.md) và thứ tự trong [checklist](PROGRESS.md).
