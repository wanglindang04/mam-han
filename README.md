# Mầm Hán / 汉芽

Thư viện React component nội bộ cho website học tiếng Trung, lấy cảm hứng từ cách MaruMori sử dụng minh họa, hình khối mềm và hành trình học. Giao diện là **React + Vite SPA tĩnh**, viết bằng TypeScript/TSX. Thương hiệu, tranh, SVG, nội dung mẫu và logic tương tác được tạo riêng cho dự án.

Phiên bản giao diện thứ hai thay hero SVG phẳng bằng tranh riêng có chiều sâu, thay grid card trên landing bằng `JourneyScene` ảnh/chữ xen kẽ, dùng Nunito. Linh vật hiện tại là **Tiểu Hổ**: bé hổ vàng cam, tai tròn, vằn nâu, khăn đỏ và ba lô xanh; có mặt trong cả bốn tranh, navigation, footer, favicon và trạng thái hoàn thành. `JourneyCard` vẫn có trong showcase như một pattern gọn. Không sử dụng ảnh hoặc mascot của MaruMori.

## Chạy dự án

Yêu cầu Node.js 20.19+ hoặc 22.12+ (Node 24 đang dùng trên máy) và npm.

```powershell
npm install
npm run dev
```

- Trang trải nghiệm: http://127.0.0.1:3000
- Showcase tương tác: http://127.0.0.1:3000/showcase
- Build tĩnh: `npm run build` → `dist/`
- Xem thử build: `npm run preview` (hoặc `npm run start`)
- TypeScript: `npm run typecheck`

Stack: React 19, Vite 8, React Router, TypeScript strict, Tailwind v4 qua Vite plugin, Motion React. Lockfile ghi phiên bản chính xác. Cấu hình theo [Vite](https://vite.dev/guide/) và [Tailwind cho Vite](https://tailwindcss.com/docs/installation/using-vite). Không cần GSAP cho các animation hiện tại.

## Triển khai tĩnh

Upload toàn bộ **nội dung** thư mục `dist/` lên web root của hosting tĩnh. Không cần Node.js hoặc backend trên hosting. `vite preview` chỉ dùng xem thử cục bộ, không phải production server. Xem [hướng dẫn deploy Vite](https://vite.dev/guide/static-deploy.html).

Entry: `index.html` → `src/main.tsx` → `src/App.tsx`. Hai route React Router: `/` và `/showcase`; showcase được tách thành chunk tải khi cần. Build sao chép cùng SPA shell vào `dist/showcase/index.html`, nên tải lại `/showcase/` hoạt động trên server tĩnh có directory index. File `_redirects` cung cấp fallback cho hosting hỗ trợ cú pháp này; hosting Nginx có thể dùng `try_files $uri $uri/ /index.html;` nếu thêm route khác.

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

- Chọn HSK 1–6 cập nhật nội dung chapter. Tất cả CTA hiện mở cùng bộ ba từ mẫu; không phải khóa học đầy đủ ở từng cấp độ.
- Review yêu cầu xem đáp án rồi tự đánh giá. Từ chưa nhớ quay lại trong phiên; hoàn tất lưu số phiên ở localStorage `mam-han-study-v1`. Chưa có tài khoản, backend, đồng bộ hay thuật toán SRS.
- Không có thao tác ghi dữ liệu lên MaruMori trong ứng dụng. Không lưu hoặc dùng credential tham chiếu trong source.
- Phát âm dùng Web Speech API, ưu tiên voice zh-CN; nếu thiết bị thiếu giọng đọc sẽ hiện thông báo. Browser QA xác minh phản hồi UI, không xác minh âm thanh thực tế.
- Animation CSS dùng transform/opacity, Reveal dùng Motion. Reduced motion tắt floating và transition. Nội dung Reveal không bị ẩn trong HTML ban đầu.
- Ba phong cảnh hiện tại là ba tranh khác nhau, được sửa bằng built-in imagegen để cùng dùng linh vật Tiểu Hổ; nguồn `*-tiger-source.png` ở `assets/painted-source`, WebP `*-tiger.webp` ở `public/art/painted`. Prompt đầy đủ ở `public/art/painted/prompts.json`. `node scripts/prepare-painted-art.mjs` tạo lại WebP từ nguồn. SVG phong cảnh v1 giữ trong showcase để đối chiếu; `node scripts/generate-art.mjs` chỉ sinh lại bộ SVG v1.

## Kiểm thử trình duyệt

Với bản build tĩnh được phục vụ ở port 3000 (`npm run preview` hoặc HTTP server tĩnh) và Playwright CLI đã cài:

```powershell
playwright-cli -s=mam open http://127.0.0.1:3000 --browser msedge
playwright-cli -s=mam run-code --filename scripts/qa-browser.js --raw
```

Script đặt lại tiến độ demo trên origin local trước khi thử; chỉ tác động localStorage của ứng dụng này. Kiểm tra 37 assertions, chụp landing/showcase ở 1440, 768, 390 và 360 CSS px. Đã vượt qua TypeScript, production build và browser QA trên Microsoft Edge. Chưa kiểm thử Safari, Firefox, thiết bị thật hoặc audit hiệu năng/khả năng truy cập toàn diện.

Kiểm tra thêm điều hướng SPA/deep link: `playwright-cli -s=mam run-code --filename scripts/qa-spa.js --raw`. Đã đạt 8 kiểm tra; kết quả trong `evidence/spa-results.json`.
