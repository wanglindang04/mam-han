# Kiểm thử

| Kiểm tra | Lệnh / nơi chạy |
|---|---|
| TypeScript và build SPA | `npm run build` |
| Build API và unit | `npm run build --prefix backend`, `npm test --prefix backend` |
| Migration và seed | `npm run db:migrate --prefix backend`, `npm run db:seed --prefix backend` |
| Integration PostgreSQL | `npm run test:integration --prefix backend`. Suite tạo hai tài khoản ngẫu nhiên và dọn dữ liệu của chúng khi kết thúc |
| Regression landing/showcase | `scripts/qa-browser.js` và `scripts/qa-spa.js` với Playwright CLI. Chạy ở thư mục probe để các ảnh chụp không ghi đè evidence đã commit |
| Browser lát cắt | `scripts/qa-learning.js` với Playwright CLI và hai server local đang chạy. Kiểm tra onboarding, sở thích lưu sau reload, giao diện Việt/Anh và thẻ phồn thể với nghĩa Việt |
| Browser bản đồ | `scripts/qa-world.js`. Kiểm tra bản đồ phủ viewport, kéo/zoom, mở trạm và bảng tiến độ, trả focus sau Escape, bố cục 360px và tạo phiên học thật |
| Browser học thử | `scripts/qa-trial.js`. Kiểm tra điều hướng từ landing, làm bằng bàn phím, tiếp tục sau reload, lời giải và XP được gộp khi tạo tài khoản |

Unit chốt policy điểm và normalize Pinyin. Integration kiểm tra origin, 401/403, ownership, resume, rubric, race start/answer/submit, replay, ledger, queue và preference. CI tạo PostgreSQL riêng. Trước beta cần riêng báo cáo tải, rà soát WCAG, version publish/retire, scheduler, privacy và test exam theo các AC trong spec.
