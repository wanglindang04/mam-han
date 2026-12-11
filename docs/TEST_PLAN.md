# Kiểm thử

| Kiểm tra | Lệnh / nơi chạy |
|---|---|
| TypeScript và build SPA | `npm run build` |
| Build API và unit | `npm run build --prefix backend`, `npm test --prefix backend` |
| Migration và seed | `npm run db:migrate --prefix backend`, `npm run db:seed --prefix backend` |
| Integration PostgreSQL | `npm run test:integration --prefix backend`. Suite tạo hai tài khoản ngẫu nhiên và dọn dữ liệu của chúng khi kết thúc |
| Regression landing/showcase | `scripts/qa-browser.js` và `scripts/qa-spa.js` với Playwright CLI. Chạy ở thư mục probe để các ảnh chụp không ghi đè evidence đã commit |
| Browser lát cắt | `scripts/qa-learning.js` với Playwright CLI và hai server local đang chạy. Kiểm tra onboarding, sở thích lưu sau reload, giao diện Việt/Anh và thẻ phồn thể với nghĩa Việt |
| Browser bản đồ | `scripts/qa-world.js`. Kiểm tra nền và asset rời, đường nối, kéo/zoom, khóa bài, 360px, mở bài trên bản đồ và tiếp tục câu đã lưu sau khi đóng |
| Browser học thử | `scripts/qa-trial.js`. Kiểm tra điều hướng từ landing, làm bằng bàn phím, tiếp tục sau reload, lời giải và XP được gộp khi tạo tài khoản |
| Browser tài khoản/placement | `scripts/qa-account.js`; 13 kiểm tra về consent, 12 câu/resume, 360px, MFA/recovery codes/disable logout và trạng thái SMTP chưa cấu hình |

`test/account.integration.test.cjs` chạy trên PostgreSQL thật, tạo hai user ngẫu nhiên và dọn sau suite. Bộ nhận thư được thay thế trong tiến trình để lấy link kiểm thử; không có endpoint lấy token test, không gửi thư SMTP thật. Kiểm tra expiry, verify/reset race, invalidation, MFA encrypt/replay/recovery, admin guard, consent và ownership/idempotency của placement. Browser test dùng tài khoản fixture riêng; không dùng tài khoản thật của người dùng. Không chụp secret MFA hoặc recovery code vào evidence.

Unit chốt policy điểm và normalize Pinyin. Integration kiểm tra origin, 401/403, ownership, resume, rubric, race start/answer/submit, replay, ledger, queue và preference. CI tạo PostgreSQL riêng. Trước beta cần riêng báo cáo tải, rà soát WCAG, version publish/retire, scheduler, privacy và test exam theo các AC trong spec.
