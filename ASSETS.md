# Đồ họa Mầm Hán — giai đoạn 4

Phiên bản 2 dùng tranh raster được tạo riêng bằng **built-in imagegen** và SVG tự viết cho icon/đồ họa đơn giản. Không sử dụng tranh, font hoặc SVG của MaruMori. Các ảnh `evidence/reference-*.png` chỉ là tư liệu nghiên cứu, không nằm trong tài nguyên ứng dụng. Bộ SVG v1 bên dưới được giữ để đối chiếu, không còn là minh họa chính của landing.

## Bộ tranh hiện tại

| Asset | Nội dung | Nơi sử dụng |
|---|---|---|
| `public/art/painted/hero-tiger.webp` | Tiểu hổ đọc sách trên cành cây, núi đá vôi và sông xanh | Hero |
| `public/art/painted/valley-tiger.webp` | Tiểu hổ trước trường học giữa rừng tre | JourneyScene, JourneyCard |
| `public/art/painted/river-tiger.webp` | Tiểu hổ ngồi thuyền dưới cầu đèn lồng | JourneyScene, JourneyCard, CTA |
| `public/art/painted/mountain-tiger.webp` | Tiểu hổ khám phá đường núi, đình trà và thác | JourneyScene, JourneyCard |
| `public/art/painted/login-study.webp` | Tiểu Hổ thắp đèn ở góc đọc sách lúc trời mưa | Đăng nhập |
| `public/art/painted/register-welcome.webp` | Tiểu Hổ chào người mới ở cổng vòm dưới tán hoa | Đăng ký |
| `public/art/painted/onboarding-goals.webp` | Tiểu Hổ trải bản đồ, cạnh la bàn và túi hành trang | Mục tiêu học |
| `public/art/painted/learn-journey.webp` | Tiểu Hổ đi qua làng học ven hồ, nhìn từ trên cao | Tranh tham chiếu cho bản đồ |
| `public/art/painted/world-valley-print.webp`, `world-valley-print-960.webp` | Tranh Làng Khởi Nguyên theo nét in khắc gỗ | Tham chiếu phong cách cho asset rời |
| `public/art/world/water.webp` | Nền nước xanh xám, gợn sóng nét mực | Lớp nền bản đồ |
| `public/art/world/{bank,gate,school,bridge,shore}.webp` | Bãi đất, cổng, lớp học, cầu, đá và lau sậy | Các cảnh vật trong suốt đặt riêng trên bản đồ |
| `src/components/art/TigerMark.tsx` | Biểu tượng đầu tiểu hổ SVG tự viết | Navigation, footer, review success, showcase |
| `public/icon.svg` | Favicon tiểu hổ theo cùng thiết kế SVG | Browser tab |

Nguồn PNG `*-tiger-source.png` giữ ở `assets/painted-source/`; không ship các file PNG lớn qua public. WebP hiện khoảng 309–361 KiB mỗi ảnh. Hero tải ưu tiên cao; các cảnh bên dưới lazy load. `PaintedScene` tách raster khỏi hình cắt và layout; React/CSS dựng khung hữu cơ, layer nền và lá chuyển động. Tên file mới tránh dùng cache ảnh linh vật cũ sau triển khai.

Prompt và chế độ tạo được ghi đầy đủ tại `public/art/painted/prompts.json`. Dùng **built-in imagegen, chế độ edit**: chỉ thay nhân vật bằng tiểu hổ, giữ bối cảnh, góc nhìn và chất liệu gouache của tranh dự án. Hero được sửa trước để làm mẫu nhân vật cho ba tranh còn lại. Đặc điểm chung: lông vàng cam, vằn nâu sẫm, tai tròn, mõm kem, khăn đỏ và túi xanh; cảnh sông giữ áo xanh của người du hành. Không dùng ảnh MaruMori làm input. Bộ thỏ trước đây được lưu trong lịch sử Git tại commit `5b631c9`, đã gỡ khỏi public và nguồn hiện tại. Các tranh là output AI tạo cho dự án; giấy phép MIT dành cho SVG tự viết bên dưới không được dùng để tuyên bố quyền độc quyền đối với tranh sinh.

Font **Nunito Variable** được self-host qua package `@fontsource-variable/nunito`, SIL Open Font License 1.1. Bản giấy phép nằm trong `node_modules/@fontsource-variable/nunito/LICENSE`. Không có request đến Google Fonts từ trình duyệt.

Bốn tranh lớp học được sinh bằng **built-in imagegen** từ tranh Tiểu Hổ của dự án dùng làm tham chiếu nhân vật và chất liệu. [Manifest nguồn và prompt](assets/painted-source/academy-prompts.json) ghi chi tiết từng cảnh. Chạy `node scripts/prepare-painted-art.mjs` để dựng lại bản WebP từ nguồn PNG. Ba tranh cạnh form chỉ tải trên desktop.

Bản đồ ghép nền nước và năm asset rời, tạo bằng **built-in imagegen** theo nét in khắc gỗ. [Nguồn PNG và prompt](assets/world-source/prompts.json) nằm cùng thư mục. Chạy `node scripts/prepare-world-art.mjs` để dựng WebP. [Layout JSON](src/features/learning/world-map-layout.json) lưu vị trí cảnh vật, trạm và điểm uốn đường. Canvas vẽ đường nối các bài có trong API, còn nút HTML mở bài. [Prompt tranh tham chiếu](assets/painted-source/world-valley-print-prompt.json) và [tranh đầu tiên](assets/painted-source/world-valley-prompt.json) được lưu riêng.

## Bộ SVG phiên bản đầu

| Asset | Component | Nguồn và quyền |
|---|---|---|
| `public/art/valley.svg` | Landscape valley, Hero, JourneyCard | Vector nguyên bản được tạo trong dự án |
| `public/art/river.svg` | Landscape river, JourneyCard | Biến thể palette của tranh nguyên bản |
| `public/art/mountain.svg` | Landscape mountain, JourneyCard | Biến thể palette của tranh nguyên bản |
| `public/art/sprout.svg` | Sprout (component cũ, không xuất hiện trong trang hiện tại) | Linh vật mầm cây nguyên bản của bản v1 |
| `src/components/ui/Icon.tsx` | 15 UI icons | Các path/shape tự viết, không dựa trên bộ icon trả phí |

Các SVG nguyên bản trong `public/` và path icon nêu trên được cung cấp theo giấy phép MIT tại `LICENSE-ASSETS.txt`. Không áp dụng giấy phép này cho ảnh khảo sát hoặc tài nguyên của bên thứ ba được nhắc trong báo cáo. Không khẳng định quyền độc quyền đối với hình học đơn giản.

Chạy `node scripts/generate-art.mjs` để sinh lại 4 asset illustration. Geometry được giữ chung nhằm thống nhất phong cách; ba cảnh hiện là biến thể màu, không phải ba tranh hoàn toàn khác nhau. Màu phẳng, không gradient, emoji, CDN, bitmap nhúng hoặc tài nguyên mạng.

SVG dùng viewBox để scale; thông qua img để tái sử dụng và cache. Asset có title/desc; component decorative dùng alt rỗng. Những mô tả SVG-only ở đây áp dụng cho bộ v1. Ở bản hiện tại, scene có alt mô tả; hero decorative được ẩn khỏi accessibility tree. Chuyển động lá/reveal dùng transform/opacity, hỗ trợ prefers-reduced-motion.
