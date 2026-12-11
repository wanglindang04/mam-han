# Design System V2 — "Đảo phiêu lưu" (Bright Adventure)

Tham chiếu tinh thần (không sao chép tài nguyên): MaruMori — nền sáng lạnh, chữ xám đá, xanh da trời làm màu hành động, tiêu đề font tròn rất đậm, tranh rực rỡ đặt trong khung "giọt nước" hữu cơ, mỗi vùng đất một màu riêng, linh vật dạng sticker xuất hiện ở mọi trạng thái. Không dùng tông kem/giấy dó/đỏ đất và không dùng font có chân.

## Màu (khai báo trong `src/styles/tokens.css`)

| Token | Giá trị | Dùng cho |
|---|---|---|
| `--color-paper` | `#f7f9fc` | Nền trang |
| `--color-surface` | `#ffffff` | Thẻ, panel, dialog |
| `--color-ink` | `#2f3a45` | Chữ chính, tiêu đề |
| `--color-muted` | `#7d8896` | Mô tả, chú thích |
| `--color-faint` | `#a9b3c1` | Phụ đề kiểu "Learn to make fire" của Maru |
| `--color-line` | `#e4e9f0` | Viền, phân cách |
| `--color-primary` | `#2f80ed` | Nút chính, link, focus |
| `--color-primary-2` | `#5aa9f0` | Điểm cuối gradient nút chính |
| `--color-primary-dark` | `#1f66c9` | Hover/active |
| `--color-primary-soft` | `#e8f2fe` | Nền nhấn nhẹ |
| `--color-sun` | `#ffb938` | Vùng HSK1, XP, ngôi sao |
| `--color-leaf` | `#3fbf7f` | Đúng, hoàn thành, vùng HSK2 |
| `--color-sea` | `#22b5b0` | Vùng HSK3, nghe/âm thanh |
| `--color-plum` | `#8b6cf0` | Vùng HSK4, thành tựu |
| `--color-coral` | `#ff6b5e` | Sai, cảnh báo, chuỗi ngày, vùng HSK5 |
| `--color-rose` | `#f06292` | Vùng HSK6 |

Mỗi màu vùng có bản `-soft` (nền nhạt ~10%). Token cũ (`--color-jade`, `--color-mint`, `--color-peach`, `--color-terracotta`) được trỏ sang màu mới để code cũ đổi theo. Code mới phải dùng tên mới.

## Chữ

- Tiêu đề: `--font-display` = **M PLUS Rounded 1c** 800 (chỉ nạp subset latin, latin-ext, vietnamese). Letter-spacing −0.01em, line-height 1.15.
- Nội dung và UI: `--font-sans` = **Nunito Variable** 400–800.
- Chữ Hán: `--font-hanzi` (Noto Sans/Serif SC, PingFang, Microsoft YaHei). Mọi phần tử có `lang="zh-CN"` phải dùng font này, đủ lớn (thẻ ≥ 2.5rem, trong câu ≥ 1.15em). Không dùng font Khải hay thư pháp cho chữ người học cần nhận diện.
- Pinyin: Nunito 700, màu `--color-primary` hoặc màu vùng, có đủ dấu thanh.
- Thang cỡ chữ: 0.8 / 0.9 / 1 / 1.125 / 1.375 / 1.75 / 2.25 / 3 / 3.75rem.

## Hình khối

- Bo góc: control `0.7rem`, card `1rem`, panel `1.25rem`, viên thuốc chỉ dùng cho chip/tag.
- Bóng: `--shadow-card: 0 8px 24px rgb(31 56 92 / 0.08)`, `--shadow-float: 0 16px 40px rgb(31 56 92 / 0.14)`. Không dùng bóng màu nâu/ấm.
- **Khung giọt nước** (`.blob-frame`): ảnh trong `border-radius` hữu cơ (`62% 38% 55% 45% / 48% 58% 42% 52%`), phía sau có một blob cùng hình lệch 10–14px, tô bằng màu vùng ở độ mờ 25%.
- **Sticker linh vật** (`<Sticker pose=… />`): Tiểu Hổ nền trong suốt đặt trên hình thoi nhạt (`--color-primary-soft` hoặc màu vùng `-soft`). Dùng cho empty state, loading, kết quả, lỗi, onboarding, đăng nhập.
- **Tranh spot** (`<Spot name=… />`): đồ vật minh họa nhỏ (đèn lồng, ấn triện, chìa khóa, khiên ngọc…) thay cho icon trong thẻ. Đặt ở góc thẻ, được phép tràn mép để tạo lớp.
- Banner CTA: mảng nền `--color-primary-soft` không viền, tranh tràn từ phải với mép cong.

## Component

- **Nút**: chính = nền đặc `--color-primary` (không gradient), chữ trắng 800, bo 0.7rem, mép dưới đậm `0 3px 0 --color-primary-dark` để có cảm giác bấm được, hover nhấc 1px. Phụ = nền trắng viền `--color-line`, chữ `--color-primary`. Ghost = chữ `--color-primary`. Nguy hiểm = `--color-coral`.
- **Tag/Badge**: viên thuốc chữ hoa nhỏ 0.72rem 800, nền màu đậm chữ trắng (như "MOST POPULAR") hoặc nền `-soft` chữ màu.
- **Input**: nền trắng, viền 1.5px `--color-line`, focus viền `--color-primary` + vòng `--color-primary-soft` 4px.
- **Tiến độ**: rãnh `--color-line`, thanh gradient màu vùng, bo tròn, cao 10px.
- **Accordion** kiểu Maru: số thứ tự trong vòng tròn xám nhạt, mở ra thì vòng xanh.
- **Thanh menu**: trang chủ và khu học viên dùng chung một kiểu — viên thuốc trắng 94% nổi giữa trang (bo 999px, bóng `0 10px 30px`), thương hiệu hổ trong vòng vàng nhạt, link chữ thuần màu `--color-muted` 700; mục đang mở / hover chỉ đổi sang `--color-primary`, không nền, không gạch, không icon. Mobile khu học viên: thanh tab dưới đáy có icon vẽ.
- **Icon**: icon mang nghĩa (hành trình, ôn tập, cài đặt, tài khoản, làng, XP, bài học, khóa, hoàn thành, âm thanh, bảng tiến độ, thời gian) dùng `<PaintedIcon>` (tranh Codex, `public/art/icons/icon-*.webp`). Ký hiệu thao tác (×, +, −, menu, play, mũi tên, định vị) vẫn là SVG `<Icon>`.
- Trạng thái đúng/sai: tô cả ô bằng nền `-soft` của leaf/coral, kèm biểu tượng ✓/✗ và sticker cheer/think. Không đổi màu viền.

## Chuyển động

Dùng `motion/react`. Vào trang: fade + trượt 12px, 240ms. Sticker nhún nhẹ (bob 4s). Thưởng: bật lò xo (spring stiffness 300). Tôn trọng `prefers-reduced-motion`.

## Asset

Sticker: `public/art/stickers/tiger-{wave,read,cheer,think,sleep,write,map,shield,lantern}.webp`. Cảnh: `public/art/scenes/*.webp`, bản đồ hành trình ghép từ các khúc tranh vẽ liền `public/art/world/chunk-*.webp` (1536×1024, mép trên/dưới khớp nhau; tọa độ bãi dừng trong `src/features/learning/journey-chunks.json`; node `node-{open,done,locked,glow}.webp`, biển gỗ `sign-plank.webp`), icon `public/art/icons/*.webp`, tranh cũ `public/art/painted/*`. Prompt gốc ở `assets/source/*/prompts.json`. Xuất ảnh: `node scripts/prepare-landing-art.mjs`.

## Thẻ và bề mặt — quy tắc bắt buộc (V2.1)

Thẻ bo góc có viền màu là dấu hiệu "AI làm" kinh điển. Áp dụng theo `.agents/skills/frontend-design` (better-web-ui), mục *surface separation* và *ai slop detection*.

**Cấm**
- Viền màu ở bất kỳ cạnh nào (`border-top/left: 4px solid màu`), dải màu/"mũ màu" trên đầu thẻ, vạch màu bằng `::before`, vòng màu bao quanh thẻ được chọn.
- Gradient làm trang trí (nút, nền thẻ, chữ). Ảnh minh họa và nền trang có thể có ánh sáng dịu, nhưng component không dùng gradient.
- Lưới thẻ giống hệt nhau kiểu icon tròn + tiêu đề + đoạn văn. Thẻ lồng trong thẻ. Bọc mọi section vào thẻ.
- Con số lớn + nhãn nhỏ + gradient (metric hero) khi con số không phải thông tin chính.

**Hệ độ nổi (elevation)**
- L0 — nền trang `--color-paper`. Nhóm nội dung bằng khoảng trắng và tiêu đề, không cần khung.
- L1 — `.raised`: nền trắng, không viền, bóng `--shadow-raised`. Dùng cho thứ có thể bấm hoặc là một khối nội dung độc lập.
- L1 tô màu — `.tile` + `data-tone="sun|leaf|sea|plum|coral|rose|primary"`: cả bề mặt tô `-soft`, không viền, không bóng. Dùng có chủ đích để phân nhóm theo chủ đề; trong một màn chỉ một nhóm tile.
- L2 — dialog, popover, sheet: `--shadow-float`.
- Đường phân cách trung tính `--color-line` chỉ dùng giữa các dòng của danh sách.

**Màu chủ đề được thể hiện bằng**: tranh spot hoặc sticker, nền tile `-soft`, màu chữ của nhãn nhỏ, tag nền đặc. Không bằng viền.

**Trạng thái**: chọn = nền `--color-primary-soft` + dấu ✓ + chữ đậm màu primary. Hover = nhấc nhẹ và bóng rõ hơn. Focus bàn phím = `outline` (bắt buộc giữ để truy cập được). Ô đáp án dạng game được giữ mép dưới 3D màu trung tính `#d5dde7`.

**Bố cục**: ưu tiên một thẻ chính lớn + các mục phụ nhỏ hơn hoặc dạng dòng; đa dạng kích thước; căn trái nhiều hơn căn giữa.
