# Phân tích MaruMori — giai đoạn 1

> Điều chỉnh ứng dụng sau phản hồi: bản thiết kế đầu đã diễn giải reference quá sơ lược bằng SVG phẳng và grid card. Bản hiện tại dùng tranh tạo riêng có chiều sâu, font rounded tự host và cảnh/chữ xen kẽ. Kết quả khảo sát công nghệ bên dưới không thay đổi; bộ SVG-only và palette v1 ở phần chuyển hóa là quyết định lịch sử, đã được thay theo `COMPONENTS.md` và `ASSETS.md`.

Ngày khảo sát: 10/12/2026 (Asia/Saigon). Nguồn trực tiếp: https://marumori.io/ . Khảo sát ban đầu là trang chủ công khai. Phụ lục cuối bổ sung Adventure và Home sau khi người dùng cung cấp tài khoản; các thống kê của từng route được tách riêng.

## Phương pháp và bằng chứng

Playwright CLI có sẵn trên máy; Chrome mặc định không tồn tại nên dùng `--browser msedge`. Đọc DOM, computed styles, CSSOM, Resource Timing, Web Animations API; thử hover, accordion, cuộn và resize. Script khảo sát được lưu trong `scripts/inspect-*.js`, chạy bằng `playwright-cli -s=maru run-code --filename <file> --raw` tại thư mục gốc.

- `evidence/reference-inspection.json`: DOM summary, CSS rules, tài nguyên đã tải và keyframe thực tế.
- `evidence/reference-responsive.json`: viewport, hover trước/sau, vị trí layer trước/sau cuộn và trạng thái accordion.
- `evidence/reference-interactions.json`: đo lại sau resize, CSS variables, cấu trúc SVG, dấu hiệu từ bundle công khai.
- `evidence/landing-css.txt`, `evidence/css-motion.txt`: trích CSS phục vụ đối chiếu; CSS dùng chung có thể chứa selector của component không xuất hiện trên trang chủ.

Các file JSON do Windows PowerShell redirect có thể dùng UTF-16; đọc bằng `Get-Content -Raw | ConvertFrom-Json`. Ảnh tham chiếu chỉ là tư liệu khảo sát, không đưa vào `public/` hoặc bản triển khai.

## DOM và bố cục

```text
body > #svelte
  #landing
    navigation: brand, links đến anchor, register
    hero-wrapper > #hero: H1, typewriter, CTA, store badges, sign in
    #steps: H2 + mô tả + 8 accordion buttons/panels
    CTA minh họa
    #explore: 4 vùng nội dung, ảnh/trình bày chữ xen kẽ
    CTA minh họa
    #pricing: 3 gói + bundle bổ sung
    CTA minh họa
    #roadmap: phase, danh sách trạng thái, mở phase trước
    footer: nhóm liên kết và tải ứng dụng
```

Navigation dạng pill trắng nổi trên nội dung, bo góc lớn, shadow nhẹ. Nội dung rộng khoảng 1.200px tại viewport 1.440px. Hero desktop đặt chữ trái và tranh cắt hình hữu cơ bên phải; mobile đặt tranh phía trên chữ. Heading desktop đo được H1 60px/900, H2 48px/900, heading accordion 24px/900. Body dùng font stack `"Noto Sans Japanese", MuseoSansRounded, "Hiragino Sans GB", parts, partsF`; thứ tự trong stack không chứng minh mọi glyph đều được render bởi font đầu tiên.

CSS sử dụng custom properties và selector scope `svelte-*`, flex, absolute positioning, media queries. Không khẳng định công cụ author CSS hoặc phiên bản framework từ các utility class đơn lẻ.

## Công nghệ: kết luận có bằng chứng

| Kết luận | Bằng chứng | Giới hạn |
|---|---|---|
| SvelteKit frontend | Inline bootstrap `__sveltekit_vs0lyt`, root `#svelte`, `/_app/immutable/entry/start.BxYCekb0.js`, `app.CjJ9V1P9.js`, scoped `svelte-*` | Không xác định phiên bản cụ thể |
| Nội dung có cập nhật client | Typewriter thay text, accordion thay panel sau click | Chưa phân loại toàn bộ SSR/CSR; DOM sau tải không đủ chứng minh cấu hình server |
| Typewriter JS | DOM `.Typewriter__wrapper`/`__cursor`; chuỗi options tương ứng trong `nodes/25.qaq3wqtu.js` | Không đoán phiên bản thư viện hoặc coi giá trị mặc định trong bundle là cấu hình gọi thực tế |
| CSS animation + SVG clipping | `getAnimations()` và CSS keyframes thay đổi thuộc tính `d`; SVG `clipPath` dùng objectBoundingBox | Không cần giả định GSAP/Canvas để giải thích hình ảnh này |

Không tìm thấy chuỗi `gsap`, `lottie`, `parallax` trong các JS bundle được kiểm tra. Đây chỉ là kết quả tìm kiếm, không chứng minh thư viện không tồn tại ở route khác.

## Render và tài nguyên đồ họa

Ở lần chụp đầu: 115 inline SVG, 0 canvas, 0 video. SVG đảm nhiệm icon, hình clip và các khối vector. Minh họa chính dùng `background-image` với ảnh raster bên trong các layer clip-path. Không thấy bằng chứng WebGL trong DOM quan sát được; không gọi thử `getContext()` để tránh làm thay đổi nội dung.

Resource Timing tại lần khảo sát đầu ghi nhận 27 request PNG, 4 JPG, 5 WOFF, 1 WOFF2, 35 CSS, 88 JS, 3 JSON và 1 ICO. Đây là số request tại thời điểm ghi nhận, có thể bao gồm trùng lặp; không phải toàn bộ kho asset của website. Không thấy GIF/APNG đã xác minh, WebM, MP4 hoặc Lottie JSON. Các JSON quan sát được là `/_app/version.json`, không phải animation.

| Nhóm | Ví dụ quan sát | Công dụng |
|---|---|---|
| Logo | `/images/logo.png`, 300×265 | Nhận diện, không được sử dụng lại |
| Hero | `/images/header-region-1.jpg` | Background illustration, crop trong blob |
| Vùng học | `/region-1.png` … `/region-4.png` | Tranh cho từng vùng |
| Achievement | `/images/achievement/*.png`, thường 300×300 | Icon tính năng |
| CTA | `/images/landing/n4-cta.png` 972×516, mobile 1501×501 | Art direction riêng mobile/desktop |
| Gói học | `/images/billing/{monthly,yearly,lifetime,kitsun}.png`, 300×300 | Minh họa pricing |
| Font | MuseoSansRounded 300/500/700/900/1000 WOFF; NotoSansJP WOFF2 | Không sao chép file font khi chưa có giấy phép |

## Animation và tương tác

| Hiệu ứng | Thuộc tính / thời gian có bằng chứng | Nhận xét |
|---|---|---|
| Con trỏ typewriter | `Typewriter-cursor`, 1s, infinite, delay 0; opacity 0 → 1 → 0 ở 0/50/100%; CSS easing `ease` | Text do JS thay đổi, không phải video |
| Blob vùng khám phá | `svelte-1oe8303-adventure-animation`; path `d` morph 0/50/100%; 10s ease-in-out; các lớp khai báo 13s và 7s; delay 0, infinite | Animation `d` có thể cần paint; không phải mọi chuyển động đều chỉ dùng compositor |
| Layer blob | Lớp nền xoay khoảng −7°/+10°, dịch 0,5rem, opacity 0,2 | Tạo chiều sâu bằng layer, không tự chứng minh parallax |
| CTA hover | Trước/sau vẫn `transform:none`; gradient chuyển từ (33,126,222)/(122,178,235) sang (55,139,225)/(144,191,238); transition 0,3s; shadow không đổi | Không mô tả nút này là nhấc lên khi bằng chứng không cho thấy |
| Nav hover | Selector hover đổi text sang `--dark`; transition token `all .3s cubic-bezier(.4,0,.2,1)` | Focus/hover cần được thiết kế lại cho thư viện riêng |
| Accordion | Button thứ hai mở nội dung tương ứng, ảnh chụp `reference-steps-expanded.png`; CSS ảnh transition .3s | Mẫu animation ngay sau click bị lẫn transition resize 1s; chưa đủ để gán easing/duration riêng cho panel |
| Scroll/parallax | Cuộn 450px: desktop blob top −173,98 → −623,98; transform/background-position không đổi | Di chuyển đúng lượng cuộn thông thường; chưa thấy scroll-linked parallax trong layer đã đo |

Không lấy thời gian gõ mặc định `pauseFor:1500` trong source làm thời gian dừng thực tế của từng từ. Không khẳng định delay stagger khi chưa đo được. Animation trang mới sẽ dùng transform/opacity, tự đặt timing và hỗ trợ reduced motion.

## Responsive

Đã thử 1.440×1.000, 768×1.024, 390×844 và 360×800 (CSS pixel). Media query tìm thấy các mốc 48em, 64em, 85.375em, 120em và breakpoint riêng 700/820px cho phần tính năng.

- Desktop: hero hai vùng, H1 60px; nav pill có đủ nhãn; khám phá xếp ảnh/chữ xen kẽ.
- 768px: H1 32,4px; các bố cục thu hẹp. Trong phiên resize, document.scrollWidth đo được 883px, lớn hơn viewport; ghi nhận như vấn đề overflow của trạng thái khảo sát, không kết luận mọi thiết bị đều gặp.
- 390px: H1 32,4px, tranh nằm trên, chữ căn giữa; nav ẩn tên thương hiệu và liên kết Explore sau cập nhật client; pricing/khám phá chuyển dọc. Store badges nằm dọc và lệch trái trong ảnh chụp.
- 360px: H1 32,4px, nav rút gọn tương tự. ScrollWidth đo được 360px.
- Lần đo đầu ngay sau resize có nhãn Explore/Register vượt biên; đo lại sau chờ cho thấy Explore đã được bỏ khỏi DOM. Không dùng mẫu quá độ đó làm kết luận cuối về mobile.
- Desktop sau chuỗi resize đo scrollWidth 1656px; bản mới phải kiểm tra overflow riêng, không sao chép lỗi này.

## Ảnh đối chiếu

Trong `evidence/`: `reference-desktop-{hero,steps,explore,pricing,roadmap,footer,full}.png`; `reference-mobile-{hero,steps,explore,pricing,roadmap,full}.png`; tablet/small có hero và full; thêm `reference-steps-expanded.png`. Ảnh section có thể chứa thanh nav nổi tại vị trí chụp. Ảnh full dài nên nên mở ảnh section khi so sánh.

## Chuyển hóa sang sản phẩm tiếng Trung

Giữ nguyên tắc: minh họa dẫn chuyện, khối mềm, typography rõ, CTA rõ và từng chặng học. Thiết kế riêng thương hiệu **Mầm Hán / 汉芽**, màu jade + giấy sáng + điểm nhấn đất nung; không dùng mascot gấu trúc đỏ, logo, tranh, font trả phí, bài học, thuật toán SRS hoặc dữ liệu của MaruMori. Tạo SVG nguyên bản cho núi, tre, đình trà, đèn lồng và linh vật mầm cây; không dùng emoji hoặc gradient trang trí. Báo cáo này hoàn thành trước khi bắt đầu mã ứng dụng; kiến trúc nằm trong `COMPONENTS.md`.

## Phụ lục: khảo sát có đăng nhập

Bổ sung sau khi người dùng cung cấp quyền truy cập trong cuộc trò chuyện. Chỉ mở `/adventure` và `/home`, không thực hiện bài học, đánh giá thẻ, thay đổi cài đặt hay tiến độ. Không lưu credential, cookie hoặc nội dung API tài khoản vào repository. Nav chứa avatar được che trong ảnh Adventure. Không chụp Home vì có thể hiển thị lịch sử cá nhân.

### Adventure Overworld

`evidence/reference-authenticated.json` và `reference-auth-render.json` ghi bằng chứng. `reference-adventure-desktop.png` (1440×1000) và `reference-adventure-mobile.png` (390×844) ghi giao diện bản đồ.

- Quan sát 1 canvas, 20 inline SVG, 0 video. Canvas nội tại 3840×2177, nằm trong `.scroll-content.svelte-y64p9m`; các lớp cloud và mũi tên là DOM sibling chứ không phải nội dung Canvas.
- Instrument `HTMLCanvasElement.prototype.getContext` trước tải trang, gọi nguyên hàm gốc và chỉ ghi loại context/kích thước: trang yêu cầu **`2d`**, nhận context thành công. Đây là bằng chứng Canvas 2D trên route khảo sát; không có yêu cầu `webgl`/`webgl2` trong lần tải này.
- Ảnh bản đồ `/grammar-assets/overworld/overworld.jpg` 3840×2177; mũi tên `/grammar-assets/overworld-arrow.png` 150×251; layer mây PNG `/grammar-assets/overworld/images/img_0.png`, `img_1.png`, `img_2.png`, `img_3.png`, `img_5.png`. Không sao chép các asset này.
- Mũi tên animation 2s infinite, delay 0; keyframes transform `scale(1) translateY(-64px)` → `scale(1.1) translateY(32px)` → ban đầu, easing trong keyframe `cubic-bezier(.165,.84,.44,1)`.
- Các cloud animation 20s hoặc 30s, linear, infinite, delay 0; một số `direction:reverse`. Keyframes translateX 0 → 50% → 0. Đây là chuyển động tuần hoàn, chưa chứng minh parallax gắn với scroll.
- Pulse 2s thay đổi box-shadow; không nên sao chép cách animate paint này vào thư viện mới.
- Không tìm thấy dấu hiệu Lottie, Pixi, Phaser, CreateJS hoặc renderer tương ứng trong bundle đã quét. Chỉ kết luận Canvas 2D, không gán engine khi chưa đủ bằng chứng. Chưa instrument từng `drawImage`, nên không mô tả pipeline vẽ sâu hơn quan sát được.
- Navigation ứng dụng có Home, Adventure, Study Lists, Resources và dictionary search; khác landing page. Bản đồ chiếm viewport với HUD riêng. Mobile giữ bản đồ là vùng tương tác rộng, không biến toàn cảnh thành danh sách card.

### Home dashboard

Quan sát 0 canvas, 36 inline SVG, 0 video. Có ảnh thành tích, balloon illustration 400×280, `maru_progress_walk.png` 162×64 và island card 347×355. Chỉ từ kích thước ảnh không kết luận đây là sprite animation. Nhóm component có thể mở rộng sau này: StudySummary, ReviewQueue, RecentStudyList, AchievementCard, LearningMapViewport. Chưa triển khai các luồng tài khoản hoặc sao chép dữ liệu học của website.

### Ảnh hưởng đến kiến trúc hiện tại

Landing và thư viện hiện tại chỉ cần SVG/HTML; không thêm Canvas/WebGL chỉ vì reference có Canvas trong bản đồ. Những API component nhận dữ liệu qua props để có thể bổ sung dashboard/map về sau. Phiên học thử là logic độc lập và chỉ lưu trên thiết bị; các nút mở chương ở cấp độ khác nhau vẫn dùng bộ từ minh họa được ghi rõ trong showcase, chưa phải khóa học đầy đủ theo HSK.
