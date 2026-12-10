# Kiến trúc thư viện Mầm Hán — giai đoạn 2

## Stack hiện tại: React + Vite SPA tĩnh

Linh vật hiện tại: **Tiểu Hổ**. `TigerMark` là SVG dùng chung ở navigation/footer/review; `PaintedScene` dùng bốn file `*-tiger.webp`. Nhân vật, nguồn PNG, WebP, favicon và showcase đã cập nhật đồng bộ. Xem `ASSETS.md` và prompt edit để biết nguồn ảnh. Các nhắc đến linh vật cũ ở đặc tả lịch sử bên dưới không áp dụng cho UI hiện tại.

Theo yêu cầu chuyển đổi, Next.js đã được gỡ. Các phần mô tả Next.js bên dưới chỉ là lịch sử thiết kế ban đầu, không phải hướng dẫn chạy hiện tại.

```text
index.html                HTML shell, metadata, root
src/main.tsx              React createRoot, StrictMode, BrowserRouter, CSS/font
src/App.tsx               Routes, lazy showcase, scroll theo fragment, document title
src/pages/HomePage.tsx    Trang chủ
src/pages/ShowcasePage.tsx Showcase
src/styles/              tokens.css, globals.css, adventure.css
src/components/          Thư viện component giữ nguyên thiết kế và logic
vite.config.ts           React plugin, Tailwind v4 plugin, alias @, output dist
scripts/static-routes.mjs SPA shell cho deep link /showcase trên static host
dist/                    Chỉ HTML, CSS, JS, ảnh, font và cấu hình fallback tĩnh
```

Điều hướng dùng `react-router-dom`, không import API Next.js. Tài nguyên `public/` được copy vào dist; font self-host được Vite bundle. Logic học tiếp tục chạy ở trình duyệt và localStorage. Không có SSR, API routes hoặc server runtime. Build tích hợp kiểm tra TypeScript trước khi bundle. Hướng dẫn dùng hiện tại nằm trong README.

> Cập nhật sau phản hồi thiết kế: phần đặc tả ban đầu được giữ bên dưới làm lịch sử. Giao diện hiện tại dùng bổ sung `PaintedScene`, `TigerMark`, `JourneyScene` và `src/styles/adventure.css`. Token đang chạy nằm trong `src/styles/tokens.css`; các mã màu của đặc tả v1 bên dưới đã được thay.

## Lịch sử điều chỉnh thiết kế phiên bản 2 (trước khi chuyển Vite)

- React/TSX + Next.js được giữ. `src/app/page.tsx` compose Hero → Method → Journey → Practice → CTA.
- `PaintedScene`: typed variant `hero | valley | river | mountain`, alt, eager; chứa ảnh WebP local. CSS wrapper làm hình cắt, layout và hover. Hero high priority, các vùng khác lazy load.
- `JourneyScene`: chapter, index, onStart. Bố cục ảnh/chữ xen kẽ ở desktop, xếp dọc mobile. Không dựng hành trình bằng ba card cùng một hình đổi palette nữa.
- `TigerMark`: SVG tự viết; navigation, footer, review success và showcase. Sprout v1 vẫn export cho khả năng dùng lại component cũ, không còn hiển thị trong showcase.
- Method giữ details/summary native, bổ sung ví dụ thanh điệu, tách nghĩa 日 + 月 = 明 và preview ôn tập bằng HTML/SVG.
- Font Nunito Variable self-host, OFL-1.1. Ink `#34424c`, muted `#657783`, jade `#278b83`, paper `#fbfcfe`. Tranh dùng màu xanh ngọc/cam tự nhiên; không thêm gradient trang trí UI.
- Tranh có nguồn PNG và prompt riêng, được tạo bằng built-in imagegen, không lấy từ reference. Xem `ASSETS.md`.
- `.site-v2` giới hạn override cho landing; component mới dùng class riêng, có thể xem trực tiếp ở showcase. Cần cả `globals.css` và `adventure.css` khi tái sử dụng.
- Browser QA được cập nhật để decode lazy image trước khi chụp full page, không chụp placeholder thay cho tranh. Reduced motion kiểm tra lá thay vì floating word đã bỏ.

Tạo trước implementation. Stack: Next.js App Router + TypeScript strict, Tailwind CSS v4, Motion React cho reveal. CSS đảm nhiệm hover/floating; chưa cần GSAP vì không có timeline hoặc scroll choreography phức tạp. Scope: component library nội bộ với barrel export + trang showcase, chưa đóng gói npm hoặc backend học tập.

## Cấu trúc

```text
src/app/                  layout, landing page, /showcase, global styles
src/components/ui/        Button, FormInput, FormSelect, Badge, Icon, SectionHeading, ProgressBar
src/components/art/       Landscape, Sprout (SVG nguyên bản)
src/components/motion/    Reveal (Motion + reduced motion)
src/components/learning/  LevelPicker, JourneyCard, VocabularyCard, ReviewSession
src/components/sections/  SiteHeader, Hero, Journey, Method, Practice, CTA, Footer
src/components/index.ts   Public exports
src/data/                 curriculum và vocabulary mẫu độc lập
src/hooks/                useStudyProgress — lưu tiến độ demo trên máy
src/styles/tokens.css     CSS variables + Tailwind @theme
public/art/               Asset SVG tĩnh có thể dùng ngoài React
scripts/                  khảo sát và browser QA có thể chạy lại
evidence/                 chỉ phục vụ nghiên cứu / kiểm thử, không ship vào public
```

## Component contracts

| Component | Props/trách nhiệm | State và a11y |
|---|---|---|
| Button | Native button props, variant primary/secondary/ghost, size, loading | disabled thật, aria-busy, focus-visible; link dùng anchor riêng |
| FormInput | Props native của input, thêm `label`, `hint`, `error` | Tự nối nhãn và mô tả với input. Lỗi có `aria-invalid`. Focus nằm sát mép trong của ô và có hỗ trợ forced colors |
| FormSelect | Select native có nhãn liên kết tự động | Dùng chung kiểu focus của `FormInput`. Truyền `option` và giá trị qua props native |
| Badge | children, tone jade/peach/neutral | Không gán role tương tác |
| Icon | name, size, title tùy chọn | SVG nguyên bản; decorative aria-hidden mặc định |
| SectionHeading | eyebrow, title, description, align | H2 semantic |
| ProgressBar | value, max, label | role progressbar, aria-valuenow/min/max; clamp |
| Sprout | className, pose | Mascot mầm cây SVG; decorative |
| Landscape | variant valley/river/mountain, className | SVG theo viewBox; static geometry; không gắn business state |
| Reveal | children, delay, className | useReducedMotion, fade/translateY một lần; nội dung vẫn có khi JS lỗi |
| LevelPicker | value, onChange, levels | Native radio inputs, fieldset/legend, keyboard arrows |
| JourneyCard | chapter data, onStart | Không tự fetch dữ liệu; CTA có tên rõ |
| VocabularyCard | word, revealed, onReveal, showPinyin | Controlled state, chữ Hán lang=zh-CN; không tự quản lý thuật toán ôn tập |
| ReviewSession | words, onComplete | Dialog native, focus trap/Escape, hiện đáp án trước khi đánh giá, không gán nghĩa SRS thực |
| SiteHeader | links | Menu mobile có aria-expanded, đóng khi chọn link |
| Method | items | Native details/summary: keyboard, nhiều panel có thể mở |
| Practice | dữ liệu mẫu + callback | Điều khiển pinyin, lật thẻ, từ tiếp theo; feedback nghe nếu không có voice |
| Sections khác | compose các component và data | Không chứa tài nguyên hoặc logic MaruMori |

## Design tokens mới (không phải token trích từ reference)

- Màu: ink `#193d35`, muted `#60776e`, jade `#24735b`, jade-dark `#185440`, mint `#e7f0e8`, paper `#fbfcf7`, peach `#fae5d4`, terracotta `#b95639`, border `#dce5dc`, white `#ffffff`.
- Typography: system sans cho tiếng Việt; serif hệ thống cho Hán tự. Không tải font độc quyền. Body 16–18px; heading fluid clamp 36–72px; line-height body 1,7 / display 1,12.
- Spacing: 4, 8, 12, 16, 24, 32, 48, 64, 96px; container 1200px.
- Radius: control 12px, card 24px, panel 32px, pill 999px.
- Shadow: card `0 12px 36px #193d350a`; button `0 4px 0 #185440`; floating `0 12px 28px #193d3510`.
- Motion: fast 160ms, normal 240ms, reveal 550ms; ease `[.22,1,.36,1]`; floating 6–8s ease-in-out. Chỉ transform/opacity cho animation. Tắt chuyển động khi prefers-reduced-motion.
- Responsive: mobile base, 640px, 900px, 1200px. Mobile có menu thật; grid 3 → 2 → 1; viewport không có overflow ngang.

## Dữ liệu, logic và asset

`Level`/`Chapter`/`Vocabulary` có TypeScript types. Nội dung là mẫu học do dự án tự tạo; nhãn HSK chỉ là phân nhóm demo, không cam kết chương trình thi chính thức. Tiến độ lưu localStorage, không tài khoản hay đồng bộ. Review chỉ là phiên thẻ mẫu, không sao chép thuật toán SRS.

SVG nguyên bản được vẽ bằng path/shape đơn giản, palette thống nhất; không cần bitmap AI cho phong cách vector này. `ASSETS.md` ghi nguồn, quyền sử dụng và mapping component. Nếu sau này cần tranh raster chi tiết, thêm asset có provenance rõ; không lấy ảnh website tham chiếu để ship.

## Showcase và tiêu chí nghiệm thu

`/` là trang trải nghiệm học tiếng Trung. `/showcase` có từng nhóm: tokens/typography, button variants/loading/disabled, badges/icons, progress, đồ họa, level controls, journey cards, thẻ từ, details và review dialog. Dùng component thật, không bản mock nhân đôi.

Kiểm tra TypeScript và production build. Browser QA: 360/390/768/1440px không overflow; chuyển level cập nhật nội dung; lật thẻ, bật/tắt pinyin, chuyển từ; dialog focus/Escape và hoàn thành phiên cập nhật progress; reload giữ tiến độ; reduced motion; showcase render. Lưu ảnh implementation và kết quả QA trong `evidence/`. Báo cáo rõ giới hạn voice phụ thuộc trình duyệt và nội dung demo.
