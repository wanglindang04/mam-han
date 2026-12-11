# Domain hiện tại

```mermaid
erDiagram
  USERS ||--o{ SESSIONS : authenticates
  USERS ||--|| PREFERENCES : configures
  USERS ||--o| LEARNING_PROFILES : sets_goal
  USERS ||--o{ USER_ROLES : receives
  ROLES ||--o{ USER_ROLES : assigned
  ROLES ||--o{ ROLE_PERMISSIONS : grants
  LESSONS ||--o{ LESSON_VERSIONS : versions
  LESSON_VERSIONS ||--o{ EXERCISES : contains
  LESSON_VERSIONS ||--o{ ATTEMPTS : pinned_by
  USERS ||--o{ ATTEMPTS : starts
  ATTEMPTS ||--o{ ANSWERS : saves
  EXERCISES ||--o{ ANSWERS : graded_by
  ATTEMPTS ||--o| XP_LEDGER : rewards
  USERS ||--o{ LESSON_PROGRESS : tracks
  LESSONS ||--o{ LESSON_PROGRESS : projected
  USERS ||--o{ REVIEW_CARDS : owns
  REVIEW_TARGETS ||--o{ REVIEW_CARDS : studied
  REVIEW_TARGETS ||--o{ EXERCISES : referenced
  LESSON_VERSIONS ||--o{ GUEST_ATTEMPTS : pinned
  GUEST_ATTEMPTS ||--o{ GUEST_ANSWERS : saves
```

- **Identity** lưu email chuẩn hóa, hash mật khẩu có salt, hash session token, quyền suy ra từ role và preference độc lập. Hồ sơ mục tiêu học lưu riêng theo user, gồm mục tiêu, trình độ tự đánh giá và số phút mỗi ngày.
- **Lesson** có slug và version hiện hành. Attempt ghim version, seed đảo thứ tự lựa chọn và chỉ chấp nhận một đáp án đầu cho mỗi câu. Composite FK buộc câu thuộc đúng version.
- **Tiến độ** giữ best score và pass tích lũy. Mỗi user có tối đa một attempt đang hoạt động trên một bài. Prerequisite mở sau lần pass đầu.
- **XP và thẻ ôn** tách bảng. Finalize cùng transaction với best score, ledger first-pass và thẻ ban đầu. Thẻ queue có unique theo user, kiến thức và kỹ năng trong phạm vi demo. Schema SRS đầy đủ ở M3.
- **Hiển thị thẻ ôn** lấy cách viết từ `review_targets`. Bộ đếm và lịch ôn vẫn theo cùng ID thẻ khi đổi giản thể, phồn thể hoặc ngôn ngữ nghĩa.
- **Học thử** dùng cookie riêng, database lưu hash của token. Phiên khách ghim version của bài và lưu tối đa một đáp án mỗi câu. Khi lưu vào tài khoản, transaction khóa phiên khách, dùng cùng ID phiên cho attempt chính thức và áp dụng luật XP hiện có. Phiên khách hết hạn sau 24 giờ. Tạo phiên mới cũng dọn một lô phiên hết hạn.
- **Account security** tách `account_challenges`, `data_consents`, `user_mfa` và `mfa_recovery_codes`. Challenge/reset và mã dự phòng chỉ lưu hash; MFA seed lưu AEAD ciphertext, session ghi thời điểm đã chứng minh MFA. Lock user trước khi đổi credential/MFA và kiểm lại credential trước tạo session để không vượt qua reset bằng race.
- **Placement** có active attempt unique theo user, bank đã ghim phiên bản và answer/result độc lập với lesson. Không có side effect lên progress/XP; query trả DTO public, không lộ bank hoặc private answer.
