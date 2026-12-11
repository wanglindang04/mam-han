# Tiến độ triển khai

Đánh dấu từng tác vụ sau khi kiểm chứng. Phạm vi nghiệm thu và thứ tự triển khai theo [spec](../HanziWorld_Product_Spec.md).

## M0 — Foundation

- [x] ARCH-01/02, API-01, NFR-04 — NestJS, cấu hình, OpenAPI, Problem Details, trace, health và cấu hình CI.
- [x] DATA-01, SEC-01 — Neon PostgreSQL, pool, migration có khóa và seed có phiên bản.
- [x] ONB-01, RBAC-01 — Đăng ký, đăng nhập, đăng xuất, session, kiểm quyền và ownership cho luồng học.
- [x] UI-01/02, DS-01–04, NFR-02 — App shell, giao diện xác thực, keyboard và kiểm tra 360px cho luồng đầu.
- [x] UI-01, NFR-02 — Điều hướng trang chủ tách **Học thử 3 câu**, **Đăng nhập** và **Vào lớp**. Menu desktop/mobile dùng cùng đích, cuộn trong SPA, đánh dấu mục đang chọn và trả focus sau Escape.
- [x] DS-04, NFR-02 — `FormInput` dùng chung cho đăng nhập, đăng ký và Pinyin. Playwright Edge đạt 9 kiểm tra focus, nhãn, lỗi và kích thước; chạy lại 13 kiểm tra luồng học và 37 kiểm tra landing/showcase đều đạt.
- [x] DS-01, NFR-04 — Tranh riêng cho đăng nhập, đăng ký, mục tiêu học và Hành trình. Playwright Edge đạt 14 kiểm tra tải đúng ảnh, bố cục 360px và bỏ tải ba tranh cạnh form khi ở mobile.
- [x] LANG-01 — API lưu preference độc lập, queue chọn nghĩa vi/en theo support locale.
- [x] LANG-01, NFR-03 — Cài đặt giao diện Việt/Anh cho lớp học, múi giờ, nghĩa Việt/Anh, giản/phồn và Pinyin trên thẻ ôn. Đổi UI giữ nguyên tiến độ và đề đang học (AC03).
- [x] ONB-01 — Sau đăng ký, chọn hoặc bỏ qua mục tiêu học, trình độ tự đánh giá và thời lượng. Lưu chính chủ, hiển thị ở hành trình, sửa lại được.
- [ ] LANG-01, HAN-01/02 — Glyph và nét theo biến thể trong Hanzi Lab, tách chứng cứ viết giản/phồn (AC04).
- [x] ONB-01, SEC-01/02 — API/UI xác minh email và khôi phục bằng liên kết băm, hết hạn, dùng một lần; reset thu hồi toàn bộ session, request khôi phục có phản hồi chung. Kiểm thử gửi vào bộ nhận thư nội bộ, không gửi thư bên ngoài.
- [x] SEC-01, RBAC-01 — MFA TOTP, secret mã hóa AES-GCM, chống dùng lại mã, 8 mã dự phòng băm dùng một lần. Bật MFA thu hồi phiên khác, quản trị cần session đã xác thực MFA; không cho quản trị tắt MFA khi policy đang bật.
- [x] ONB-01, PRIV-01 (phạm vi consent) — Đăng ký có chấp nhận thông báo dữ liệu, lưu version/thời gian ở server; trang tài khoản hiển thị consent, email và session, có thao tác thu hồi phiên khác. Chính sách privacy đầy đủ/export/delete ở M5.
- [ ] ONB-01 — Cấu hình SMTP và kiểm tra gửi/nhận email thật trước production. Người dùng xác nhận chưa có SMTP, giữ trạng thái chưa sẵn sàng. Chính sách xác minh và consent mặc định được ép trong production nếu không tắt rõ ràng.
- [x] ONB-01 — Học thử 3 câu, lưu từng đáp án, chấm trên server và gộp phiên đã hoàn tất vào tài khoản. Retry hoặc claim đồng thời không nhân bản attempt hay XP (AC01–02).
- [x] ONB-01 — Bài đầu vào 12 câu điều chỉnh theo kỹ năng, bank snapshot 24 câu original-demo, đáp án chấm ở server; resume, ownership và retry an toàn. Gợi ý nền tảng/ôn nền tảng với confidence hạn chế, chỉ rõ chưa đánh giá nghe/nói/viết; không gán cấp HSK, mở khóa hoặc thưởng XP.

## Lát cắt đầu tiên — Tự giới thiệu

- [x] SEED-02, CUR-01/03, LES-01/02 — Hai bài demo, danh sách node, mở khóa và tiếp tục attempt đã ghim version (AC09, AC13).
- [x] E05, E08, EX-02/03 — MCQ và nhập Pinyin, tách đáp án, chấm server, hỗ trợ IME (AC15–16, AC18).
- [x] SEC-02, GAME-01, SRS-01, UI-03 — Chốt kết quả một lần, lưu tiến độ, nhận XP và xem thẻ đến hạn (AC10–11, AC14, AC45).

## M1 — Content

- [ ] LANG-02/03, CUR-01–03, DATA-01, SEED-01 — Dữ liệu chuẩn hóa, source/license, curriculum và seed đủ số lượng.
- [ ] CMS-01/02/04, UI-05, EVT-01 — CMS, media, review/publish/retire, validate locale/graph/schema, version pin (AC06–08, AC48).
- [ ] CMS-03 — Dry-run, import draft theo lô và retry theo dòng (AC46).

## M2 — Learning

- [ ] LES-01/02, EX-01–03 — Hoàn thiện player, hint, mandatory/optional, first score và 8–12 renderers đầu (AC10–18, AC50).
- [x] CUR-03, MAP-01, UI-02 — Bản đồ Làng Khởi Nguyên phủ toàn màn hình với thanh điều hướng nổi. Kéo và zoom, mở trạm, mở bảng tiến độ, đọc trạng thái khóa từ API và bắt đầu bài thật.
- [x] DS-01, DS-02, MAP-01 — Vẽ lại bản đồ theo nét in khắc gỗ với màu trầm, tiết chế bóng và màu các nút. Kiểm tra ảnh thực tế trên desktop và ở 360px.
- [x] MAP-01, UI-03 — Tách nền, bãi đất và cảnh vật thành asset rời. Đường đi nối các trạm có dữ liệu thật. Mở bài và kết quả trong bảng trên bản đồ, đóng bảng vẫn giữ câu đã lưu.
- [ ] CUR-03, MAP-01, UI-02/03, SEED-01 — Mở rộng hành trình đủ ba chapter và nghiệm thu toàn bộ nội dung MVP (AC09–11, AC51).
- [ ] E01–13, E15, E17, E19–24, E27, E29, E31, E37, E46, E48 — Hoàn thiện các dạng MVP qua M2–M4, theo dependency kỹ năng.

## M3 — Hanzi + Review

- [ ] HAN-01–04 — Hanzi detail, stroke, trace/independent, fallback, confusables (AC04–05, AC19–22).
- [ ] PIN-01, LIST-01, VOC-01, GRM-01, TRANS-01 — Pinyin, audio, từ điển/sổ tay, grammar, word bank (AC17, AC23).
- [ ] SRS-01/02, MAS-01, ERR-01 — Session, lịch ôn, race/retry, leech, mastery và sổ lỗi (AC26–30).

## M4 — Engagement + Exam

- [ ] PLAN-01, QUEST-01, GAME-01–04 — Kế hoạch ngày, quest, ledger, streak, badge, coin/cosmetic tối giản (AC40–43).
- [ ] EXAM-01–05, UI-04, SEED-01 — Checkpoint, boss, practice exam, blueprint, timer, autosave, release (AC31–37, AC39).
- [ ] NOT-01, ARCH-03, EVT-01 — Inbox, preference, worker/outbox, dedup/retry (AC47, AC52).

## M5 — Beta hardening

- [ ] SEC-01–03, PRIV-01, RBAC-01 — Privacy/export/delete, audit, phân quyền và restore drill (AC45, AC55, AC60).
- [ ] NFR-02–04, DS-01–04, ANA-01 — QA mobile/keyboard/zoom, locale, rà soát học liệu, logs/metrics, báo cáo tải thực (AC49–51, AC56).

## M6–M8 — Sau gate beta

- [ ] M6 — STORY-01, READ-01, TOUR-01, GAME-05, mock HSK đã đối chiếu nguồn; E14, E16, E18, E25–26, E28, E30, E32–34, E38–40, E43–45, E47, E49 (AC38–39, AC44).
- [ ] M7 — SPEAK-01/E35, NFR-01, FSRS evaluation, FUN-01–15 ưu tiên theo spec, AI-01/02 tùy cấu hình (AC24–25, AC53–54).
- [ ] M8 — HAN-05, PVP-01, SOC-01, CLASS-01, BIZ-01, E36, E41–42, E50; speech/tutor nâng cao (AC57–59).

## Kết quả kiểm chứng

**11/12/2026 — cổng local.** Frontend dev và preview dùng `57100` (khai báo chung trong `vite.config.ts`, strict port). API vẫn ở `3001`; `WEB_ORIGIN` mặc định, `.env.example`, cấu hình local, URL README và các script QA đã đổi đồng bộ để session/CSRF/CORS hoạt động trên origin mới.

**11/12/2026.** Đã pull `3f8c93e` từ `origin/main`, triển khai thêm vòng đời tài khoản và placement theo các mục M0 còn mở. Đã áp dụng migration 005 lên Neon người dùng cung cấp, không sửa migration cũ. Các suite tạo dữ liệu QA riêng; backend integration tự dọn tài khoản test. Secret DB và khóa mã hóa nằm trong `backend/.env.local` bị Git bỏ qua.

| Kiểm tra lượt 11/12 | Kết quả |
|---|---|
| Frontend + backend build | Thành công, gồm TypeScript |
| `npm test --prefix backend` | 6 unit tests đạt, gồm AEAD tamper và chọn câu placement |
| `npm run test:integration --prefix backend` | 14 tests đạt trên Neon (2 suite cha + 12 nhóm con); email dùng test double trong tiến trình, không SMTP thật |
| `scripts/qa-account.js` | 13 kiểm tra Edge đạt: consent, placement đủ 12 câu/reload/360px, MFA, mã dự phòng, logout khi tắt MFA, trạng thái email unavailable và link thiếu token |
| `scripts/qa-learning.js` | 24 kiểm tra hồi quy đạt |
| `scripts/qa-trial.js` | 8 kiểm tra hồi quy đạt |
| `scripts/qa-world.js` | 17 kiểm tra hồi quy đạt |
| `scripts/qa-browser.js` và `scripts/qa-spa.js` | 43 UI + 8 SPA đạt |

Không coi toàn bộ M0–M8 là hoàn tất. Hanzi/glyph, CMS/publish, mở rộng player, SRS đầy đủ, daily plan, exam và hardening vẫn giữ trạng thái mở bên trên, theo thứ tự trong kế hoạch. Chưa có SMTP hoặc báo cáo audit/privacy/load production; học liệu placement là nội dung demo chưa được giáo viên duyệt. Không thay auth Nest hiện tại sang Neon Auth khi chưa có cấu hình dịch vụ tương ứng.

**10/12/2026.** Base và lát cắt đầu tiên đã chạy trên Neon PostgreSQL. Gate M0 còn các mục mở nêu trên. Các hệ thống M1–M8 theo thứ tự trong [kế hoạch](IMPLEMENTATION_PLAN.md).

| Kiểm tra | Kết quả |
|---|---|
| `npm run build`, `npm run build --prefix backend` | Cả hai thành công |
| Migration và seed | Áp dụng 001–004 trên Neon. Chạy lại migration báo đã cập nhật, seed chạy lại thành công |
| `npm test --prefix backend` | 4 unit tests đạt |
| `npm run test:integration --prefix backend` | 5 nhóm kiểm thử đạt trên Neon, gồm auth, mục tiêu, ownership, race, XP, preference và gộp bài thử |
| Playwright Edge, `scripts/qa-learning.js` | 24 kiểm tra đạt, gồm onboarding, cài đặt 360px, keyboard, IME, reload, locale, XP, thẻ phồn thể và kết quả trên bản đồ |
| Playwright Edge, `scripts/qa-trial.js` | 8 kiểm tra đạt, gồm học thử ở 360px, keyboard, tải lại, lời giải và nhận XP sau đăng ký |
| Playwright Edge, `scripts/qa-world.js` | 17 kiểm tra đạt, gồm nền và asset rời, đường nối, kéo/zoom, trạng thái khóa, 360px, mở bài trên bản đồ, tiếp tục câu đã lưu và mở bài bằng URL riêng |
| Playwright Edge, regression landing/showcase | 43 kiểm tra UI và 8 kiểm tra SPA đạt |
| GitHub Actions | Workflow đã thêm. Các lệnh tương ứng chạy cục bộ, chưa có lượt chạy trên GitHub |

Chưa có báo cáo đo tải hoặc audit accessibility đầy đủ. M0 còn kiểm tra đầu vào, gợi ý điểm bắt đầu và vòng đời tài khoản.
