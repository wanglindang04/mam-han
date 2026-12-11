# API NestJS

API mặc định `http://127.0.0.1:57200`. Xem OpenAPI tại `/docs/openapi.json` trong development. Hai health endpoint `GET /health/live` và `GET /health/ready` hoạt động ngoài prefix. Readiness kiểm tra schema migration và kết nối DB.

| API dưới `/api/v1` | Hợp đồng tóm tắt |
|---|---|
| `POST /auth/register` | `{email,password,displayName,acceptPolicy:true}`. Trả `201` và cookie. Bắt buộc consent khi policy bật; UI luôn yêu cầu chấp nhận |
| `POST /auth/login`, `POST /auth/logout` | Login nhận `{email,password,otp?}`. `otp` là TOTP 6 chữ số hoặc mã dự phòng; MFA bật thì thiếu mã bị từ chối. Logout thu hồi session hiện tại, trả `204` |
| `GET /trial`, `POST /trial` | Đọc, bắt đầu hoặc tiếp tục bài thử 3 câu. Trả `{attempt}`, với `null` khi chưa có phiên hợp lệ. Phiên dùng cookie HttpOnly riêng có hạn 24 giờ |
| `PUT /trial/answers/:exerciseId` | Nhận `{value}`, trả phản hồi chấm trên server. Giữ đáp án đầu. `GET /trial` trả kết quả khi đã làm đủ ba câu |
| `POST /trial/claim` | Lưu bài thử đã hoàn tất vào tài khoản đang dùng. `register` và `login` tự gộp phiên hợp lệ từ cùng trình duyệt. Retry trên cùng tài khoản trả cùng kết quả trong thời hạn phiên |
| `GET /me` | Danh tính tối thiểu, quyền, `preferences` và `learningProfile` của chính chủ. Hồ sơ mục tiêu là `null` trước khi lưu |
| `GET/PATCH /me/preferences` | Đọc hoặc cập nhật từng trường `uiLocale`, `supportLocale`, `scriptPreference`, `pinyinMode`, `timezone` theo chuẩn IANA |
| `PUT /me/learning-profile` | Lưu `{goal,level,dailyMinutes}` cho chính chủ. `goal` nhận `hsk`, `conversation`, `work`, `writing`, `curiosity`. `level` nhận `new`, `beginner`, `returning`. Thời lượng là 5, 10, 15 hoặc 25 phút |
| `GET /learning/home` | `{xp,dueCount,lessons,journeys}`. Mỗi bài có `journeyId` (hoặc `null`) và `kind` (`vocab` học từ, `quiz` luyện tập, `test` kiểm tra). `journeys[]` = `{id,title,summary,completed,total}` theo thứ tự hành trình; tiêu đề theo ngôn ngữ hỗ trợ, `completed/total` tính trên các bài đang hiện. Có quyền `Learning.Use` |
| `GET /learning/input-lexicon` | `{items:[{hanzi,pinyin}]}`. Từ vựng đã xuất bản (`review_targets`) cho bộ gõ pinyin→Hán phía client; sắp theo độ dài chữ Hán rồi chữ, tối đa 5000 mục, `pinyin` giữ dấu thanh như đã lưu. Có quyền `Learning.Use`; header `Cache-Control: private, max-age=3600` |
| `POST /lessons/:lessonId/attempts` | Trả `{attemptId}`. Cùng bài trả phiên đang mở, bài khóa trả `403` |
| `GET /attempts/:attemptId` | Snapshot phiên của mình, thứ tự lựa chọn ổn định, feedback chỉ ở câu đã lưu. Có `kind` và `intro[]`: thẻ từ mới của bài học từ (`hanzi,pinyin,traditional,meaningVi,meaningEn,note?,example{zh,pinyin,vi,en}`), rỗng với luyện tập/kiểm tra |
| `PUT /attempts/:attemptId/answers/:exerciseId` | `{value}` với ID lựa chọn, Pinyin hoặc chuỗi chữ Hán (dạng `hanzi`). Retry cùng value trả feedback đã lưu, đổi đáp án trả `409` |
| `POST /attempts/:attemptId/submit` | Đòi trả lời đủ. Trả cùng kết quả sau khi đã nộp, gồm `score`, `passed`, `xpAwarded` |
| `GET /attempts/:attemptId/result` | Kết quả đã finalize. Truy cập phiên người khác trả `404` |
| `GET /review/queue?page=1&pageSize=20` | `{items,page,pageSize,hasMore}`. Tối đa 100 thẻ đến hạn của chính chủ mỗi trang. Mỗi thẻ có `glyph`, `glyphScript`, `alternateGlyph` theo dữ liệu biến thể, và `meaning` theo ngôn ngữ hỗ trợ |
| `GET /auth/capabilities` | `emailDelivery`, `mfaEnrollment`, `policyVersion`; chỉ khả năng cấu hình, không tiết lộ secret |
| `POST /auth/forgot-password` | `{email}`; luôn `202 {accepted:true}` cho email biết/không biết khi email được cấu hình. Chưa cấu hình thì `503`; không trả token |
| `POST /auth/reset-password` | `{token,password}`; mật khẩu mới tối thiểu 12 ký tự, token 30 phút dùng một lần; thu hồi mọi session và cookie, không bỏ MFA |
| `POST /auth/verify-email` | `{token}`; xác minh một lần, không tự đăng nhập. Link dùng fragment, frontend bỏ fragment khỏi URL sau khi đọc |
| `GET /me/security` | Email, trạng thái xác minh/MFA/consent và tối đa 50 session của chính chủ; không trả token hash hoặc secret |
| `POST /me/security/verification` | Yêu cầu email xác minh; cooldown 60 giây, không trả token. Chưa cấu hình email thì unavailable |
| `POST /me/security/consent` | `{accepted:true}` ghi nhận `learning-data-v1` và thời gian server |
| `POST /me/security/sessions/revoke-others` | `204`, thu hồi các session khác, giữ session hiện tại |
| `POST /me/security/mfa/enroll` | `{password}`; chứng minh mật khẩu, tạo setup secret + otpauth URI một lần. Enrollment chưa xác nhận hết hạn sau 10 phút |
| `POST /me/security/mfa/confirm` | `{code}`; xác nhận TOTP, trả 8 recovery codes một lần, thu hồi các session khác. Không log/cất plaintext recovery codes |
| `POST /me/security/mfa/disable` | `{password,code}`; code mới hoặc mã dự phòng chưa dùng, thu hồi mọi session. Admin bị từ chối khi policy yêu cầu MFA |
| `GET /placement` | `{attempt:null}` hoặc snapshot của lần gần nhất. Snapshot không có bank/rubric/expected; result nêu kỹ năng còn thiếu dữ liệu |
| `POST /placement/attempts` | Start/resume một lần kiểm tra đang mở duy nhất; không cộng XP hoặc mở khóa |
| `PUT /placement/attempts/:id/answer` | `{questionId,value}`; câu kế tiếp theo kết quả riêng từng kỹ năng. Retry cùng value giữ đáp án, đổi đáp án/stale trả 409, phiên khác user trả 404 |

Browser gửi cookie session và `Origin` khớp `WEB_ORIGIN` cho mutation. Dùng JSON. Lỗi có `status`, `code`, `detail`, `traceId` và `fieldErrors` khi cần. Dùng `X-Request-Id` để đối chiếu log.

## Dạng bài `hanzi` (schemaVersion 1)

- Learner gõ chữ Hán; snapshot bài làm trả `type: "hanzi"`, `schemaVersion: 1`, `prompt`, `cue` và `options: null` (không có lựa chọn). Kỹ năng ôn tập là `hanziInput`.
- Chấm trên server: chuẩn hóa NFC, bỏ mọi khoảng trắng, bỏ dấu câu ASCII/toàn chiều ở hai đầu (ví dụ `。`, `!`, `！`), phần còn lại so khớp chính xác từng chữ. Cả đáp án và đáp án đúng đều được chuẩn hóa.
- Admin soạn bài: `type: "hanzi"`, `skill: "hanziInput"`, `expected` là chuỗi chữ Hán, `options` rỗng.
