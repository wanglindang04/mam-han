# Bằng chứng và ảnh đối chiếu

Linh vật hiện tại là **Tiểu Hổ**. Bộ `implementation-*.png`, `showcase-*.png` và `redesign-*.png` đã được chụp lại sau khi thay bốn tranh, icon và favicon. [Icon tiểu hổ](tiger-mark.png), [kiểm tra asset runtime](tiger-assets.json). Ảnh `v2-*.png` là lịch sử trước khi đổi linh vật, không phải giao diện đang chạy.

Kết quả QA hiện tại được chạy trên **React + Vite SPA build tĩnh**. Các ảnh reference giữ nguyên; bộ implementation giữ thiết kế phiên bản 2. Báo cáo riêng về routing/static hosting: `spa-results.json`.

`implementation-*.png`, `showcase-*.png` và `qa-results.json` hiện là **phiên bản thiết kế 2**: tranh riêng, Nunito, khung hữu cơ và journey xen kẽ. File `v2-*.png` là bản chụp trung gian trong quá trình chỉnh; nên xem các ảnh implementation hiện tại. Script decode lazy image trước khi chụp toàn trang.

Ngày: 10/12/2026. Reference: https://marumori.io/ . Dùng Playwright CLI với Microsoft Edge, viewport CSS pixels. Ảnh reference phục vụ nghiên cứu, không nằm trong ứng dụng public.

## Theo khu vực

| Khu vực | MaruMori desktop | Mầm Hán desktop |
|---|---|---|
| Hero | [Reference](reference-desktop-hero.png) | [Implementation](implementation-desktop-hero.png) |
| Toàn trang | [Reference](reference-desktop-full.png) | [Implementation](implementation-desktop-full.png) |
| Tính năng / cách học | [Reference](reference-desktop-steps.png) | [Implementation](implementation-method.png) |
| Hành trình | [Reference](reference-desktop-explore.png) | [Implementation](implementation-journey.png) |
| Pricing | [Reference](reference-desktop-pricing.png) | Không triển khai thanh toán trong thư viện học thử |
| Roadmap | [Reference](reference-desktop-roadmap.png) | Không triển khai roadmap của bên tham chiếu |
| Footer | [Reference](reference-desktop-footer.png) | Có trong ảnh toàn trang |
| CTA minh họa | [CTA 1](reference-desktop-cta-1.png), [CTA 2](reference-desktop-cta-2.png), [CTA 3](reference-desktop-cta-3.png) | Có trong ảnh toàn trang |
| Ôn tập | Không thực hiện bài học trên tài khoản tham chiếu | [Thẻ từ](implementation-practice.png), [hoàn tất](implementation-review-complete.png) |
| Adventure có đăng nhập | [Desktop](reference-adventure-desktop.png), [mobile](reference-adventure-mobile.png) | Chưa triển khai bản đồ Canvas |

Thanh tài khoản trong ảnh Adventure được che. Không chụp dashboard cá nhân hoặc xuất trạng thái đăng nhập.

## Responsive

| Viewport | Reference | Implementation | Showcase |
|---|---|---|---|
| 1440×1000 | [Hero](reference-desktop-hero.png) | [Toàn trang](implementation-desktop-full.png) | [Showcase](showcase-desktop.png) |
| 768×1024 | [Hero](reference-tablet-hero.png) | [Toàn trang](implementation-tablet-full.png) | [Showcase](showcase-tablet.png) |
| 390×844 | [Toàn trang](reference-mobile-full.png) | [Toàn trang](implementation-mobile-full.png) | [Showcase](showcase-mobile.png) |
| 360×800 | [Hero](reference-small-hero.png) | [Toàn trang](implementation-small-full.png) | [Showcase](showcase-small.png) |

Tham chiếu mobile có thêm ảnh section `reference-mobile-{steps,explore,pricing,roadmap}.png`. Accordion sau mở: [ảnh](reference-steps-expanded.png). Full-page screenshot không ghi lại chuyển động theo thời gian; animation được phân tích bằng runtime và CSSOM.

Footer mobile tham chiếu: [ảnh](reference-mobile-footer.png).

## Kết quả xác minh

- `qa-results.json`: 37 assertions pass, không runtime JS error. Landing và showcase không overflow ngang ở bốn viewport.
- Kiểm tra menu mobile, đổi level/bàn phím, pinyin, lật thẻ, chuyển từ, phản hồi phát âm, dialog focus trap/Escape/restore focus, retry từ chưa nhớ, lưu đúng một phiên, reload và reduced motion.
- `reference-inspection.json`: DOM/CSS và asset inventory trang chủ.
- `reference-responsive.json` và `reference-interactions.json`: viewport, hover, cuộn, mở accordion và CSS tokens.
- `reference-authenticated.json`: chỉ metadata render/tài nguyên Adventure/Home.
- `reference-auth-render.json`: context Canvas 2D, DOM layer và keyframes của Adventure.
- `landing-css.txt` và `css-motion.txt`: CSS khảo sát; không import trong app.

TypeScript và production build pass. Browser QA chạy trên bản production bằng Edge; chưa phải chứng nhận WCAG hoặc kiểm thử đa engine.
