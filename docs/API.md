# API NestJS

API mặc định `http://127.0.0.1:3001`. Xem OpenAPI tại `/docs/openapi.json` trong development. Hai health endpoint `GET /health/live` và `GET /health/ready` hoạt động ngoài prefix. Readiness kiểm tra schema migration và kết nối DB.

| API dưới `/api/v1` | Hợp đồng tóm tắt |
|---|---|
| `POST /auth/register` | `{email,password,displayName}`. Trả `201` và cookie |
| `POST /auth/login`, `POST /auth/logout` | Login nhận `{email,password}`. Logout thu hồi session hiện tại, trả `204` |
| `GET /trial`, `POST /trial` | Đọc, bắt đầu hoặc tiếp tục bài thử 3 câu. Trả `{attempt}`, với `null` khi chưa có phiên hợp lệ. Phiên dùng cookie HttpOnly riêng có hạn 24 giờ |
| `PUT /trial/answers/:exerciseId` | Nhận `{value}`, trả phản hồi chấm trên server. Giữ đáp án đầu. `GET /trial` trả kết quả khi đã làm đủ ba câu |
| `POST /trial/claim` | Lưu bài thử đã hoàn tất vào tài khoản đang dùng. `register` và `login` tự gộp phiên hợp lệ từ cùng trình duyệt. Retry trên cùng tài khoản trả cùng kết quả trong thời hạn phiên |
| `GET /me` | Danh tính tối thiểu, quyền, `preferences` và `learningProfile` của chính chủ. Hồ sơ mục tiêu là `null` trước khi lưu |
| `GET/PATCH /me/preferences` | Đọc hoặc cập nhật từng trường `uiLocale`, `supportLocale`, `scriptPreference`, `pinyinMode`, `timezone` theo chuẩn IANA |
| `PUT /me/learning-profile` | Lưu `{goal,level,dailyMinutes}` cho chính chủ. `goal` nhận `hsk`, `conversation`, `work`, `writing`, `curiosity`. `level` nhận `new`, `beginner`, `returning`. Thời lượng là 5, 10, 15 hoặc 25 phút |
| `GET /learning/home` | `{xp,dueCount,lessons}`. Có quyền `Learning.Use` |
| `POST /lessons/:lessonId/attempts` | Trả `{attemptId}`. Cùng bài trả phiên đang mở, bài khóa trả `403` |
| `GET /attempts/:attemptId` | Snapshot phiên của mình, thứ tự lựa chọn ổn định, feedback chỉ ở câu đã lưu |
| `PUT /attempts/:attemptId/answers/:exerciseId` | `{value}` với ID lựa chọn hoặc Pinyin. Retry cùng value trả feedback đã lưu, đổi đáp án trả `409` |
| `POST /attempts/:attemptId/submit` | Đòi trả lời đủ. Trả cùng kết quả sau khi đã nộp, gồm `score`, `passed`, `xpAwarded` |
| `GET /attempts/:attemptId/result` | Kết quả đã finalize. Truy cập phiên người khác trả `404` |
| `GET /review/queue?page=1&pageSize=20` | `{items,page,pageSize,hasMore}`. Tối đa 100 thẻ đến hạn của chính chủ mỗi trang. Mỗi thẻ có `glyph`, `glyphScript`, `alternateGlyph` theo dữ liệu biến thể, và `meaning` theo ngôn ngữ hỗ trợ |

Browser gửi cookie session và `Origin` khớp `WEB_ORIGIN` cho mutation. Dùng JSON. Lỗi có `status`, `code`, `detail`, `traceId` và `fieldErrors` khi cần. Dùng `X-Request-Id` để đối chiếu log.
