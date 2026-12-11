# Mầm Hán / 汉芽

## Chạy lớp học có tài khoản

Yêu cầu Node.js 22.12+ (khuyến nghị 24) và PostgreSQL. Tạo `backend/.env.local` từ [mẫu](backend/.env.example), đặt `DATABASE_URL` cho Neon và dùng `sslmode=verify-full`. Có thể đặt `MIGRATION_DATABASE_URL` là endpoint trực tiếp của Neon. Giữ cấu hình ở server.

```powershell
npm ci
npm ci --prefix backend
npm run build --prefix backend
npm run db:migrate --prefix backend
npm run db:seed --prefix backend
npm start --prefix backend
```

Mở terminal khác chạy `npm run dev`. Vào `http://127.0.0.1:57100/learn` để tạo tài khoản, chọn mục tiêu mỗi ngày và học bài **Tự giới thiệu**. Mục **Cài đặt** cho phép đổi ngôn ngữ lớp học và cách hiển thị thẻ ôn. Các câu được chấm trên server, kết quả và XP lưu trong PostgreSQL. API chạy ở cổng 57200, tài liệu OpenAPI ở `http://127.0.0.1:57200/docs/openapi.json`.

Mục **Học thử 3 câu** trên landing dẫn tới `/trial`. Trình duyệt giữ phiên học thử trong 24 giờ. Đăng ký hoặc đăng nhập trên cùng trình duyệt sẽ lưu bài thử đã hoàn tất vào tài khoản.

Sau onboarding có thể chọn **Kiểm tra điểm bắt đầu** (`/placement`): 12 câu thích ứng, tự lưu và đưa gợi ý nội bộ; không phải đánh giá HSK hoặc tự mở khóa bài. Mục **Tài khoản** (`/account`) có MFA, mã dự phòng dùng một lần, email/xác minh, consent và đăng xuất các phiên khác.

Để bật MFA, tạo một khóa ngẫu nhiên 32 byte base64 rồi đặt vào `AUTH_ENCRYPTION_KEY` trong `backend/.env.local`; giữ khóa ổn định và không commit. Để gửi email, cấu hình `SMTP_URL` và `MAIL_FROM`. Khi chưa cấu hình, trang quên mật khẩu và gửi xác minh báo chưa sẵn sàng. `AUTH_REQUIRE_VERIFIED_EMAIL` và `CONSENT_REQUIRED` mặc định true trong production nếu không cấu hình rõ false. Theo yêu cầu người dùng, `ADMIN_MFA_REQUIRED` mặc định false: quản trị không bị bắt thiết lập tài khoản/MFA trước khi vào trang. MFA đã được người dùng tự bật vẫn xác thực ở bước đăng nhập.

Trang quản trị: **http://127.0.0.1:57100/admin**. Tài khoản có `Admin.Access` được đưa vào thẳng sau đăng nhập. Dashboard, người dùng/role, học liệu có review/version publish, media, map editor theo khúc tranh, hỗ trợ, audit và cấu hình: xem [hướng dẫn Admin](docs/ADMIN.md). Đăng ký công khai không tự cấp quyền quản trị.

API vẫn dùng auth Nest hiện có. Chưa chuyển sang Neon Managed Auth; connection string PostgreSQL không thay thế cấu hình dịch vụ auth. Xem [trạng thái thực tế và phần còn mở](docs/PROGRESS.md).

Production phục vụ `dist/` từ static host, proxy `/api/` tới NestJS trên cùng origin và cấu hình fallback các đường dẫn SPA về `index.html`. Đặt `WEB_ORIGIN` theo HTTPS origin công khai và chạy migration trong bước phát hành. Landing và showcase cũng chạy độc lập trên static hosting.

- [Checklist và tiến độ](docs/PROGRESS.md)
- [Hợp đồng API](docs/API.md)
- [Kế hoạch kiểm thử](docs/TEST_PLAN.md)

Thư viện React component nội bộ cho website học tiếng Trung, lấy cảm hứng từ cách MaruMori sử dụng minh họa, hình khối mềm và hành trình học. Giao diện là **React + Vite SPA tĩnh**, viết bằng TypeScript/TSX. Thương hiệu, tranh, SVG, nội dung mẫu và logic tương tác được tạo riêng cho dự án.

Phiên bản giao diện thứ hai thay hero SVG phẳng bằng tranh riêng có chiều sâu, thay grid card trên landing bằng `JourneyScene` ảnh/chữ xen kẽ, dùng Nunito. Linh vật hiện tại là **Tiểu Hổ**: bé hổ vàng cam, tai tròn, vằn nâu, khăn đỏ và ba lô xanh; có mặt trong cả bốn tranh, navigation, footer, favicon và trạng thái hoàn thành. `JourneyCard` vẫn có trong showcase như một pattern gọn. Không sử dụng ảnh hoặc mascot của MaruMori.

## Chạy landing và showcase

Yêu cầu Node.js 20.19+ hoặc 22.12+ (Node 24 đang dùng trên máy) và npm.

```powershell
npm install
npm run dev
```

- Trang trải nghiệm: http://127.0.0.1:57100
- Showcase tương tác: http://127.0.0.1:57100/showcase
- Build tĩnh: `npm run build` → `dist/`
- Xem thử build: `npm run preview` (hoặc `npm run start`)
- TypeScript: `npm run typecheck`

Stack: React 19, Vite 8, React Router, TypeScript strict, Tailwind v4 qua Vite plugin, Motion React. Lockfile ghi phiên bản chính xác. Cấu hình theo [Vite](https://vite.dev/guide/) và [Tailwind cho Vite](https://tailwindcss.com/docs/installation/using-vite). Không cần GSAP cho các animation hiện tại.

## Triển khai tĩnh

Deploy lên Vercel (frontend + API cùng một domain, Vercel Services): xem [docs/DEPLOY_VERCEL.md](docs/DEPLOY_VERCEL.md).

Hoặc upload toàn bộ **nội dung** thư mục `dist/` lên web root của hosting tĩnh. Landing và showcase tự chạy với bản build này. Khu vực lớp học dùng thêm NestJS qua proxy `/api/`. Dùng `vite preview` để xem thử cục bộ. [Hướng dẫn deploy Vite](https://vite.dev/guide/static-deploy.html).

Entry `index.html` → `src/main.tsx` → `src/App.tsx`. Build sao chép SPA shell cho các route tĩnh trong [bản đồ màn hình](docs/SCREEN_MAP.md). File `_redirects` cung cấp fallback cho route động trên hosting hỗ trợ cú pháp này. Trên Nginx có thể dùng `try_files $uri $uri/ /index.html;` cho route frontend.

Build hiện dành cho domain root `/`. Nếu cần đặt dưới subdirectory, phải chỉnh đồng bộ Vite base, router basename và đường dẫn asset. Không mở `dist/index.html` bằng `file://`; hãy dùng HTTP server tĩnh.

## Tài liệu bàn giao

- [ANALYSIS.md](ANALYSIS.md): bằng chứng DOM/CSS/runtime, tài nguyên, motion, responsive và phụ lục Adventure/Home sau đăng nhập.
- [COMPONENTS.md](COMPONENTS.md): kiến trúc viết trước implementation, contracts, tokens và ranh giới dữ liệu/logic.
- [ASSETS.md](ASSETS.md): nguồn SVG và giấy phép asset.
- [evidence/README.md](evidence/README.md): ảnh đối chiếu và kết quả browser QA.

## Sử dụng component

Barrel export: `src/components/index.ts`. Có thể import trực tiếp từ module con khi chỉ cần một component.

```tsx
import { useState } from 'react';
import { Button, LevelPicker, VocabularyCard } from '@/components';
import type { Level } from '@/data/curriculum';
import { vocabulary } from '@/data/vocabulary';

export function LearningExample() {
  const [level, setLevel] = useState<Level>(1);
  const [revealed, setRevealed] = useState(false);
  return (
    <>
      <LevelPicker value={level} onChange={setLevel} />
      <VocabularyCard
        word={vocabulary[0]}
        revealed={revealed}
        onReveal={() => setRevealed(value => !value)}
      />
      <Button onClick={() => setRevealed(true)}>Xem nghĩa</Button>
    </>
  );
}
```

Các section có CTA sử dụng `StudyProvider`; bọc provider một lần ở root của trang rồi gọi `useStudy().start(title?)`. `ReviewSession` cũng có thể dùng riêng với `open`, `onClose`, `words`, `onComplete`.

Khi chuyển sang project khác, mang theo `src/styles/tokens.css`, `src/styles/globals.css`, `src/styles/adventure.css`, `public/art`; cài `motion` nếu dùng Reveal và `@fontsource-variable/nunito` cho font. Đây chưa phải package npm đóng gói CSS tự động. Các component điều hướng dùng `react-router-dom` và cần nằm trong `BrowserRouter`.

## Hành vi và giới hạn

- Trên landing, chọn HSK 1–6 cập nhật các chặng giới thiệu. **Ôn từ mẫu** mở bộ ba thẻ từ. **Học thử 3 câu** mở bài khách, còn **Vào lớp** dẫn đến luồng học có tài khoản.
- Review mẫu trên landing yêu cầu xem đáp án rồi tự đánh giá. Từ chưa nhớ quay lại trong phiên, số phiên hoàn tất lưu ở localStorage `mam-han-study-v1`. Queue có tài khoản nằm ở `/review`, xem trạng thái SRS trong [checklist](docs/PROGRESS.md).
- Không có thao tác ghi dữ liệu lên MaruMori trong ứng dụng. Không lưu hoặc dùng credential tham chiếu trong source.
- Phát âm dùng Web Speech API, ưu tiên voice zh-CN; nếu thiết bị thiếu giọng đọc sẽ hiện thông báo. Browser QA xác minh phản hồi UI, không xác minh âm thanh thực tế.
- Animation CSS dùng transform/opacity, Reveal dùng Motion. Reduced motion tắt floating và transition. Nội dung Reveal không bị ẩn trong HTML ban đầu.
- Ba phong cảnh hiện tại là ba tranh khác nhau, được sửa bằng built-in imagegen để cùng dùng linh vật Tiểu Hổ; nguồn `*-tiger-source.png` ở `assets/painted-source`, WebP `*-tiger.webp` ở `public/art/painted`. Prompt đầy đủ ở `public/art/painted/prompts.json`. `node scripts/prepare-painted-art.mjs` tạo lại WebP từ nguồn. SVG phong cảnh v1 giữ trong showcase để đối chiếu; `node scripts/generate-art.mjs` chỉ sinh lại bộ SVG v1.

## Kiểm thử trình duyệt

Với bản build tĩnh được phục vụ ở port 57100 (`npm run preview` hoặc HTTP server tĩnh) và Playwright CLI đã cài:

```powershell
playwright-cli -s=mam open http://127.0.0.1:57100 --browser msedge
playwright-cli -s=mam run-code --filename scripts/qa-browser.js --raw
```

Script đặt lại tiến độ demo trên origin local trước khi thử; chỉ tác động localStorage của ứng dụng này. Kiểm tra 37 assertions, chụp landing/showcase ở 1440, 768, 390 và 360 CSS px. Đã vượt qua TypeScript, production build và browser QA trên Microsoft Edge. Chưa kiểm thử Safari, Firefox, thiết bị thật hoặc audit hiệu năng/khả năng truy cập toàn diện.

Kiểm tra thêm điều hướng SPA/deep link: `playwright-cli -s=mam run-code --filename scripts/qa-spa.js --raw`. Đã đạt 8 kiểm tra; kết quả trong `evidence/spa-results.json`.
