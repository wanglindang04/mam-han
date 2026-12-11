# Quản trị Mầm Hán

Mở **http://127.0.0.1:57100/admin**. Frontend React/Vite, API NestJS ở cổng 57200, dữ liệu PostgreSQL Neon. Các trang admin được lazy-load và tách CSS khỏi khu vực học viên.

## Đăng nhập

Tài khoản đầu tiên đã cấu hình theo yêu cầu: `admin@gmail.com`. Mật khẩu nằm trong DB dưới dạng hash, không có trong mã nguồn hoặc tài liệu. Theo lựa chọn mới nhất của người dùng, **không bắt đổi mật khẩu hoặc bật MFA trước khi quản trị**; đăng nhập tài khoản có `Admin.Access` dẫn thẳng vào `/admin`. `ADMIN_MFA_REQUIRED=false` là mặc định. Nếu một người dùng tự bật MFA, bước xác thực khi đăng nhập của chính tài khoản đó vẫn hoạt động.

`/account` là nơi tùy chọn đổi mật khẩu, bật/tắt MFA và xem phiên. API vẫn kiểm tra quyền cho từng thao tác; ẩn nút ở frontend không thay thế guard. Tài khoản learner thông thường không truy cập được API admin.

Bootstrap bằng server environment: điền `ADMIN_BOOTSTRAP_EMAIL` và `ADMIN_BOOTSTRAP_PASSWORD` vào `backend/.env.local`, chạy `npm run admin:bootstrap --prefix backend`. Đã tồn tại đúng admin thì không đặt lại mật khẩu. Tùy chọn `-- --allow-existing` dành cho operator có quyền DB để tạo thêm admin khi đã có tài khoản quản trị; không có API công khai tương đương. Không commit file môi trường.

## Các module đang chạy

| Trang | Chức năng |
|---|---|
| `/admin` | Tổng user, user có session còn hạn, số bài hoàn tất, điểm trung bình, backlog duyệt, biểu đồ 14 ngày từ DB |
| `/admin/users` | Tìm/lọc/phân trang, tạo learner, sửa tên, khóa/khôi phục, cấp role, thu hồi session, xem tiến độ tổng hợp; không trả hash hoặc token |
| `/admin/roles` | Role và ma trận quyền thực tế. Gán role trong Người dùng. Không cho tự đổi role, tự khóa hoặc làm mất admin cuối |
| `/admin/content?kind=...` | Character, vocabulary, grammar, sentence, exercise, lesson và curriculum; CRUD draft, version/revision, nguồn/giấy phép, lọc/tìm/phân trang và xuất CSV của trang hiện tại |
| `/admin/content/:id` | Form theo loại, câu hỏi và thứ tự bài, prerequisites, nguồn/giấy phép, gửi duyệt, duyệt độc lập, trả chỉnh sửa, xuất bản/lên lịch/ngừng phát hành, lịch sử và so sánh bản thay đổi |
| `/admin/map` | Bản đồ theo khúc tranh đang dùng ở học viên: điều chỉnh ba bãi dừng dọc trail, sắp xếp khúc lặp, keyboard/drag, khôi phục điểm gốc, lưu revision vào server |
| `/admin/media` | Tải ảnh PNG/JPEG/WebP tối đa 2 MB kèm nguồn/giấy phép; giới hạn pixel, tái mã hóa WebP, preview riêng tư, copy ID; ngăn xóa ảnh đang tham chiếu |
| `/admin/cases` | Tạo/xử lý support, lỗi học liệu hoặc vụ việc moderation; nhận xử lý, ghi kết quả, đóng/từ chối và chống ghi đè revision |
| `/admin/audit` | Nhật ký có actor, thao tác, entity, lý do và metadata; chỉ đọc, lọc/phân trang, xuất trang CSV |
| `/admin/system` | Bật/tắt đăng ký hoặc học thử với revision/lý do; thông tin môi trường, email/MFA đã cấu hình; không hiển thị secret |

Sidebar và quick navigation `Ctrl K`, menu mobile/Escape, modal focus trap, giao diện sáng/tối. Lấy cảm hứng từ cấu trúc Hydrogen của Isomorphic tại `D:/isomorphic-7.6.2/isomorphic/apps/isomorphic/src/layouts/hydrogen/{sidebar,header,sidebar-menu}.tsx`; bảng/stat cards tham khảo các shared page trong template. Không chuyển dự án sang Next.js và không sử dụng dữ liệu demo của template làm số liệu thật.

## Quy trình học liệu

1. Soạn bản nháp và nguồn/giấy phép, lưu để nhận ID/revision.
2. Gửi duyệt. Người soạn không tự approve dù đồng thời có quyền reviewer.
3. Người có `Content.Review` độc lập xem nội dung, so sánh bản đã phát hành, approve hoặc yêu cầu sửa.
4. Người có `Content.Publish` phát hành bản đã duyệt. Lên lịch tối thiểu một phút; worker kiểm tra mỗi phút. Nếu không thực hiện được, nội dung quay lại hàng cần chỉnh sửa và có nhận xét audit.
5. Bản phát hành bất biến qua API. Sửa bản đang phát hành bằng thao tác tạo draft tiếp theo; history vẫn giữ bản cũ.

Xuất bản lesson tạo `lesson_versions`/`exercises` thật và cập nhật current pointer atomically. Attempt đã mở giữ version, title và rubric cũ. Validate target tồn tại, thứ tự, loại renderer và prerequisite cycle trước publish. Retire không xóa attempt; lượt đang mở còn tiếp tục được. Các catalog khác lưu version để biên tập, không tự tạo các engine học chưa triển khai.

## Nhập dữ liệu và media

JSON là mảng tối đa 10 content records; CSV có các cột `kind,slug,title,summary,body`, trong đó `body` là chuỗi JSON được quote theo chuẩn CSV. Tệp tối đa 20 KB ở UI. Dry-run báo lỗi/trùng theo dòng; commit tạo draft trong một transaction, retry cùng idempotency key không nhân bản. Không overwrite published. Export CSV chống formula injection. Chưa hỗ trợ XLSX hoặc job import lớn/partial row recovery.

Media hiện lưu WebP trong PostgreSQL để bản demo chạy được độc lập; không phải object storage/CDN production. Không nhận SVG hoặc tệp thực thi, không tuyên bố đã quét antivirus bên ngoài. Nguồn và quyền sử dụng là trách nhiệm khai báo/duyệt của người biên tập. Cờ hệ thống ảnh hưởng request mới, không xóa user hay tiến độ.

## API và kiểm thử

API dưới `/api/v1/admin`: dashboard, users, roles, content/import/actions/history, targets, lesson-options, media, cases, audit, system, journey-config. `/learning/journey-config` trả config public dùng bởi bản đồ học viên; `/admin/journey-config` thêm catalog cho editor và yêu cầu `Curriculum.Manage`. Endpoint map bố cục cũ được giữ để tương thích, không dùng cho UI bản đồ cuộn hiện tại.

`npm run build`, `npm run build --prefix backend`, `npm test --prefix backend`, `npm run test:integration --prefix backend`. Suite admin PostgreSQL kiểm tra guard/ownership, policy tùy cấu hình, review độc lập, optimistic locking, publish ghim version, import retry, user roles/suspension, media và map/settings. `scripts/qa-admin.js` chạy bằng Playwright CLI trên tài khoản QA cô lập; fixture được truyền qua sessionStorage, không dùng tài khoản thật hay commit credential. Báo cáo ở `evidence/qa-admin-results.json`, ảnh dashboard/users/editor/map và mobile cùng thư mục.

Với hai server local đang chạy và DB development:

```powershell
node --env-file=backend/.env.local backend/test/prepare-admin-browser.cjs
playwright-cli -s=admin-qa open http://127.0.0.1:57100 --browser msedge
playwright-cli -s=admin-qa run-code --filename .playwright-cli/admin-prepare.js --raw
playwright-cli -s=admin-qa run-code --filename scripts/qa-admin.js --raw
node --env-file=backend/.env.local backend/test/prepare-admin-browser.cjs --cleanup
```

Helper chỉ cho local/development, tạo mật khẩu QA ngẫu nhiên, ghi fixture vào thư mục `.playwright-cli/` bị Git bỏ qua và dọn đúng các ID đã ghi nhận. Không dùng helper trên DB production. Nếu policy MFA được bật qua môi trường, helper chuẩn bị factor cho tài khoản QA riêng; không tác động tài khoản admin thật.

Phạm vi còn mở: học liệu chuẩn hóa đầy đủ, audio/video và quét file bên ngoài, XLSX/import job, course engine nhiều vùng, exam/contest, quest/shop và billing; không có các trang giả vờ vận hành những engine này. Xem checklist duy nhất tại `docs/PROGRESS.md`.
