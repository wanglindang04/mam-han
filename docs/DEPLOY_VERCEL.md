# Deploy lên Vercel (Hobby, Vercel Services)

Một project Vercel, một domain, hai service khai báo trong [`vercel.json`](../vercel.json):

| Service | Thư mục | Đường dẫn công khai | Chạy thành |
| --- | --- | --- | --- |
| `frontend` | `./` | `/` (mọi đường dẫn còn lại) | File tĩnh từ `dist/` (Vite) |
| `backend` | `backend/` | `/api/*`, `/health/*` | Một Vercel Function NestJS (Fluid compute) |

Backend chạy `npm run build` (`tsc`) trên Vercel để kiểm tra kiểu, nhưng function được Vercel tự bundle từ `src/main.ts` (rolldown đọc `tsconfig.json`, giữ metadata decorator của Nest). `outputDirectory: "."` là cố ý: nếu trỏ tới `dist` (hoặc bỏ trống, khi đó Vercel tự dò `dist`), builder lấy bản dựng sẵn và đặt `main.js` ở gốc function trong khi thư viện nằm ở `backend/node_modules`, gây lỗi `Cannot find module`. Bộ dò của Vercel chỉ nhận file vào có `import` từ `@nestjs/core` và gọi `app.listen()`, theo thứ tự `main`, `app`, `index`, `server`. Vì vậy app được tạo ngay trong `src/main.ts`, còn phần dựng dùng chung nằm ở `src/create-app.ts`. Không đặt file tên `app.ts`, `index.ts` hay `server.ts` ở gốc `src/`, để Vercel không chọn nhầm.

Thứ tự rewrite: `/api/(.*)` và `/health/(.*)` tới `backend`, rồi `/(.*)` tới `frontend`. Backend nhận nguyên đường dẫn (`/api/v1/...`), khớp với global prefix `api/v1` sẵn có. Trong service `frontend`, rewrite `/(.*)` → `/index.html` chỉ áp dụng khi không có file tĩnh trùng tên. Nhờ vậy tải lại `/learn`, `/admin/content`… không bị 404, còn `/assets/*`, `/art/*` vẫn trả file thật. Frontend gọi API bằng URL tương đối `/api/v1` (`src/features/learning/api.ts`), không cần biến môi trường.

Tài liệu gốc: [Vercel Services](https://vercel.com/kb/guide/vercel-services), [NestJS trên Vercel](https://vercel.com/docs/frameworks/backend/nestjs). Services đang ở bản Beta.

## Biến môi trường (Project → Settings → Environment Variables)

Khai báo cho Production và Preview. Không commit giá trị thật. Frontend không dùng biến nào.

| Biến | Bắt buộc | Giá trị |
| --- | --- | --- |
| `DATABASE_URL` | Có | Chuỗi kết nối **pooled** của Neon (host có `-pooler`), kèm `sslmode=require&channel_binding=require` |
| `WEB_ORIGIN` | Có | Domain production, ví dụ `https://mam-han.vercel.app` (HTTPS, không có `/` cuối). Dùng trong link email. Các domain preview và nhánh do Vercel cấp được tự cho phép (xem bên dưới) |
| `AUTH_ENCRYPTION_KEY` | Có | 32 byte base64: `node -e "console.log(require('node:crypto').randomBytes(32).toString('base64'))"`. Giữ cố định, đổi khóa sẽ làm hỏng MFA đã đăng ký |
| `TRUST_PROXY_HOPS` | Có | `1` (đọc IP thật của người dùng sau proxy Vercel, dùng cho giới hạn tần suất) |
| `DB_POOL_MAX` | Nên đặt | `3` (mỗi instance function giữ ít kết nối, PgBouncer của Neon gom lại) |
| `CRON_SECRET` | Nên đặt | Chuỗi ngẫu nhiên ≥ 16 ký tự. Vercel Cron tự gửi kèm header `Authorization`. Thiếu biến này thì endpoint cron trả 404 và nội dung hẹn giờ không tự đăng |
| `SMTP_URL`, `MAIL_FROM` | Khi bật xác minh email | Ví dụ `smtps://user:pass@smtp.example.com:465`. Ở production, thiếu hai biến này thì phải đặt `AUTH_REQUIRE_VERIFIED_EMAIL=false`, nếu không API không khởi động |
| `AUTH_REQUIRE_VERIFIED_EMAIL` | Tùy | Mặc định `true` ở production |
| `CONSENT_REQUIRED` | Tùy | Mặc định `true` ở production |
| `ADMIN_MFA_REQUIRED` | Tùy | Mặc định `false` |

Không đặt trên Vercel:

- `PORT`, `NODE_ENV`: Vercel tự đặt; `NODE_ENV=production` bật các kiểm tra ở trên.
- `MIGRATION_DATABASE_URL`, `ADMIN_BOOTSTRAP_*`: chỉ dùng khi chạy lệnh từ máy của bạn.

Origin được phép gọi API có cookie gồm `WEB_ORIGIN` và các domain Vercel cấp cho chính bản deploy (`VERCEL_URL`, `VERCEL_BRANCH_URL`, `VERCEL_PROJECT_PRODUCTION_URL`). Cần bật "Automatically expose System Environment Variables" (mặc định đã bật).

## Các bước deploy

1. **Chuẩn bị Neon.** Tạo project/branch production. Lấy hai chuỗi kết nối: pooled (cho `DATABASE_URL` trên Vercel) và direct (cho migration). Nên chọn cùng vùng với Function. Vercel mặc định chạy ở `iad1` (Washington); có thể đổi trong Settings → Functions → Region. Ví dụ Neon `ap-southeast-1` thì chọn `sin1`.
2. **Migrate và seed từ máy bạn** (không chạy trong build Vercel):
   ```bash
   cd backend
   npm ci && npm run build
   # Đặt tạm biến môi trường, hoặc dùng một file .env.production.local không commit
   DATABASE_URL="<pooled>" MIGRATION_DATABASE_URL="<direct>" npm run db:migrate
   DATABASE_URL="<pooled>" npm run db:seed
   DATABASE_URL="<pooled>" ADMIN_BOOTSTRAP_EMAIL="..." ADMIN_BOOTSTRAP_PASSWORD="..." npm run admin:bootstrap   # tùy chọn
   ```
3. **Tạo project trên Vercel.** Import repo. Vercel đọc `vercel.json` và nhận hai service; root directory của project để `./`. Không cần chỉnh Build/Output trong giao diện vì mỗi service đã khai báo `installCommand`, `buildCommand`, `outputDirectory`.
4. **Khai báo biến môi trường** theo bảng trên cho Production và Preview. Preview nên trỏ tới một branch Neon riêng.
5. **Deploy** bằng cách push lên `main` hoặc chạy `vercel --prod`. `.vercelignore` loại `assets/source`, `evidence`, `dist`, `node_modules`, file `.env*` khỏi bản tải lên bằng CLI.
6. **Kiểm tra sau deploy**:
   - `https://<domain>/health/live` trả `{"status":"ok"}`. `/health/ready` trả `ok` khi DB đã migrate.
   - Mở `/`, `/learn`, `/admin` rồi tải lại trang: không bị 404.
   - Đăng ký, đăng nhập: cookie `mam_han_session` có `Secure` và `SameSite=Lax`, chỉ thuộc domain này.
   - Mở một bài học và bản đồ hành trình: đây là các endpoint đọc file `backend/seed/*.json` (`journey-chunks-v1.json`, `world-map-v1.json`), dùng để xác nhận Vercel đã đóng gói đủ các file đó.
   - Ở tab Settings → Cron Jobs có job `/api/v1/internal/cron/publish-due`.

## Giới hạn và rủi ro trên Hobby

- **Đăng bài hẹn giờ:** Hobby chỉ cho cron chạy 1 lần/ngày (`0 0 * * *` = 07:00 giờ Việt Nam, Vercel có thể trễ trong vòng 1 giờ). Bài hẹn giờ được đăng vào lần chạy kế tiếp. Muốn đăng ngay thì đăng thủ công trong trang quản trị. Khi chạy `npm start` (máy chủ riêng), bộ hẹn giờ trong tiến trình vẫn chạy mỗi phút.
- **Giới hạn tần suất** (`@nestjs/throttler`, 180 yêu cầu/phút) lưu trong bộ nhớ từng instance. Trên serverless, mỗi instance đếm riêng nên giới hạn lỏng hơn. Muốn chặt hơn cần chuyển sang bộ đếm dùng chung (DB hoặc Redis).
- **Kích thước request:** Vercel giới hạn body 4,5 MB. API giới hạn JSON 24 KB và ảnh tải lên 2 MB, vẫn nằm trong giới hạn.
- **Khởi động nguội:** lần gọi đầu sau khi nghỉ phải khởi tạo Nest, cộng thêm thời gian Neon thức dậy (gói free tự tạm dừng), có thể mất 1–3 giây.
- **Kết nối DB:** pool `pg` được gắn với vòng đời Fluid compute (`attachDatabasePool`). Trên Vercel, kết nối rảnh đóng sau 5 giây để function không chạy thêm chỉ để chờ.
- **Tài nguyên Hobby:** tệp tĩnh lớn nhất là từ điển bộ gõ (362 KB gzip), chỉ tải khi mở bài gõ chữ. Ảnh trong `public/art` là WebP. Các file `dist/assets/*` có hash nên được cache 1 năm.
- **Không dùng:** WebSocket, tiến trình nền lâu dài, ghi file cục bộ (ảnh admin lưu trong PostgreSQL). Backend chỉ đọc file JSON trong `backend/seed`.
- **Services là bản Beta:** cú pháp có thể đổi. Bản này đã đối chiếu `vercel.json` với schema `https://openapi.vercel.sh/vercel.json` (mọi khóa hợp lệ), nhưng chưa thử deploy thật.

## Sự cố đã gặp

- **`Cannot find module 'reflect-metadata'`, require stack `/var/task/app.js`:** Vercel đã chọn `src/app.ts` làm file vào, vì `src/main.ts` khi đó không import trực tiếp `@nestjs/core`. File này không gọi `listen`, và Vercel tự biên dịch TypeScript nhưng không đóng gói đủ thư viện. Đã sửa: tạo app ngay trong `main.ts`, đổi tên `app.ts` thành `create-app.ts`.
- **Vẫn `Cannot find module 'reflect-metadata'` khi dùng `outputDirectory: "dist"`:** với bản dựng sẵn, builder (`@vercel/backends`) đặt các file trong `dist` ở gốc function (`/var/task/main.js`) nhưng thư viện được dò theo đường dẫn repo (`/var/task/backend/node_modules`), nên `require` không tìm thấy. Đã sửa bằng `outputDirectory: "."` để Vercel bundle từ `src/main.ts`. Đã kiểm tra bằng chính hàm bundle của `@vercel/backends` 34.0.1: app khởi động, `/health/live` và `/health/ready` trả 200. Log build đúng ghi `Using src/main.ts as the root entrypoint`.
- **Nếu mọi `/api/...` trả 404 của Nest:** kiểm tra trong log runtime đường dẫn Nest nhận được. Tài liệu Services ghi backend nhận nguyên `/api/...`, nhưng mã nguồn builder có chế độ cắt prefix (`VERCEL_SERVICE_ROUTE_PREFIX_STRIP`). Nếu prefix bị cắt, API sẽ nhận `/v1/...` thay vì `/api/v1/...`.

## Chạy local không đổi

`npm run dev` (Vite proxy `/api` → `127.0.0.1:57200`) và `npm start --prefix backend`. Ngoài Vercel (`VERCEL` không phải `1`) thì CORS chỉ nhận `WEB_ORIGIN`, bộ hẹn giờ đăng bài chạy trong tiến trình và `attachDatabasePool` không làm gì.
