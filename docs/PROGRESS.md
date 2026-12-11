# Tiến độ triển khai

Đánh dấu từng tác vụ sau khi kiểm chứng. Phạm vi nghiệm thu và thứ tự triển khai theo [spec](../HanziWorld_Product_Spec.md).

## Illustration assets — 2026-12-11

- [x] Generated eight original Tiểu Hổ sticker poses and two daylight scenes with built-in image_gen, using both supplied character references; saved PNGs and dated final prompts in `assets/source/stickers/` and `assets/source/scenes/`. Visually reviewed all ten for character identity, intended pose/composition, and absence of writing. No application source code changed.
- [x] Verified all ten saved PNGs open successfully and recorded pixel sizes and fidelity notes in the two `prompts.json` manifests. Hero is 1536×1024; raw stickers are 1254×1254; raw banner is 1774×887.
- [ ] Exact export requirements remain: stickers 1024×1024 with more padding and flat #00FF00 background; banner 1536×768. Generator returned near-green rather than exact chroma green. Mechanical export processing awaits user response. Muted moss satchel and jade props deliberately retained for identity and requested props. These source assets are for subsequent export/integration; no UI/browser validation applies to this asset-only delivery.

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
- [x] SEC-01, RBAC-01 — MFA TOTP, secret mã hóa AES-GCM, chống dùng lại mã, 8 mã dự phòng băm dùng một lần. Bật MFA thu hồi phiên khác, quản trị cần session đã xác thực MFA khi policy bắt buộc được bật (mặc định tắt theo chỉ đạo mới); không cho quản trị tắt MFA khi policy đang bật.
- [x] ONB-01, PRIV-01 (phạm vi consent) — Đăng ký có chấp nhận thông báo dữ liệu, lưu version/thời gian ở server; trang tài khoản hiển thị consent, email và session, có thao tác thu hồi phiên khác. Chính sách privacy đầy đủ/export/delete ở M5.
- [ ] ONB-01 — Cấu hình SMTP và kiểm tra gửi/nhận email thật trước production. Người dùng xác nhận chưa có SMTP, giữ trạng thái chưa sẵn sàng. Chính sách xác minh và consent mặc định được ép trong production nếu không tắt rõ ràng.
- [x] ONB-01 — Học thử 3 câu, lưu từng đáp án, chấm trên server và gộp phiên đã hoàn tất vào tài khoản. Retry hoặc claim đồng thời không nhân bản attempt hay XP (AC01–02).
- [x] ONB-01 — Bài đầu vào 12 câu điều chỉnh theo kỹ năng, bank snapshot 24 câu original-demo, đáp án chấm ở server; resume, ownership và retry an toàn. Gợi ý nền tảng/ôn nền tảng với confidence hạn chế, chỉ rõ chưa đánh giá nghe/nói/viết; không gán cấp HSK, mở khóa hoặc thưởng XP.

- [x] Redesign giao diện học viên "Đảo phiêu lưu" — Design System V2/V2.1 (`docs/DESIGN_SYSTEM_V2.md`): nền sáng, màu theo vùng, font tiêu đề M PLUS Rounded 1c 800 + Nunito; thẻ không viền màu/sọc/gradient, nổi bằng bóng (`.raised`, `.tile`), nút đặc có cạnh 3D. Áp dụng cho landing, đăng nhập/đăng ký/khôi phục, học thử, hành trình + bảng tiến độ, bài học/kết quả, ôn tập, mục tiêu học (thẻ chọn là nhóm radio thật, bỏ ô select trùng), kiểm tra đầu vào, cài đặt, tài khoản, showcase, 404. Tranh mới đặt Codex image_gen: 9 sticker Tiểu Hổ, 20 spot vật thể, cảnh `hero-day`, `cta-banner` (nguồn + prompt ở `assets/source/{stickers,spots,scenes}/prompts.json`, xuất WebP bằng `node scripts/prepare-landing-art.mjs`). Đã cài bộ skill better-web-ui (`.agents/skills`). Playwright Edge: qa-browser 43, qa-spa 8, qa-trial 8, qa-world 17, qa-learning 24, qa-account 13 đạt. Còn lại: admin chỉ dọn viền màu, chưa redesign và chưa chạy `qa-admin.js` (cần fixture admin riêng); chuỗi ngày/ấn triện trên landing là minh họa, chưa nối dữ liệu thật.
- [x] Bản đồ hành trình vẽ lại + menu + icon — bản đồ "Làng Khởi Nguyên" là một tranh Codex vẽ liền (`public/art/world/village-map.webp`, nguồn/prompt/tọa độ 6 bãi dừng ở `assets/source/world/prompts.json`), trạm đặt đúng bãi đất trên lối đi vẽ sẵn, bỏ cách ghép mảnh đảo/cầu và đường vẽ canvas. Layout có thêm trường `background` (schema admin chấp nhận `village-map`); bố cục cũ đã lưu trong DB (không có `background`) tự quay về bố cục mặc định. Thanh menu khu học viên dùng đúng kiểu viên thuốc của trang chủ; mobile giữ thanh tab dưới đáy. 12 icon vẽ tay (`public/art/icons`, `<PaintedIcon>`) thay icon SVG mang nghĩa; ký hiệu thao tác vẫn là SVG. Playwright Edge: qa-browser 43, qa-spa 8, qa-trial 8, qa-world 17 (kiểm tra mới: tranh nền 1536×1024, màu biển khớp mép tranh, mỗi trạm nằm trên bãi cát), qa-learning 24, qa-account 13 đạt. Còn lại: bản đồ mới có 6 bãi dừng nhưng mới có 2 bài; bài thứ 7 trở đi cần thêm vùng/tranh mới.
- [x] Bản đồ hành trình cuộn dọc vô hạn — thay tranh đảo cố định bằng các "khúc" tranh vẽ liền 1536×1024 (`chunk-start`, `bamboo`, `stream`, `teahouse`, `pagoda`, `mist`), mỗi khúc 3 bãi dừng; lối đi, cảnh vật, đổ bóng nằm trong tranh nên có chiều sâu. Mép trên/dưới mọi khúc khớp nhau (dải cỏ + lối đi giữa), khúc sau chồng 220px lên khúc trước và tan dần. Số khúc tính theo số bài (`journey-path.ts`), khúc giữa lặp vòng và lật ngang ở vòng lẻ, kết thúc bằng khúc sương "còn tiếp". Node là bệ đá vẽ tay 3 trạng thái + biển gỗ cho tên bài, Tiểu Hổ đứng cạnh trạm đang học, cành đào tiền cảnh parallax. Tọa độ bãi dừng: `src/features/learning/journey-chunks.json` (nguồn `assets/source/world/chunks.json`, prompt trong `prompts.json`). Bỏ zoom/kéo ngang; nút định vị cuộn về trạm hiện tại. Playwright Edge: qa-world 16 (khúc chồng tan mép, mỗi node nằm trên bãi cát của khúc), qa-browser 43, qa-spa 8, qa-trial 8, qa-learning 24, qa-account 13 đạt. Còn lại: trang học viên không còn dùng tọa độ trạm do admin chỉnh (`/admin/map`) — cần thiết kế lại trình chỉnh bản đồ theo khúc; mới có một bộ khúc cho Làng Khởi Nguyên, vùng mới cần bộ khúc riêng.

## Lát cắt đầu tiên — Tự giới thiệu

- [x] SEED-02, CUR-01/03, LES-01/02 — Hai bài demo, danh sách node, mở khóa và tiếp tục attempt đã ghim version (AC09, AC13).
- [x] E05, E08, EX-02/03 — MCQ và nhập Pinyin, tách đáp án, chấm server, hỗ trợ IME (AC15–16, AC18).
- [x] SEC-02, GAME-01, SRS-01, UI-03 — Chốt kết quả một lần, lưu tiến độ, nhận XP và xem thẻ đến hạn (AC10–11, AC14, AC45).

## M1 — Content

- [x] CMS-01/02/04, UI-05, RBAC-01 — Admin shell tham khảo Hydrogen/Isomorphic, dashboard dữ liệu thật, users/roles, 7 loại catalog, draft/revision/review độc lập/publish/schedule/retire, history/diff và nhận xét duyệt. Lesson publish nối vào engine và giữ version/title/rubric của attempt cũ.
- [x] CMS-03 (phạm vi JSON/CSV) — Dry-run và commit tối đa 10 dòng, phát hiện trùng, idempotency, export trang hiện tại chống formula injection; không ghi đè published.
- [x] CMS-02, MAP-01 — Media ảnh 2 MB kiểm tra/re-encode/private preview, bảo vệ tham chiếu; support/content-issue/moderation cases; cấu hình đăng ký/học thử có hiệu lực thật; audit chỉ đọc.
- [x] MAP-01, UI-05 — Nối lại map editor theo khúc tranh cuộn mới: `/admin/map` chỉnh stopIndexes trên trail và loop order, config server được `layoutJourney` của học viên sử dụng. Không dùng editor tọa độ cố định cũ để giả vờ chỉnh bản đồ mới.
- [x] UI-05 — Theo chỉ đạo mới, Admin đăng nhập vào thẳng console, không bắt đổi mật khẩu/MFA trong Tài khoản. `ADMIN_MFA_REQUIRED=false`, vẫn kiểm `Admin.Access` và permission từng API; bảo mật tài khoản là tùy chọn.

- [ ] LANG-02/03, CUR-01–03, DATA-01, SEED-01 — Dữ liệu chuẩn hóa, source/license, curriculum và seed đủ số lượng.
- [ ] CMS-01/02/04, EVT-01 — Các phần mở rộng còn lại: full normalized content model, audio/video/transcode/AV, course engine đầy đủ, search reindex/outbox và quality review production.
- [ ] CMS-03 — XLSX, import job lớn, retry/partial recovery theo dòng và scan/TTL tệp private (AC46).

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

## Bộ gõ tiếng Trung

- [x] Bộ gõ tiếng Trung — backend: dạng bài `hanzi` v1 (chuẩn hóa NFC, bỏ khoảng trắng và dấu câu hai đầu), migration `009_hanzi_input.sql` (CHECK `type`/`skill`, kiến thức `xiexie`, 2 câu mới ở cuối bài `chao-hoi`, đồng bộ bản sao CMS), `GET /learning/input-lexicon`, admin cho phép `hanzi`. Kiểm chứng: `npm run build` (tsc) sạch; `npm test` 7/7 đạt gồm test chấm `hanzi`; `npm run db:migrate` áp dụng 009, chạy lại báo up to date; `npm run db:seed` idempotent. Chưa chạy integration/HTTP trên server thật (header Cache-Control chưa kiểm qua HTTP).
- [x] Bộ gõ tiếng Trung — frontend: (1) ô Pinyin có hàng phím dấu thanh — gõ `xue` hiện `xuē xué xuě xuè` để bấm, phím `ü`, gõ số sau âm tiết tự đổi thành dấu (`ni3` → `nǐ`); (2) dạng bài "Gõ chữ Hán" (`hanzi:1`) có bộ gõ Pinyin → chữ Hán: gõ `nihao` hiện `你好`, `你`, `泥`…; chọn bằng số 1–8, phím cách/Enter, mũi tên lên/xuống, `-`/`=` hoặc PageUp/PageDown để lật trang, Esc xóa phần đang gõ, chạm/bấm chuột vào gợi ý. Từ trong khóa học (`/learning/input-lexicon`) đứng trước, sau đó là chữ đơn theo tần suất; lọc giản/phồn theo cài đặt "Chữ trên thẻ ôn". Không chặn bộ gõ của hệ điều hành (bỏ qua phím khi đang soạn chữ). Ô gõ là combobox + listbox (ARIA). Code: `src/features/input/` (`pinyin.ts` tách âm tiết/đặt dấu, `hanzi-candidates.ts`, `HanziInput.tsx`, `PinyinKeys.tsx`). Dữ liệu chữ: Unicode Unihan `kHanyuPinlu` + `kSimplifiedVariant`/`kTraditionalVariant` (Unicode License v3), 391 âm tiết, 4324 mục, tạo bằng `node scripts/build-hanzi-readings.mjs <Unihan_Readings.txt> <Unihan_Variants.txt>`; bảng chữ tách thành gói riêng (26 KB gzip), chỉ tải khi mở bài gõ chữ. Thẻ ôn kỹ năng `hanziInput` có nhãn "Chữ Hán". Playwright Edge: qa-learning 31 (thêm: phím thanh, số thanh → dấu, `nihao` gợi ý `你好` đầu tiên, chọn bằng phím cách/số/chuột, vừa màn 360px), qa-browser 43, qa-spa 8, qa-trial 8, qa-world 16, qa-account 13; `npm run build` đạt. Còn lại: chưa kiểm header `Cache-Control` của `input-lexicon` qua HTTP; gợi ý chữ chỉ có ~3800 chữ thông dụng, chưa có từ ghép ngoài khóa học; chưa có bàn phím ảo đầy đủ cho máy không có bàn phím Latin.
- [x] Bộ gõ tiếng Trung — gõ từ, gõ tắt, gõ dở, gõ cả câu (giống bàn phím pinyin trên điện thoại): `xuesheng` → `学生` đầu tiên (không còn phải gõ `xue` rồi `sheng`); gõ tắt chữ đầu `xs`/`nh` → `学生`/`你好…`; âm tiết cuối chưa xong `xuesh`, `nih`, `qingz` → `学生`, `你好`, `请坐`; gõ liền cả câu `woshixuesheng` → `我是学生`, `jintiantianqihenhao` → `今天天气很好` (tách câu theo xác suất: chữ đơn theo tần suất Hanyu Pinlu, từ ghép theo thứ hạng). Một âm tiết trọn (`ma`, `xian`) hoặc chỉ phụ âm đầu (`zh`, `x`) thì chữ đơn đứng trước. Thứ tự: từ khóa học và từ HSK 3.0 cấp 1 trước, rồi theo độ thông dụng. Từ điển từ ghép: 30.009 từ 2–4 chữ (giản + phồn) từ CC-CEDICT (MDBG, **CC BY-SA 4.0**, chỉ lấy chữ + pinyin, không lấy nghĩa), xếp hạng bằng tần suất jieba `dict.txt` (MIT); tạo bằng `node scripts/build-ime-dictionary.mjs <cedict_ts.u8> <jieba dict.txt> [30000]` → `src/features/input/hanzi-words.json` (ghi nguồn trong tệp, phát hành lại theo CC BY-SA 4.0). Gói riêng 362 KB gzip, chỉ tải khi mở bài gõ chữ; mỗi lần tra < 5 ms. Kiểm chứng: `npx tsc -b --noEmit`, `npm run build` đạt; Playwright Edge qa-browser 43, qa-learning 40 (thêm `xuesheng`/`xs`/`xuesh` → `学生`, `woshixuesheng` → `我是学生` đứng đầu). Còn lại: chưa có mô hình bigram nên vài câu tách chưa đúng (`nihaoma` → `你号码` đứng đầu, `你好` đứng ngay sau; `duoshaoqian` → `多少前`); chưa học theo lựa chọn của người dùng; chưa có dòng ghi nguồn CC-CEDICT hiển thị trong giao diện (hiện ghi trong tệp dữ liệu và tài liệu này).
- [x] Bài học từ nhiều chặng + dạng câu ghép nối: mỗi node bài học từ trên bản đồ là một chuỗi chặng quanh cùng nhóm từ — thẻ từ → Ghép nghĩa → Ghép cách đọc → Chọn nghĩa → Chọn cách đọc → Điền từ vào câu → Gõ pinyin và chữ Hán (16 câu, nộp một lần, đạt 70%); thanh chặng dưới tiến độ đánh dấu chặng xong/đang làm (`StageTrail.tsx`). Dạng câu mới `match` (`MatchExercise.tsx`): chạm chữ Hán rồi chạm nghĩa/cách đọc, cặp được đánh số, chạm lại để gỡ, đủ cặp mới kiểm tra được, dùng được bằng bàn phím; server chấm cả câu (`normalizeMatch`, `422 INVALID_MATCH` nếu thiếu/trùng cặp), feedback liệt kê cặp đúng. Migration `011_match_exercise.sql` (CHECK `type`). Câu có trường `stage` trong `public_config`, API trả `exercises[].stage`; CMS soạn được câu ghép nối (`MatchPairsFields.tsx`, 2–5 cặp) và tên chặng. Nội dung: 70 bài học từ lên phiên bản 2 (1478 câu toàn bộ 100 bài); seed tự chuyển `current_version` 1 → 2 và bản sao CMS, giữ phiên bản 1 cho lượt làm cũ (đã áp dụng trên Neon dev, seed chạy lại idempotent). Kiểm chứng: `npx tsc -b --noEmit`, `npm run build` đạt; backend `npm test` 8/8 (thêm test chấm ghép nối), `npm run test:integration` 23/23 (bài đầu là phiên bản 2, câu đầu `match`/"Ghép nghĩa", số thẻ ôn tính từ DB); Playwright Edge qa-learning 50 (thẻ từ, thanh 7 chặng, ghép bằng bàn phím, gỡ cặp, nút kiểm tra khóa tới khi đủ cặp, bảng ghép vừa 360px, đủ 16 câu, 14 thẻ ôn), qa-world 21, qa-browser 43, qa-trial 8, qa-spa 8, qa-account 13; xem ảnh chụp bảng ghép 360px và 1280px. Còn lại: chưa chạy qa-admin cho trình soạn ghép nối; ghép sai chỉ báo cả câu (không tô từng cặp sai); bài luyện tập/kiểm tra giữ phiên bản 1 (chưa có ghép nối); chưa có luyện viết chữ (thứ tự nét).
- [ ] Deploy Vercel Hobby (Vercel Services) — cấu hình đã sẵn, chưa deploy thật: `vercel.json` (service `frontend` Vite ở `./` với SPA fallback và cache `/assets/*`, service `backend` NestJS ở `backend/` với entrypoint `src/main.ts`; rewrite `/api/*`, `/health/*` → backend, còn lại → frontend; cron hằng ngày `/api/v1/internal/cron/publish-due`), `.vercelignore`. Backend: CORS/kiểm Origin nhận thêm domain Vercel của bản deploy (`allowedOrigins`), `CronController` bảo vệ bằng `CRON_SECRET` (so sánh thời gian hằng), bộ hẹn giờ trong tiến trình tắt khi `VERCEL=1`, pool `pg` gắn `attachDatabasePool` (`@vercel/functions`) và đóng kết nối rảnh sau 5 giây trên Vercel. Hướng dẫn, biến môi trường, rủi ro: [DEPLOY_VERCEL.md](DEPLOY_VERCEL.md). Kiểm chứng: `vercel.json` khớp schema `openapi.vercel.sh/vercel.json`; `npm run build` (frontend, backend) đạt; `npm test` 8/8; integration 23/23; chạy API với biến Vercel giả lập: origin preview/production được nhận, origin lạ 403 `ORIGIN_DENIED`, cron không/sai secret 401, đúng secret 200, `/health/live|ready` ok. Còn lại: deploy thật, kiểm tra file `backend/seed/*.json` được đóng gói, giới hạn tần suất dùng bộ nhớ từng instance, cron Hobby chỉ 1 lần/ngày.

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

**11/12/2026 — hoàn thiện Admin.** Console ở `/admin`, cấu trúc giao diện tham khảo Hydrogen/Isomorphic. Giữ các thay đổi bản đồ cuộn/Design System V2 mới trong workspace; nối editor admin vào `journey-config` thực sự được bản đồ và Tiểu Hổ sử dụng. Theo chỉ đạo mới, Admin vào thẳng console, không bắt thiết lập Tài khoản; MFA do người dùng tự bật vẫn hoạt động.

| Kiểm tra Admin | Kết quả |
|---|---|
| Frontend / backend build | Thành công, TypeScript đạt |
| Backend unit | 7 tests đạt |
| Integration trên Neon | Suite base 6, account 8 và admin 9 tests đạt, tổng 23 tính cả suite cha. Có kiểm tra xuất bản phiên bản mới, attempt cũ và scheduled job chồng nhau |
| `scripts/qa-admin.js` | 28 checks đạt trên tài khoản QA riêng chưa bật MFA: dashboard, CRUD user/content/case, import, media, map editor theo khúc, dark mode, modal keyboard và 360px |
| `scripts/qa-world.js` | 18 checks hồi quy đạt, gồm chunk map, Tiger 2.5D, trail walk, node/lesson và mobile |
| Fixture cleanup | Dọn các tài khoản QA admin và dữ liệu nháp đúng namespace/ID; không thay tài khoản admin thật hoặc tiến độ người học |

Hướng dẫn scope, role, quy trình, bootstrap và chạy lại QA: [ADMIN.md](ADMIN.md). Không coi các engine exam/PvP/billing, full normalization, media AV/transcode hay import XLSX là đã hoàn thành.

**11/12/2026 — cổng local.** Frontend dev và preview dùng `57100` (khai báo chung trong `vite.config.ts`, strict port). API chuyển sang `57200`; `WEB_ORIGIN` mặc định, `.env.example`, cấu hình local, URL README và các script QA đã đổi đồng bộ để session/CSRF/CORS hoạt động trên origin mới.

**11/12/2026.** Đã pull `3f8c93e` từ `origin/main`, triển khai thêm vòng đời tài khoản và placement theo các mục M0 còn mở. Đã áp dụng migration 005 lên Neon người dùng cung cấp, không sửa migration cũ. Các suite tạo dữ liệu QA riêng; backend integration tự dọn tài khoản test. Secret DB và khóa mã hóa nằm trong `backend/.env.local` bị Git bỏ qua.

| Kiểm tra lượt 11/12 | Kết quả |
|---|---|
| Frontend + backend build | Thành công, gồm TypeScript |
| `npm test --prefix backend` | 6 unit tests đạt, gồm AEAD tamper và chọn câu placement |
| `npm run test:integration --prefix backend` | 14 tests đạt trên Neon (2 suite cha + 12 nhóm con); email dùng test double trong tiến trình, không SMTP thật |
| `scripts/qa-account.js` | 13 kiểm tra Edge đạt: consent, placement đủ 12 câu/reload/360px, MFA, mã dự phòng, logout khi tắt MFA, trạng thái email unavailable và link thiếu token |
| `scripts/qa-learning.js` | 31 kiểm tra hồi quy đạt |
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
| Playwright Edge, `scripts/qa-learning.js` | 50 kiểm tra đạt, gồm bài nhiều chặng và ghép nối, gồm bộ gõ (phím thanh, gợi ý chữ Hán, gõ từ/gõ tắt/gõ dở/gõ cả câu), onboarding, cài đặt 360px, keyboard, IME, reload, locale, XP, thẻ phồn thể và kết quả trên bản đồ |
| Playwright Edge, `scripts/qa-trial.js` | 8 kiểm tra đạt, gồm học thử ở 360px, keyboard, tải lại, lời giải và nhận XP sau đăng ký |
| Playwright Edge, `scripts/qa-world.js` | 17 kiểm tra đạt, gồm nền và asset rời, đường nối, kéo/zoom, trạng thái khóa, 360px, mở bài trên bản đồ, tiếp tục câu đã lưu và mở bài bằng URL riêng |
| Playwright Edge, regression landing/showcase | 43 kiểm tra UI và 8 kiểm tra SPA đạt |
| GitHub Actions | Workflow đã thêm. Các lệnh tương ứng chạy cục bộ, chưa có lượt chạy trên GitHub |

Chưa có báo cáo đo tải hoặc audit accessibility đầy đủ. M0 còn kiểm tra đầu vào, gợi ý điểm bắt đầu và vòng đời tài khoản.

- [x] 2026-12-11 ? M?m H?n spot illustration source set: generated 20 original object illustrations with built-in image_gen under `assets/source/spots/`, plus `prompts.json` and `contact-sheet.png`. Verified every requested PNG exists, is 1024?1024, and has RGB(255,0,255) at all four corners; normalized flat chroma background and centered silhouettes to 70% maximum extent. Reviewed the whole set visually for consistent painterly texture and warm top-left lighting; corrected pink glass/steam through image_gen. Use these as source art for future card assets; no UI integration or source code changes in this task, so browser QA does not apply.

- [x] 2026-12-11 ? M?m H?n painted icon source set (asset-only user request): generated twelve original icons with built-in image_gen in `assets/source/icons/`, matching the map/cards spot references. Saved final prompts, references, provenance, date, exact byte sizes and corner RGB in `prompts.json`; usage and verification in `README.md`; contact sheet shows every icon at 48 px and 128 px on white. Verified all twelve PNGs exist and decode at 1024 x 1024, with RGB(255,0,255) at all four corners; normalized flat chroma and centered silhouettes at 80% maximum extent. All twelve passed visual readability review at 48 px. Regenerated hourglass to remove pink glass. No application source changes or UI integration; Playwright browser QA does not apply to this source-art-only scope.


- [x] 2026-12-11 ? MAP-01, endless map source-art kit only: generated the 1024?1024 meadow, 1536?400 horizontal river and fourteen 1024?1024 transparent RGBA decoration sprites with built-in image_gen in `assets/source/world/`. Repaired and visually rechecked grass X/Y and river X wrap boundaries with Pillow half-offset and repeat previews; verified exact dimensions, real alpha and zero-alpha corners for all sprites. Regenerated five outputs that retained the reference island, then reviewed every final sprite together on the meadow contact sheet. Kept `village-map.png`, preserved the existing manifest content, added final prompts/provenance/date/byte sizes under `endless_kit`, and retained sixteen raw originals. Usage: `assets/source/world/ENDLESS_KIT.md`; file report: `WORLD_KIT_FILES.md`. No UI integration or application source changes; Playwright QA is not applicable. This does not mark the endless runtime map implementation complete.

## Lesson node artwork ? 2026-12-11

- [x] MAP-01, DS-01 ? Painted seven original journey-map assets with built-in image_gen in `assets/source/world/nodes/`: open/done/locked platforms, separate glow, blank stretchable sign, foreground cherry branch and cloud. All seven exports have exact requested dimensions and real alpha. Reused the painted master for material variants and a shared generated platform mask for registration; done/locked alpha channels match byte-for-byte, with open glow composited separately.
- [x] Reviewed `nodes-contact-sheet.png` on the existing meadow at 72 px and 160 px platform widths with blank planks beneath. `prompts.json` records prompts, references, date, background mode, export details, validation and usage; untouched generated originals are preserved in `originals/`. Use the full node canvases with their shared centre, overlay the glow in the same position, stretch the plank central 60%, and anchor the branch at top-left. No UI source changed; Playwright is not applicable until integration.

- [x] 2026-12-11 - MAP-01, modular painted map chunks (source-art scope): built-in image_gen produced six 1536 x 1024 Starting Village chunks in `assets/source/world/`. Retained raw generations/drafts, reduced oversized clearings and removed repeated reference buildings via image edits. Pillow/NumPy created the shared 1536 x 260 seam strip and 110-row crossfades, protecting empty clearing centres and rims; exact-band comparisons passed for all 25 valid exit/entry pairs. Visually reviewed all six preview seams, the final 768 x 3584 stack and all 15 clearing crops. Saved measured top-to-bottom coordinates in `chunks.json`, appended final prompts/history/references/date/hashes under `prompts.json` -> `endless_chunks` while preserving previous sections, and documented use in `assets/source/world/ENDLESS_CHUNKS.md`. No application source changes or UI integration; Playwright browser QA is not applicable. Endless-map runtime requirements remain open.

- [x] Node hành trình dùng chính bãi tròn vẽ trong tranh — bỏ ảnh bệ đá chồng lên (lệch, méo so với bãi vẽ sẵn). `scripts/build-journey-trails.mjs` đo lòng cát của từng bãi bằng cách bắn tia từ tâm tới vành đá (trung vị mỗi phía để bỏ chỗ lối đi nối vào), lưu `clearings` (tâm, bán kính hai trục) trong `journey-chunks.json` (đồng bộ `backend/seed/journey-chunks-v1.json`). Trạng thái là hiệu ứng ôm khít bãi: đang học = ánh vàng trong lòng bãi + viền sáng, thở chậm; đã xong = nhuộm màu ngọc (giữ nét vẽ); chưa mở và bãi trống = làm xám đúng phần tranh bên dưới (`backdrop-filter`). Vật đánh dấu (sách / dấu tích / ổ khóa) đứng giữa bãi có bóng tiếp đất. Trạm do admin dời tới chỗ không có bãi vẽ sẵn dùng cỡ bãi trung vị. Playwright Edge: qa-world 18 (kiểm tra mới: tâm và mép trong elip là cát, ngoài vành không còn là cát), qa-learning 31, qa-browser 43, qa-spa 8, qa-trial 8, qa-account 13; `npm run build` đạt.
- [x] Tiểu Hổ 2.5D trên bản đồ hành trình — thay sticker phẳng bằng hổ ráp từ 9 lớp tranh Codex (chân xa/gần, thân, đuôi, khăn, đầu, đầu chớp mắt; nguồn, prompt, điểm xoay ở `assets/source/tiger-rig/`, xuất bằng `node scripts/prepare-landing-art.mjs` ra `public/art/tiger/` và `src/features/learning/tiger-rig.json`). Hổ đứng trên cỏ cạnh trạm đang học, có bóng tiếp đất, thở, gật đầu, vẫy đuôi, khăn bay, chớp mắt; bấm vào thì nhún nhảy. Khi trạm hiện tại đổi (học xong bài), lần mở bản đồ sau hổ đi bộ từ trạm cũ theo đúng lối cát tới trạm mới: chân bước chéo, thân nhấp nhô, quay mặt theo hướng đi. Đường lối mòn trích tự động từ màu cát của tranh (`node scripts/build-journey-trails.mjs`, Dijkstra trên lưới thu nhỏ), lưu trong `journey-chunks.json`; `journey-path.ts` ghép thành một đường liền qua mọi khúc. Lớp chồng theo chiều sâu (thấp hơn = gần hơn). Hổ chỉ là trang trí (`aria-hidden`); bật giảm chuyển động thì đứng yên, không đi bộ. Playwright Edge: qa-world 18 (thêm: hổ ráp đủ 9 lớp đứng cạnh trạm, đi bộ từ trạm đã nhớ tới trạm hiện tại), qa-browser 43, qa-learning 31. Còn lại: hổ chỉ có góc nhìn ngang (lật trái/phải), chưa có dáng đi lên/xuống màn hình.
- [x] 2026-12-11 — 100 bài nhập môn theo danh mục HSK 3.0 cấp 1, chia 10 hành trình. Mỗi hành trình có 10 bài: 7 bài học từ, 2 bài luyện tập (sau bài 3 và bài 7) và 1 bài kiểm tra cuối, đạt 80% mới đi tiếp. Tổng 1069 câu hỏi, 500 từ, đủ danh mục cấp 1.
  - Nguồn và giấy phép: `content/hsk30-l1/README.md`. Danh mục lấy theo GF0025-2021 và đối chiếu hai bản MIT. Nghĩa, ví dụ và câu hỏi là nội dung gốc, không dùng CC-CEDICT hay Tatoeba.
  - Duyệt nội dung: đọc hết 500 mục, sửa câu gò, lượng từ ngoài cấp 1, câu trùng nhau và pinyin/biến điệu.
  - Công cụ: `scripts/content/validate-hsk1.mjs` cho 0 lỗi, 0 cảnh báo trên 500 từ (đã sửa lỗi đếm 儿化). `scripts/content/build-hsk1-seed.mjs` sinh `backend/seed/hsk1-v1.sql`.
  - Backend: migration 010 thêm `journeys`, `lessons.journey_id`/`kind` và `lesson_versions.intro`. `GET /learning/home` trả thêm `journeys[{completed,total}]`; snapshot bài trả `kind` và `intro`. Publisher CMS giữ `intro` khi đăng bản mới. Seed retire 2 bài demo và chuyển ghim bản đồ cũ sang bài mới.
  - Frontend:
    - Bài học từ mở bằng thẻ từ mới: chữ (theo giản/phồn), pinyin (theo cài đặt), nghĩa Việt/Anh, ghi chú và câu ví dụ.
    - Trạm trên bản đồ có biểu tượng theo loại bài; mốc luyện tập/kiểm tra hiện cả khi khóa.
    - Chip hành trình kèm số bài đã xong.
    - Bảng tiến độ có thanh tiến độ hành trình; danh sách bài nhóm theo hành trình.
  - Kiểm thử:
    - Áp dụng migration 010 và seed trên Neon dev.
    - `npm test --prefix backend` 7 đạt, `npm run test:integration --prefix backend` 23 đạt (đã chuyển sang bài HSK, đáp án đọc từ DB).
    - `npm run build` đạt.
    - Playwright Edge: qa-learning 36 (thêm thẻ từ mới, tiến độ hành trình, 9 thẻ ôn), qa-world 21 (thêm loại bài trên bản đồ, thẻ từ mở trên bản đồ; điều kiện "cát" bỏ cỏ vàng ở khúc tre), qa-browser 43, qa-spa 8, qa-trial 8, qa-account 13.
  - Còn lại:
    - Chưa có âm thanh phát âm.
    - Tiêu đề bài chỉ có tiếng Việt (tiêu đề tiếng Anh nằm trong bản soạn nhưng chưa có cột).
    - Câu hỏi soạn bằng tiếng Việt.
    - Nên cho giáo viên duyệt lại trước khi dùng chính thức.
    - Chưa chạy qa-admin.

- [x] 2026-12-11 — Ảnh đại diện hệ thống: người học chọn 1 trong 8 avatar tranh (Tiểu Hổ, Gấu trúc, Gấu trúc đỏ, Thỏ ngọc, Sếu đầu đỏ, Cáo nhỏ, Rồng con, Mèo thư pháp) hoặc giữ chữ cái đầu, tại mục "Ảnh đại diện" đầu trang `/account`. Chọn là lưu ngay; avatar hiện ở góc trên (bấm vào mở trang tài khoản) và đầu trang tài khoản.
  - Tranh: Codex image_gen, tranh gốc 1024 × 1024 cùng prompt và nguồn ở `assets/source/avatars/` (`prompts.json`, `README.md`). `node scripts/prepare-avatar-art.mjs` xuất `public/art/avatars/<id>.webp` 192 × 192, khoảng 3–7 KB mỗi ảnh. Đã xem cả 8 tranh khi cắt tròn.
  - Backend: migration 012 thêm `users.avatar_id` (CHECK định dạng). `GET /me` trả `avatarId`, `PUT /me/avatar` nhận `{ avatarId }` thuộc danh sách hệ thống (`backend/src/identity/avatars.ts`) hoặc `null`; id lạ hoặc thiếu trường trả 400.
  - Frontend: `AvatarPicker` là nhóm radio (dùng phím mũi tên), chọn lạc quan: đổi ngay, lỗi thì quay về avatar cũ, chỉ áp dụng phản hồi của lần chọn cuối. Dấu ✓ là huy hiệu `aria-hidden`, không lẫn vào tên đọc của radio.
  - Kiểm thử: áp migration 012 trên Neon dev; `npm test --prefix backend` 8 đạt, `npm run test:integration --prefix backend` 23 đạt (thêm: tài khoản mới không có avatar, đổi/xoá avatar, id lạ bị từ chối, không ảnh hưởng tài khoản khác); `npm run build` đạt. Playwright Edge: qa-account 20 (thêm 7 kiểm tra avatar: mặc định chữ cái đầu, 9 lựa chọn, đổi hiện ngay ở góc trên, phím mũi tên, tranh tải đủ, không tràn 360px, giữ sau reload), qa-browser 43, qa-spa 8, qa-learning 50. Đã xem ảnh chụp lưới avatar ở 360px và 1280px.
  - Triển khai: chạy `npm run db:migrate` (migration 012) trên DB production trước hoặc cùng lúc deploy.
