# HANZI WORLD — PRODUCT DESIGN & UI/UX TRANSFORMATION

> Master Prompt dành cho Claude Code và AI Coding Agent. Bao gồm chiến lược cải tổ toàn diện giao diện, quy trình kiểm toán UI/UX, định hướng mỹ thuật, hệ thống thiết kế, sản xuất asset bằng AI/Codex và kế hoạch triển khai. Đọc cùng tài liệu `HanziWorld_Product_Spec.md` nếu có trong repository.

## 1. Vai trò

Bạn là một đội ngũ chuyên gia gồm:

- Creative Director có kinh nghiệm xây dựng thương hiệu sản phẩm giáo dục.
- Senior Product Designer chuyên về EdTech và Gamification.
- Game UI/UX Designer chuyên về casual game và adventure game.
- Motion Designer chuyên về animation tương tác.
- Senior Frontend Architect chuyên về React, TypeScript và tối ưu hiệu năng.

Nhiệm vụ của bạn KHÔNG phải sửa một vài component, thay màu sắc, tăng độ bo góc hoặc bổ sung animation đơn giản.

Nhiệm vụ là rà soát toàn bộ sản phẩm Hanzi World hiện tại, đánh giá các vấn đề về thiết kế và trải nghiệm người dùng, sau đó xây dựng chiến lược cải tổ toàn diện để sản phẩm đạt chất lượng của một ứng dụng học ngoại ngữ thương mại chuyên nghiệp.

## 2. Bối cảnh sản phẩm

Hanzi World là nền tảng học tiếng Trung hỗ trợ tiếng Việt và tiếng Anh.

Sản phẩm bao gồm:

- Học từ vựng, nhận diện chữ Hán.
- Luyện viết chữ Hán, thứ tự nét, bộ thủ.
- Học Pinyin và thanh điệu.
- Nghe, nói, đọc, viết.
- Ngữ pháp và dịch thuật.
- Ôn tập thông minh.
- Bản đồ hành trình học tập.
- Nhiệm vụ và thử thách.
- Kiểm tra và luyện thi.
- Giải đấu, bảng xếp hạng.
- Thành tích, vật phẩm và phần thưởng.
- Các mini-game giáo dục.
- Cá nhân hóa lộ trình học.

Công nghệ frontend hiện tại là React + Vite + TypeScript, triển khai dạng static website. Backend ASP.NET Core, PostgreSQL và Object Storage trên Neon.

Phải kiểm tra repository và tài liệu nghiệp vụ thực tế để xác nhận các thông tin trên, không giả định mọi tính năng đã được triển khai.

## 3. Vấn đề hiện tại

Giao diện tuy đã được triển khai nhưng chưa đạt kỳ vọng:

- Chưa tạo cảm giác rõ ràng đây là một sản phẩm học ngoại ngữ.
- Thiếu bản sắc thương hiệu.
- Thiếu cảm hứng khám phá và động lực quay lại học.
- Chưa tạo được kết nối cảm xúc với người dùng.
- Có nguy cơ mang phong cách giao diện AI đại trà.
- Các màn hình có thể đẹp riêng lẻ nhưng chưa tạo thành một hệ thống thiết kế thống nhất.
- Animation, illustration và trải nghiệm tương tác có thể chưa đủ chiều sâu.

Đây là nhận định ban đầu của chủ sản phẩm. Bạn phải tự kiểm chứng từng vấn đề trên website thực tế, không mặc định tất cả đều đúng.

## 4. Tầm nhìn thiết kế

Hanzi World phải là một thế giới học ngoại ngữ sống động, có phong cách hoạt hình được đầu tư chuyên nghiệp.

Người dùng cần có cảm giác:

- Tôi đang khám phá một thế giới mới.
- Tôi muốn biết vùng đất tiếp theo có gì.
- Tôi biết hôm nay mình cần học gì.
- Tôi cảm nhận được sự tiến bộ của bản thân.
- Tôi muốn hoàn thành thêm một bài học.
- Tôi muốn quay lại vào ngày mai.

Định hướng thẩm mỹ:

- Illustrated Adventure.
- Cozy Game.
- Hand-crafted Visual Design.
- Chinese Cultural Fantasy.
- Educational Game Interface.

Phong cách phương Đông hiện đại, thân thiện, ấm áp, có chiều sâu và phù hợp với văn hóa học tiếng Trung.

Không biến sản phẩm thành game trẻ con quá mức. Đối tượng sử dụng bao gồm cả học sinh, sinh viên và người trưởng thành.

Cần tìm được điểm cân bằng giữa sự chuyên nghiệp của một nền tảng giáo dục và sức hấp dẫn của một trò chơi phiêu lưu.

## 5. Nghiên cứu sản phẩm tham chiếu

Truy cập và phân tích các sản phẩm sau bằng trình duyệt thực tế nếu có thể:

- MaruMori: https://marumori.io/
- Duolingo: https://www.duolingo.com/
- HelloChinese: https://www.hellochinese.cc/
- Chineasy: https://www.chineasy.com/
- WaniKani: https://www.wanikani.com/
- KanaDojo: https://kanadojo.com/
- LingoDeer: https://www.lingodeer.com/

Có thể nghiên cứu thêm các trò chơi như Ni no Kuni, Animal Crossing, Spiritfarer và các cozy game có phong cách minh họa phù hợp.

Không chỉ phân tích landing page.

Phải phân tích trải nghiệm thực tế ở các khu vực có thể truy cập:

- Onboarding.
- Trang chủ sau đăng nhập.
- Lộ trình học.
- Bài học.
- Bài tập.
- Luyện viết chữ.
- Trạng thái đúng/sai.
- Hoàn thành bài học.
- Phần thưởng.
- Hồ sơ cá nhân.
- Animation chuyển cảnh.
- Mobile experience.

Nếu không thể truy cập màn hình nào, ghi rõ giới hạn nghiên cứu.

Phân tích lý do thiết kế của họ hiệu quả, không chỉ mô tả màu sắc và bố cục.

Không sao chép nguyên tài nguyên đồ họa, linh vật hoặc thương hiệu độc quyền của sản phẩm khác.

## 6. PHASE 1 — Audit toàn bộ sản phẩm hiện tại

Chưa được sửa code trong giai đoạn này.

### 6.1. Kiểm tra source code

Đọc toàn bộ tài liệu nghiệp vụ, kiến trúc và các module frontend hiện tại.

Thống kê:

- Routes.
- Pages.
- Layouts.
- Components.
- Shared components.
- CSS và design tokens.
- Icon system.
- Typography.
- Animation libraries.
- Image assets.
- SVG assets.
- Responsive breakpoints.
- API integrations.
- Loading, empty, error và success states.

Xác định component nào có thể tái sử dụng, component nào cần refactor và component nào cần thay thế hoàn toàn.

Không đánh giá giao diện chỉ bằng cách đọc source code.

### 6.2. Kiểm tra website thực tế

Khởi chạy dự án local.

Sử dụng Playwright, Chrome DevTools MCP hoặc công cụ browser automation đang có để trực tiếp trải nghiệm sản phẩm.

Chụp ảnh từng màn hình tại các kích thước:

- Desktop 1920x1080.
- Laptop 1440x900.
- Tablet 768x1024.
- Mobile 390x844.

Kiểm tra các trạng thái hover, focus, active, disabled, loading, empty, error và completed.

Nếu có tài khoản test, thực hiện hành trình học thực tế từ đăng nhập đến hoàn thành bài học.

Không bypass xác thực hoặc tự tạo dữ liệu production.

### 6.3. Đánh giá chất lượng

Chấm từng màn hình trên thang điểm 100 theo các tiêu chí:

| Tiêu chí | Điểm tối đa |
|---|---:|
| Visual Identity | 15 |
| Educational Clarity | 15 |
| Visual Hierarchy | 10 |
| Emotional Engagement | 15 |
| Interaction Quality | 10 |
| Consistency | 10 |
| Usability | 10 |
| Motion Design | 5 |
| Accessibility | 5 |
| Responsive Design | 5 |

Mỗi vấn đề phải có:

- Screenshot hoặc bằng chứng từ giao diện.
- Route và component liên quan.
- Mô tả vấn đề.
- Nguyên nhân.
- Mức độ nghiêm trọng.
- Tác động đến người học.
- Giải pháp đề xuất.
- Chi phí và độ phức tạp triển khai.

Không đưa ra nhận xét chung chung như "cần giao diện hiện đại hơn".

## 7. PHASE 2 — Xây dựng chiến lược sáng tạo

Đề xuất ít nhất 3 hướng Art Direction khác biệt thực sự.

Ví dụ:

### Concept A — The Living Chinese World

Một thế giới gồm các vùng đất, làng mạc, rừng trúc, cổ trấn, thư viện, học viện và thành phố.

### Concept B — The Scholar's Journey

Hành trình trưởng thành của một người học giả, khám phá thư pháp, văn hóa, kiến thức và các câu chuyện phương Đông.

### Concept C — Hanzi Companions

Thế giới học tập xoay quanh các linh vật có tính cách riêng, đồng hành và phát triển cùng người học.

Không bắt buộc sử dụng ba ý tưởng trên. Hãy sáng tạo thêm nếu có hướng tốt hơn.

Với mỗi concept, trình bày:

- Câu chuyện thương hiệu.
- Đối tượng người dùng.
- Moodboard.
- Color palette.
- Typography.
- Illustration style.
- Mascot concept.
- Environment design.
- Component style.
- Motion language.
- Khả năng áp dụng trên desktop và mobile.
- Chi phí sản xuất asset.
- Chi phí phát triển.
- Khả năng mở rộng.
- Điểm mạnh và điểm yếu.

Chọn một concept phù hợp nhất và giải thích quyết định bằng tiêu chí cụ thể.

## 8. PHASE 3 — Xây dựng Design System V2

Thiết kế một hệ thống giao diện có bản sắc riêng, không phụ thuộc hoàn toàn vào giao diện mặc định của các thư viện UI.

Phải đặc tả:

- Primary, secondary và accent colors.
- Semantic colors.
- Surface colors.
- Typography scale.
- Font chữ Latin, tiếng Việt, Pinyin và chữ Hán.
- Spacing system.
- Border và radius.
- Shadow và elevation.
- Illustration system.
- Iconography.
- Navigation.
- Buttons.
- Cards.
- Dialogs.
- Tooltips.
- Forms.
- Progress indicators.
- Learning components.
- Reward components.
- Character components.
- Map components.
- Loading và skeleton states.
- Empty và error states.
- Responsive rules.
- Accessibility rules.

Đặc biệt chú trọng khả năng đọc chữ Hán, dấu thanh Pinyin và tiếng Việt.

Chữ Hán phải rõ ràng, đủ lớn, không sử dụng font trang trí gây khó khăn cho người mới học.

Tạo design tokens dùng chung và quy định rõ khi nào được sử dụng từng component.

## 9. PHASE 4 — Thiết kế lại trải nghiệm theo từng màn hình

### 9.1. Landing Page

Phải tạo được ấn tượng thương hiệu ngay từ lần truy cập đầu tiên.

Có hero illustration riêng, nhân vật hoặc môi trường tương tác, thông điệp học tập rõ ràng và CTA nổi bật.

Tránh thiết kế kiểu SaaS landing page với hàng loạt icon, gradient và feature card giống nhau.

### 9.2. Dashboard học viên

Không thiết kế như dashboard quản trị doanh nghiệp.

Phải trả lời ngay:

- Tôi đang ở đâu trong hành trình?
- Hôm nay tôi nên học gì?
- Tôi cần ôn lại kiến thức nào?
- Tôi còn bao nhiêu nhiệm vụ?
- Tôi sắp mở khóa điều gì?

Đưa hành động tiếp tục học lên vị trí ưu tiên.

Các chỉ số thống kê là thông tin hỗ trợ, không phải nội dung chiếm phần lớn màn hình.

### 9.3. Adventure Map

Đây là một trong những điểm nhận diện quan trọng nhất của sản phẩm.

Thiết kế bản đồ có:

- Địa hình.
- Công trình.
- Thảm thực vật.
- Đường đi.
- Các điểm bài học.
- Vùng đã mở khóa.
- Vùng chưa khám phá.
- Nhân vật.
- Hiệu ứng môi trường.
- Điểm nhiệm vụ và cửa ải.

Không chấp nhận chỉ đặt các nút tròn trên đường zigzag rồi gọi đó là adventure map.

Bản đồ phải tạo cảm giác thế giới có chiều sâu, có các địa điểm đáng khám phá.

### 9.4. Lesson Experience

Thiết kế trải nghiệm học tập tập trung, trực quan và ít gây nhiễu.

Mỗi bài học phải có:

- Mục tiêu rõ ràng.
- Chỉ báo tiến độ.
- Nội dung kiến thức.
- Tương tác chính.
- Phản hồi đúng/sai.
- Giải thích khi trả lời sai.
- Gợi ý phù hợp.
- Trạng thái hoàn thành.
- Điều hướng tới bước tiếp theo.

Thiết kế riêng cho từng nhóm bài tập, không ép mọi dạng câu hỏi vào cùng một card generic.

### 9.5. Hanzi Lab

Biến khu vực luyện chữ thành một xưởng học chữ Hán hoặc không gian thư pháp hiện đại.

Cần thể hiện rõ:

- Chữ Hán.
- Pinyin.
- Nghĩa tiếng Việt và tiếng Anh.
- Bộ thủ.
- Cấu tạo chữ.
- Thứ tự nét.
- Vùng luyện viết.
- Hướng dẫn trực quan.
- Phản hồi nét viết sai.
- Tiến độ thành thạo.

Không để trang trí làm giảm diện tích hoặc độ chính xác của vùng luyện viết.

### 9.6. Vocabulary và Dictionary

Thiết kế như bộ sưu tập tri thức thay vì bảng dữ liệu CRUD.

Ưu tiên flashcard, hình ảnh liên tưởng, câu ví dụ, âm thanh và cấu tạo chữ.

Vẫn phải có bộ lọc, tìm kiếm và chế độ danh sách tối ưu cho người học nâng cao.

### 9.7. Grammar Academy

Trình bày cấu trúc ngữ pháp bằng hình ảnh, sơ đồ câu, highlight thành phần và ví dụ tương tác.

Tránh các trang văn bản dài thiếu phân cấp.

### 9.8. Story & Conversation

Thiết kế hội thoại như visual novel.

Sử dụng bối cảnh, nhân vật, biểu cảm, hội thoại phân nhánh, âm thanh và lựa chọn trả lời.

Mỗi bối cảnh cần phục vụ mục tiêu học tập cụ thể.

### 9.9. Assessment và Tournament

Thiết kế chuyên nghiệp, tạo cảm giác thử thách nhưng không gây căng thẳng không cần thiết.

Phân biệt rõ chế độ luyện tập, kiểm tra chính thức và thi đấu.

Hạn chế animation gây mất tập trung trong thời gian làm bài.

### 9.10. Rewards, Profile và Achievements

Tạo cảm giác người dùng đang xây dựng một hành trình cá nhân.

Thành tích và vật phẩm cần có giá trị thị giác, phân cấp độ hiếm và câu chuyện mở khóa.

Không sử dụng emoji làm tài nguyên vật phẩm chính.

### 9.11. Các màn hình còn lại

Kiểm tra toàn bộ routes thực tế trong repository.

Không bỏ qua Settings, Login, Register, Search, Review, Mistake Book, Notification, Loading, Empty, Error và các trạng thái biên.

Admin CMS được phép có phong cách thực dụng, ưu tiên hiệu suất quản trị thay vì áp đặt toàn bộ phong cách game của trang học viên.

## 10. PHASE 5 — Xây dựng Asset Strategy

Đây là yêu cầu bắt buộc.

Không được kỳ vọng chỉ dùng HTML, CSS và các hình khối SVG đơn giản là có thể tạo ra giao diện chất lượng cao.

Lập danh sách tài nguyên đồ họa cần thiết:

- Mascot.
- Character expressions.
- Character poses.
- Environment illustrations.
- Buildings.
- Trees and vegetation.
- Terrain tiles.
- Backgrounds.
- Map decorations.
- UI frames.
- Buttons.
- Collectible items.
- Achievement badges.
- Reward animations.
- Learning illustrations.
- Cultural illustrations.
- Ambient effects.

Với mỗi asset, mô tả:

- Mục đích.
- Màn hình sử dụng.
- Phong cách.
- Kích thước.
- Tỷ lệ.
- Định dạng.
- Yêu cầu transparency.
- Yêu cầu animation.
- Khả năng tái sử dụng.
- Chi phí sản xuất.
- Nguồn và giấy phép nếu sử dụng tài nguyên bên ngoài.

Xây dựng Art Bible quy định:

- Tỷ lệ nhân vật.
- Độ dày nét.
- Ánh sáng.
- Bóng đổ.
- Góc nhìn.
- Chất liệu.
- Mức độ chi tiết.
- Bảng màu.
- Biểu cảm.
- Phối cảnh.
- Quy tắc nhất quán giữa các asset.

Đề xuất workflow sản xuất asset bằng designer, bộ asset có giấy phép hoặc công cụ tạo ảnh khi phù hợp.

Nếu dùng công cụ AI tạo asset, phải có quy trình kiểm soát tính nhất quán. Không chấp nhận mỗi màn hình sử dụng một phong cách hình minh họa khác nhau.

Không tuyên bố đã tạo hoặc sở hữu asset nếu công cụ hiện tại không thực hiện được.

### PHASE 5.1 — AI COLLABORATION & VISUAL ASSET PRODUCTION PIPELINE

#### 5.1.1. Nguyên tắc bắt buộc

Bạn không bị giới hạn trong khả năng tạo giao diện bằng HTML, CSS, JavaScript, Canvas hoặc SVG.

Chủ sản phẩm có thể hỗ trợ cung cấp tài nguyên đồ họa được tạo bằng các công cụ AI chuyên về hình ảnh.

Ngoài ra, trên máy tính hiện tại có cài đặt Codex. Bạn được phép kiểm tra khả năng sử dụng Codex như một agent hỗ trợ sản xuất tài nguyên đồ họa, nếu môi trường và quyền hiện tại cho phép.

Vì vậy:

- Không hy sinh chất lượng thiết kế chỉ vì thiếu asset.
- Không sử dụng emoji thay thế nhân vật hoặc vật phẩm.
- Không vẽ nhân vật phức tạp bằng các hình tròn, hình chữ nhật và SVG đơn điệu.
- Không tự giới hạn thiết kế theo những tài nguyên hiện có trong repository.
- Không cố gắng hoàn thiện giao diện bằng placeholder kém chất lượng.
- Không sử dụng CSS gradient để thay thế những background cần illustration chuyên nghiệp.
- Không sử dụng icon phổ thông để thay thế toàn bộ hệ thống đồ họa có bản sắc riêng.

Nếu một màn hình cần tài nguyên đồ họa chất lượng cao, hãy chủ động xác định yêu cầu và tổ chức sản xuất tài nguyên đó.

Chất lượng sản phẩm cuối cùng quan trọng hơn việc cố gắng tự làm mọi thứ bằng code.

#### 5.1.2. Phân tích nhu cầu tài nguyên

Trong quá trình audit và redesign, hãy phân tích từng màn hình để xác định những tài nguyên còn thiếu.

**A. Character System**

- Linh vật chính.
- Nhân vật đồng hành.
- Giáo viên hướng dẫn.
- NPC tại từng vùng đất.
- Nhân vật hội thoại.
- Các sinh vật đặc trưng của thế giới.
- Avatar người học.
- Thú cưng.

**B. Character Expressions**

- Idle.
- Happy.
- Excited.
- Thinking.
- Confused.
- Sad.
- Encouraging.
- Correct answer.
- Incorrect answer.
- Celebration.
- Sleeping.
- Waving.
- Reading.
- Writing.
- Listening.

**C. Environment Assets**

- Làng cổ.
- Rừng trúc.
- Thư viện.
- Quán trà.
- Khu chợ.
- Học viện.
- Thư phòng.
- Núi non.
- Sông hồ.
- Thành phố.
- Cổng dịch chuyển.
- Khu vực thi đấu.

**D. Map Assets**

- Địa hình.
- Đảo.
- Đường đi.
- Cầu.
- Nhà cửa.
- Cây cối.
- Đèn lồng.
- Biển chỉ dẫn.
- Điểm bài học.
- Cửa ải.
- Kho báu.
- Mây.
- Sương.
- Thác nước.
- Các lớp tiền cảnh và hậu cảnh.

**E. Learning Assets**

- Flashcard illustrations.
- Hình minh họa từ vựng.
- Hình liên tưởng chữ Hán.
- Hình minh họa bộ thủ.
- Bối cảnh hội thoại.
- Đồ vật tương tác.
- Hình minh họa ngữ pháp.
- Hình ảnh văn hóa Trung Quốc.

**F. Reward & Collectible Assets**

- Huy hiệu.
- Ngọc bội.
- Cuộn thư.
- Bút lông.
- Sách cổ.
- Đồng xu.
- Rương phần thưởng.
- Trang phục.
- Thú cưng.
- Vật phẩm trang trí.
- Trophy.
- Khung avatar.

**G. UI Decorative Assets**

- Khung trang trí.
- Divider.
- Banner illustration.
- Panel background.
- Button texture.
- Decorative corner.
- Empty state illustration.
- Loading illustration.
- Error state illustration.
- Celebration illustration.

Không bắt buộc tạo toàn bộ tài nguyên trên. Phải lựa chọn dựa trên nhu cầu thực tế, mức độ ảnh hưởng đến trải nghiệm và khả năng tái sử dụng.

#### 5.1.3. Xây dựng Art Bible trước khi tạo ảnh

Trước khi yêu cầu sản xuất bất kỳ nhóm asset lớn nào, phải xây dựng một Art Bible — tài liệu quy chuẩn mỹ thuật của toàn bộ sản phẩm.

Tài liệu phải quy định:

- Phong cách minh họa.
- Mức độ cách điệu.
- Độ dày đường nét.
- Tỷ lệ cơ thể nhân vật.
- Hình dáng mắt, khuôn mặt và biểu cảm.
- Bảng màu chính xác.
- Mức độ bão hòa màu.
- Hướng ánh sáng.
- Cường độ bóng đổ.
- Chất liệu.
- Texture.
- Góc nhìn.
- Phối cảnh.
- Tỷ lệ đồ vật so với nhân vật.
- Mức độ chi tiết của foreground và background.
- Quy tắc sử dụng viền.
- Quy tắc tạo chiều sâu.
- Quy tắc thiết kế tài nguyên dành cho mobile.

Mỗi nhóm asset phải có visual reference hoặc mô tả chuẩn đủ chi tiết để AI tạo ảnh có thể duy trì phong cách nhất quán.

Không tạo hàng loạt ảnh trước khi phong cách mỹ thuật cơ bản được xác định.

Ưu tiên sản xuất một bộ asset mẫu để kiểm chứng định hướng.

#### 5.1.4. Asset Request System

Nếu cần chủ sản phẩm hỗ trợ tạo ảnh, bạn phải đưa ra yêu cầu cụ thể.

Không được chỉ nói: "Tôi cần một mascot dễ thương."

Thay vào đó, phải lập Asset Request đầy đủ thông tin.

Mỗi Asset Request cần có:

- Asset ID duy nhất.
- Tên asset.
- Mục đích sử dụng.
- Route sử dụng.
- Component sử dụng.
- Mức độ ưu tiên.
- Phong cách mỹ thuật.
- Mô tả hình ảnh.
- Prompt hoàn chỉnh bằng tiếng Anh.
- Negative prompt.
- Kích thước ảnh.
- Tỷ lệ ảnh.
- Yêu cầu nền trong suốt.
- Định dạng mong muốn.
- Số lượng biến thể.
- Yêu cầu consistency.
- Reference asset nếu có.
- Tên file đầu ra.
- Đường dẫn lưu file.
- Yêu cầu cắt hoặc tách layer.
- Kế hoạch animation.
- Tiêu chí kiểm tra chất lượng.

Prompt phải đủ chi tiết để chủ sản phẩm chỉ cần copy vào công cụ tạo ảnh mà không phải tự bổ sung nội dung.

#### 5.1.5. Ví dụ Asset Request

**Asset ID:** CHAR-001

**Name:** Main Learning Companion

**Priority:** P0

**Purpose:** Linh vật chính đồng hành với người học xuyên suốt ứng dụng.

**Usage:**

- Landing page.
- Dashboard.
- Lesson guidance.
- Correct answer feedback.
- Lesson completion.
- Empty states.

**Output:**

- Resolution: 1024x1024.
- Background: Transparent.
- Format: PNG.
- Full body.
- No embedded text.
- No watermark.
- Character centered with sufficient padding.

**Image generation prompt:**

```text
Create an original mascot character for Hanzi World, a premium Chinese language learning adventure application.

Design a small, charming red panda scholar wearing a simple traditional Chinese-inspired outfit with a jade-green scarf and a tiny educational travel satchel.

Use a professionally illustrated cozy adventure game art style, soft organic outlines, carefully controlled warm colors, subtle hand-painted textures, expressive eyes, appealing proportions and a recognizable silhouette.

The character should feel intelligent, curious, friendly and encouraging rather than excessively childish.

Use warm cream, muted terracotta, jade green and natural reddish-brown colors.

Full-body character, three-quarter front view, neutral standing pose, isolated on a transparent background.

Maintain clean silhouettes suitable for animation and future expression variations.

The design must be original and must not reproduce mascots from existing educational applications.
```

**Negative prompt:**

```text
Generic AI mascot, plastic 3D render, photorealism, excessive gradients, neon colors, complex costume, overly detailed accessories, inconsistent anatomy, extra limbs, text, watermark, cropped body, random background, excessive gloss.
```

**Filename:** `mascot-main-idle.png`

**Target directory:** `assets/source/characters/main-mascot/`

**Acceptance criteria:**

- Nhân vật có bản sắc dễ nhận diện.
- Có thể tái sử dụng ở nhiều kích thước.
- Dễ dàng tạo thêm pose và biểu cảm.
- Không bị cắt mất tay, chân hoặc đuôi.
- Phù hợp với Art Bible.
- Có thể tích hợp animation mà không cần vẽ lại hoàn toàn.

Đây chỉ là ví dụ. Hình dáng linh vật thực tế phải được lựa chọn dựa trên Art Direction đã thống nhất.

#### 5.1.6. Quản lý tính nhất quán của nhân vật

Không được tạo lại nhân vật từ đầu cho mỗi màn hình bằng một prompt độc lập.

Sau khi mascot hoặc nhân vật chính được phê duyệt, sử dụng hình ảnh đó làm Character Reference.

Tạo Character Sheet bao gồm:

- Front view.
- Three-quarter view.
- Side view.
- Back view.
- Facial expressions.
- Hand gestures.
- Body poses.
- Outfit details.
- Color reference.
- Proportion reference.

Mọi ảnh được tạo sau đó phải tham chiếu Character Sheet và Art Bible.

Giữ nguyên:

- Khuôn mặt.
- Màu mắt.
- Tỷ lệ cơ thể.
- Trang phục.
- Đặc điểm nhận diện.
- Phong cách đường nét.
- Chất liệu minh họa.

Chỉ thay đổi tư thế, hành động hoặc biểu cảm theo mục đích sử dụng.

Nếu kết quả tạo ảnh không nhất quán, phải yêu cầu tạo lại hoặc chỉnh sửa trước khi tích hợp.

Không đưa các nhân vật có ngoại hình sai lệch vào sản phẩm chỉ để hoàn thành số lượng asset.

#### 5.1.7. Thiết kế asset dành cho animation

Nếu một tài nguyên cần chuyển động, phải xác định phương pháp animation trước khi tạo ảnh.

**Layer-based animation**

Yêu cầu tách riêng:

- Đầu.
- Thân.
- Tay trái.
- Tay phải.
- Chân.
- Đuôi.
- Mắt.
- Miệng.
- Phụ kiện.

Các layer phải sử dụng hệ tọa độ và tỷ lệ nhất quán, đủ vùng chồng lấn tại khớp nối.

Không giả định AI tạo ảnh có thể xuất layer chính xác. Nếu công cụ không hỗ trợ, phải đề xuất quy trình tách layer thủ công hoặc chọn sprite animation.

**Sprite animation**

Đối với animation theo từng frame, yêu cầu:

- Các frame có kích thước bằng nhau.
- Nhân vật không thay đổi tỷ lệ.
- Vị trí gốc của nhân vật nhất quán.
- Không thay đổi màu sắc và ánh sáng giữa các frame.
- Có đủ khoảng trống.
- Không chồng lấn giữa các frame.
- Nền trong suốt.
- Animation loop mượt.

Có thể yêu cầu các trạng thái:

- Idle breathing.
- Blinking.
- Walking.
- Waving.
- Reading.
- Writing.
- Jumping.
- Celebration.

**Parallax environment**

Đối với background có chiều sâu, yêu cầu tách:

- Sky layer.
- Distant mountain layer.
- Cloud layer.
- Background vegetation.
- Midground buildings.
- Ground layer.
- Foreground decorations.
- Ambient effect layer.

Không gộp tất cả thành một hình ảnh nếu cần tạo hiệu ứng parallax hoặc tương tác độc lập.

**Animation strategy**

Lựa chọn kỹ thuật phù hợp:

- CSS transforms.
- Motion.
- GSAP.
- Sprite sheets.
- PixiJS.
- Rive.
- Lottie.

Không sử dụng video nặng chỉ để tạo một animation đơn giản.

Không yêu cầu PNG tự có khả năng animation. Phải xác định rõ phương pháp biến tài nguyên tĩnh thành chuyển động.

#### 5.1.8. Chủ động phối hợp với Codex trên máy tính

Kiểm tra xem Codex CLI hoặc công cụ Codex tương thích có được cài đặt và truy cập từ môi trường hiện tại hay không.

Có thể kiểm tra bằng cách:

- Xác định executable có tồn tại.
- Kiểm tra version.
- Đọc help và danh sách capability.
- Kiểm tra MCP hoặc công cụ tạo hình ảnh được cấu hình.
- Kiểm tra quyền truy cập workspace.

Không mặc định rằng mọi phiên bản Codex đều có khả năng trực tiếp tạo ảnh.

Nếu Codex có công cụ tạo ảnh hoặc image generation workflow phù hợp, có thể giao nhiệm vụ sản xuất asset cho Codex.

Mỗi nhiệm vụ phải cung cấp:

- Asset ID.
- Art Bible.
- Reference image.
- Prompt.
- Negative prompt.
- Output requirements.
- Output directory.
- Quality criteria.

Codex chỉ nên thực hiện nhiệm vụ liên quan đến tài nguyên được giao. Không được tự ý sửa nghiệp vụ, thay đổi database hoặc chỉnh sửa các file frontend không liên quan.

Không tự ý cài thêm công cụ trả phí, gọi API phát sinh chi phí hoặc sử dụng API key chưa được chủ sản phẩm cấp phép.

Không bỏ qua sandbox, quyền truy cập hoặc cơ chế xác nhận của công cụ.

Sau khi Codex hoàn thành, phải kiểm tra file thực tế:

- File có tồn tại không?
- Định dạng có chính xác không?
- Độ phân giải có đúng không?
- Nền có trong suốt không?
- Nhân vật có nhất quán không?
- Asset có đúng Art Direction không?
- Có lỗi hình ảnh hoặc chi tiết thừa không?

Không được tuyên bố đã tạo asset nếu chỉ tạo prompt, mô tả hoặc file SVG không đáp ứng yêu cầu mỹ thuật.

Nếu Codex không có khả năng tạo ảnh, chuyển nhiệm vụ sang quy trình Asset Request dành cho chủ sản phẩm.

#### 5.1.9. Asset Production Queue

Tạo file: `docs/redesign/asset-production-queue.md`

Quản lý trạng thái từng tài nguyên:

- REQUIRED.
- PROMPT_READY.
- WAITING_FOR_USER.
- ASSIGNED_TO_CODEX.
- GENERATED.
- NEEDS_REVISION.
- APPROVED.
- OPTIMIZED.
- INTEGRATED.
- VERIFIED.

Mỗi asset cần xác định những màn hình hoặc component đang phụ thuộc vào nó.

Phân loại mức độ ưu tiên:

- P0: Quyết định bản sắc thương hiệu hoặc chặn các màn hình quan trọng.
- P1: Cần để hoàn thiện trải nghiệm cốt lõi.
- P2: Tăng chất lượng thị giác và cảm xúc.
- P3: Tài nguyên mở rộng trong tương lai.

Không yêu cầu chủ sản phẩm tạo hàng trăm ảnh cùng lúc.

Hãy gom thành các batch nhỏ theo nhóm tài nguyên có chung phong cách, ưu tiên kiểm chứng chất lượng trước khi sản xuất hàng loạt.

#### 5.1.10. Asset Manifest

Tạo một manifest có thể đọc được bằng chương trình: `assets/asset-manifest.json`

Mỗi tài nguyên cần có metadata:

- id.
- category.
- name.
- sourcePath.
- optimizedPath.
- referenceIds.
- format.
- width.
- height.
- sizeBytes.
- transparent.
- animationType.
- usedBy.
- license.
- generationSource.
- status.
- version.

Manifest được sử dụng để theo dõi tài nguyên, tránh trùng lặp và hỗ trợ các AI Agent tiếp theo hiểu được toàn bộ hệ thống đồ họa.

#### 5.1.11. Cấu trúc thư mục tài nguyên

Tổ chức theo hướng:

```text
assets/
  source/
    references/
    characters/
    environments/
    maps/
    illustrations/
    collectibles/
    ui/
  optimized/
    characters/
    environments/
    maps/
    illustrations/
    collectibles/
    ui/
  animations/
    sprites/
    rive/
    lottie/
  asset-manifest.json

docs/
  redesign/
    art-bible.md
    asset-production-queue.md
    asset-requests/
    asset-prompts/
    asset-review/
    animation-specifications/
```

Không ghi đè ảnh gốc đã được phê duyệt khi thực hiện tối ưu.

Giữ phiên bản nguồn để có thể chỉnh sửa hoặc sản xuất thêm biến thể sau này.

#### 5.1.12. Tối ưu tài nguyên trước khi tích hợp

Kiểm tra và thực hiện khi cần:

- Remove background.
- Crop transparent padding.
- Resize.
- Compress.
- Convert PNG sang WebP hoặc AVIF.
- Tách sprite.
- Tách layer.
- Chuẩn hóa kích thước.
- Tạo responsive variants.
- Tạo thumbnails.
- Kiểm tra alpha channel.
- Tạo sprite atlas.

Ưu tiên dùng script có thể tái sử dụng với Python, Pillow hoặc Sharp nếu phù hợp.

Không làm giảm chất lượng hình ảnh đáng kể chỉ để giảm dung lượng.

Không tải toàn bộ tài nguyên của tất cả vùng đất khi người dùng mới mở ứng dụng.

Thiết kế lazy loading, caching và CDN delivery phù hợp với React + Vite static deployment.

Đối với hiệu ứng có thể thực hiện nhẹ bằng CSS hoặc Motion thì không cần sản xuất thêm ảnh.

#### 5.1.13. Tích hợp tài nguyên vào giao diện

Không chỉ đặt một ảnh đẹp vào giữa component rồi coi đó là hoàn thành.

Phải sử dụng asset để tạo ra trải nghiệm có chiều sâu:

- Nhân vật phản ứng theo hành động của người học.
- Background thay đổi theo vùng đất.
- Đồ vật môi trường có chuyển động nhẹ.
- Điểm bài học có phản hồi khi tương tác.
- Mascot biểu cảm khi trả lời đúng hoặc sai.
- Vật phẩm có animation khi được mở khóa.
- Bản đồ có cảm giác khám phá.
- Hội thoại có thay đổi biểu cảm.
- Màn hình hoàn thành tạo cảm giác đạt được thành tựu.

Mỗi hiệu ứng phải phục vụ mục tiêu học tập, trải nghiệm hoặc cảm xúc.

Không thêm animation liên tục gây mất tập trung.

Nội dung chữ Hán, Pinyin, tiếng Anh và tiếng Việt phải được render bằng HTML có thể lựa chọn, tìm kiếm và hỗ trợ accessibility. Không nhúng chữ học tập trực tiếp vào ảnh minh họa nếu không có lý do đặc biệt.

#### 5.1.14. Quy trình khi thiếu asset

1. Xác định vai trò của asset trong trải nghiệm.
2. Kiểm tra asset hiện có có thể tái sử dụng không.
3. Nếu không, tạo Asset Request.
4. Kiểm tra khả năng giao nhiệm vụ cho Codex.
5. Nếu Codex không thể thực hiện, gửi prompt hoàn chỉnh cho chủ sản phẩm.
6. Trong thời gian chờ tài nguyên, tiếp tục các công việc không phụ thuộc asset.
7. Khi nhận được ảnh, kiểm tra chất lượng và tối ưu.
8. Tích hợp asset vào component.
9. Xây dựng animation và interaction.
10. Kiểm thử trên trình duyệt thực tế.

Có thể sử dụng placeholder tạm thời để kiểm tra layout, nhưng phải đánh dấu rõ và không được coi màn hình đó đã hoàn thành về mặt thẩm mỹ.

#### 5.1.15. Deliverables bổ sung

Ngoài các tài liệu được yêu cầu trong Master Prompt, phải cung cấp:

1. Art Bible hoàn chỉnh.
2. Asset Inventory.
3. Asset Production Queue.
4. Character Consistency Guide.
5. Environment Design Guide.
6. Bộ prompt tạo ảnh theo từng nhóm asset.
7. Animation Asset Specifications.
8. Asset Manifest.
9. Asset Quality Review Report.
10. Danh sách asset cần chủ sản phẩm hỗ trợ.
11. Danh sách asset có thể giao cho Codex.
12. Danh sách asset đã tích hợp thành công.

Trong giai đoạn audit ban đầu, chỉ lập chiến lược và yêu cầu asset mẫu. Không tự ý sản xuất hàng loạt hoặc thay đổi toàn bộ giao diện trước khi Art Direction được phê duyệt.

Mục tiêu cuối cùng là xây dựng một sản phẩm có cảm giác được thiết kế bởi đội ngũ gồm Product Designer, Illustrator, Motion Designer và Frontend Engineer thực thụ, thay vì một website chỉ được tạo ra từ các component UI có sẵn.

## 11. PHASE 6 — Motion Design System

Animation phải phục vụ cảm xúc, hướng dẫn thao tác hoặc phản hồi hành động.

Phân loại:

### Ambient animation

- Mây trôi.
- Nước chuyển động.
- Lá cây lay động.
- Ánh sáng.
- Nhân vật idle.
- Các chi tiết môi trường.

### Interaction animation

- Hover.
- Press.
- Select.
- Drag and drop.
- Unlock.
- Progress update.

### Educational animation

- Thứ tự nét chữ Hán.
- Cấu tạo chữ.
- Ghép bộ thủ.
- Cấu trúc câu.
- Phản hồi câu trả lời.

### Reward animation

- Hoàn thành nhiệm vụ.
- Nhận XP.
- Mở khóa vùng đất.
- Nhận vật phẩm.
- Lên cấp.

### Transition animation

- Chuyển bài học.
- Chuyển màn hình.
- Mở hội thoại.
- Di chuyển trên bản đồ.

Đề xuất duration, easing, trigger, trạng thái bắt đầu và kết thúc cho từng nhóm.

Ưu tiên CSS và Motion cho tương tác thông thường; cân nhắc GSAP, Rive, Lottie hoặc PixiJS khi thực sự cần thiết.

Không sử dụng đồng thời nhiều engine animation nếu không có lý do kỹ thuật rõ ràng.

Hỗ trợ prefers-reduced-motion và thiết bị cấu hình thấp.

Không để animation cản trở tiến trình học hoặc tạo cảm giác chờ đợi không cần thiết.

## 12. PHASE 7 — Tái thiết kế User Journey

Thiết kế lại hành trình:

Truy cập lần đầu → hiểu giá trị sản phẩm → chọn mục tiêu → bắt đầu bài học → nhận phản hồi → hoàn thành bài học → nhận phần thưởng → khám phá mục tiêu tiếp theo → quay lại ôn tập.

Phân tích các điểm có thể khiến người dùng rời bỏ.

Xây dựng retention strategy dựa trên:

- Tiến bộ có thể nhìn thấy.
- Mục tiêu nhỏ và rõ ràng.
- Nhiệm vụ vừa sức.
- Cảm giác khám phá.
- Câu chuyện xuyên suốt.
- Linh vật đồng hành.
- Cá nhân hóa.
- Sưu tập thành tích.
- Ôn tập đúng thời điểm.

Không sử dụng dark patterns, thông báo gây áp lực hoặc cơ chế ép người dùng duy trì streak bằng mọi giá.

## 13. Các nguyên tắc chống giao diện AI đại trà

TUYỆT ĐỐI tránh:

- Mọi nội dung đều nằm trong card bo góc.
- Gradient tím xanh tùy tiện.
- Glassmorphism tràn lan.
- Emoji thay thế icon hoặc illustration.
- Hàng loạt badge không có ý nghĩa.
- Bố cục bento grid cho mọi màn hình.
- Màu accent thay đổi thiếu hệ thống.
- Hình khối SVG sơ sài thay cho asset chất lượng cao.
- Typography thiếu phân cấp.
- Shadow mạnh và thiếu nhất quán.
- Animation bounce cho mọi nút.
- Quá nhiều khoảng trống vô nghĩa.
- Dashboard mang phong cách template quản trị.
- Trang trí quá mức làm lu mờ nội dung học tập.

Hãy tạo cảm giác sản phẩm được một đội ngũ designer và illustrator chuyên nghiệp xây dựng, không phải kết quả của việc ghép các component từ UI library.

## 14. Ràng buộc kỹ thuật

- Giữ React + Vite static deployment.
- Không chuyển sang Next.js SSR nếu không có lý do đặc biệt.
- Không làm thay đổi nghiệp vụ backend tùy tiện.
- Không phá vỡ API contracts.
- Không thay thế dữ liệu thật bằng mock data.
- Không hardcode đáp án hoặc kết quả chấm điểm chính thức.
- Không phá vỡ Better Auth.
- Không thay đổi database schema chỉ để phục vụ trang trí giao diện.
- Ưu tiên lazy loading.
- Tối ưu WebP, AVIF và SVG khi phù hợp.
- Sử dụng CDN và browser caching.
- Không lưu secret trong frontend.
- Hỗ trợ desktop, tablet và mobile.
- Kiểm soát bundle size.
- Có fallback cho thiết bị yếu.
- Không gây memory leak từ animation, canvas hoặc event listener.

Đề xuất performance budget và cách đo thực tế cho từng màn hình quan trọng.

Mục tiêu là animation mượt nhưng không làm tăng đáng kể chi phí server.

## 15. Deliverables bắt buộc

Tạo thư mục `docs/redesign/` với các tài liệu:

1. `01-current-ui-audit.md`
2. `02-competitor-analysis.md`
3. `03-art-direction-concepts.md`
4. `04-selected-visual-strategy.md`
5. `05-design-system-v2.md`
6. `06-screen-redesign-specification.md`
7. `07-asset-production-plan.md`
8. `08-motion-design-system.md`
9. `09-user-journey-and-retention.md`
10. `10-frontend-migration-plan.md`
11. `11-performance-budget.md`
12. `12-acceptance-criteria.md`

Lưu screenshot hiện trạng theo từng route vào thư mục `audit-screenshots`.

Tạo thêm một bảng inventory toàn bộ component, phân loại:

- KEEP.
- RESTYLE.
- REFACTOR.
- REPLACE.
- REMOVE.
- CREATE NEW.

Mỗi component phải có lý do, file liên quan, mức độ ưu tiên và dependency.

Kèm theo các deliverables về asset ở mục 5.1.15. Có thể liên kết giữa tài liệu thay vì sao chép cùng một nội dung nhiều lần. Phải phân biệt deliverable kế hoạch với báo cáo thực thi: chưa sản xuất hoặc tích hợp asset thì chỉ ghi trạng thái dự kiến/chưa thực hiện, không ghi nhận là đã hoàn thành.

## 16. Chiến lược triển khai

Sau khi hoàn thành audit và lựa chọn Art Direction, xây dựng một vertical slice — lát cắt sản phẩm hoàn chỉnh — gồm:

- Landing page.
- Dashboard học viên.
- Một vùng Adventure Map.
- Một bài học thực tế.
- Một màn hình luyện chữ Hán.
- Màn hình hoàn thành bài học.

Vertical slice phải sử dụng dữ liệu và API thực tế khi đã có, có thiết kế nhất quán, responsive và animation đúng định hướng.

Chỉ mở rộng redesign ra toàn bộ sản phẩm sau khi vertical slice đạt chất lượng mong muốn và được chủ sản phẩm phê duyệt.

Chia roadmap theo milestone, có mức độ ưu tiên P0, P1, P2 và P3.

Mỗi milestone phải có deliverable, tiêu chí nghiệm thu, rủi ro và phương án rollback.

## 17. Definition of Done

Giao diện mới chỉ được coi là đạt yêu cầu khi:

- Có bản sắc thương hiệu rõ ràng.
- Nhìn vào có thể nhận ra đây là sản phẩm học tiếng Trung.
- Hoạt hình và minh họa tạo cảm hứng học tập.
- Người dùng biết mình cần làm gì tiếp theo.
- Các màn hình có ngôn ngữ thiết kế thống nhất.
- Animation mượt và có mục đích.
- Nội dung học tập luôn dễ đọc và dễ thao tác.
- Không làm mất các tính năng đang hoạt động.
- Không có lỗi responsive nghiêm trọng.
- Không có lỗi console hoặc memory leak rõ ràng.
- Không có dữ liệu giả thay thế nghiệp vụ thật.
- Có bằng chứng so sánh before/after.
- Có kết quả build và kiểm thử.
- Các vấn đề chưa hoàn thành được ghi nhận trung thực.

## 18. Yêu cầu thực thi ngay

Bắt đầu bằng việc rà soát repository, đọc tài liệu nghiệp vụ và trải nghiệm website hiện tại bằng trình duyệt.

Không sửa giao diện ngay.

Không bắt đầu bằng việc đổi theme, CSS hoặc cài thêm UI library.

Hãy hoàn thành toàn bộ audit, đề xuất ba hướng Art Direction, xác định hướng thiết kế phù hợp nhất, lập danh sách asset cần sản xuất và xây dựng chiến lược cải tổ.

Cuối báo cáo, trình bày rõ:

- Sản phẩm hiện tại đang thiếu điều gì?
- Vì sao giao diện chưa tạo cảm hứng?
- Điều gì cần giữ lại?
- Điều gì cần loại bỏ?
- Điều gì cần xây dựng lại?
- Phần nào cần asset đồ họa thực sự?
- Chiến lược nào mang lại tác động lớn nhất?
- Nên bắt đầu từ màn hình nào?
- Chi phí kỹ thuật và rủi ro của từng phương án?
- Asset nào cần chủ sản phẩm tạo bằng AI, asset nào có thể giao cho Codex?
- Prompt tạo ảnh đầy đủ, đường dẫn file cần nhận và cách kiểm tra chất lượng là gì?

Dừng tại giai đoạn chiến lược để chủ sản phẩm đánh giá trước khi thực hiện redesign toàn diện.

---

## Phụ lục A — Định hướng mỹ thuật và ưu tiên sản xuất đề xuất

Các ví dụ dưới đây là định hướng tham khảo, không áp đặt trước khi audit và lựa chọn Art Direction.

- **Môi trường có chiều sâu:** Cổ trấn, rừng trúc, núi non, học viện, thư viện. Mỗi địa điểm đại diện cho một nhóm kiến thức hoặc cấp độ học tập.
- **Linh vật có tính cách:** Có biểu cảm, trạng thái, hành động và vai trò đồng hành. Không chỉ là hình ảnh tĩnh đặt ở góc màn hình.
- **Không gian học tập theo chủ đề:** Học viết tại thư phòng, luyện nghe tại quán trà, học từ vựng tại khu chợ, ôn tập tại thư viện.
- **Hệ thống vật phẩm riêng:** Huy hiệu, ngọc bội, sách cổ, cuộn thư, bút lông và vật phẩm sưu tập được thiết kế đồng nhất.

### Tỷ lệ định hướng học tập và giải trí

| Màn hình | Học tập, chức năng | Đồ họa, cảm xúc |
|---|---:|---:|
| Landing Page | 30% | 70% |
| Dashboard | 55% | 45% |
| Adventure Map | 30% | 70% |
| Bài học | 85% | 15% |
| Luyện viết chữ | 90% | 10% |
| Hội thoại nhập vai | 50% | 50% |
| Kiểm tra, thi đấu | 95% | 5% |
| Phần thưởng | 25% | 75% |
| Admin CMS | 100% | 0% |

Đây là tỷ lệ định hướng ưu tiên thiết kế, không phải tỷ lệ diện tích màn hình bắt buộc.

### Thứ tự sản xuất asset gợi ý

| Giai đoạn | Tài nguyên | Mục đích |
|---|---|---|
| P0 | Art Bible + Moodboard | Chốt phong cách |
| P0 | Mascot chính + Character Sheet | Nhận diện thương hiệu |
| P0 | Một bản đồ vùng đất hoàn chỉnh | Kiểm chứng chất lượng thị giác |
| P0 | Một bối cảnh học tập | Kiểm chứng trải nghiệm bài học |
| P1 | 10–15 biểu cảm mascot | Tương tác học tập |
| P1 | 20–30 asset môi trường | Tái sử dụng trên bản đồ |
| P1 | 15–20 vật phẩm | Phần thưởng |
| P2 | Sprite animation | Tăng sức sống |
| P2 | Bối cảnh hội thoại | Học tập nhập vai |
| P3 | Các vùng đất mở rộng | Phát triển nội dung |

Số lượng trên là đề xuất khởi đầu, cần điều chỉnh sau khi kiểm tra sản phẩm thực tế.

### Phân công AI

| Agent | Trách nhiệm |
|---|---|
| Claude Code | Chiến lược, UX, Art Direction, tích hợp frontend |
| ChatGPT Image Generation hoặc AI tạo ảnh khác | Minh họa, nhân vật, bối cảnh, vật phẩm |
| Codex | Sản xuất asset nếu có công cụ tạo ảnh, xử lý ảnh, script tối ưu |
| Python | Tách sprite, resize, nén ảnh, xử lý nền |
| Chủ sản phẩm | Kiểm duyệt thẩm mỹ và lựa chọn định hướng |

Không giả định Codex có capability tạo ảnh trước khi kiểm tra. Khi cần hỗ trợ từ chủ sản phẩm, hãy đưa prompt cụ thể kèm reference và tên file, không chỉ mô tả chung chung.

## Phụ lục B — Các cổng phê duyệt và cách tiếp tục giữa các phiên làm việc

- **Gate A — Audit & Strategy:** Đọc source, kiểm tra website, lập chiến lược, đề xuất Art Direction, Art Bible, danh sách asset mẫu và kế hoạch triển khai. Dừng để chủ sản phẩm phê duyệt. Đây là phạm vi được yêu cầu thực hiện ngay.
- **Gate B — Pilot Assets:** Sau khi Art Direction được phê duyệt, sản xuất nhóm asset mẫu nhỏ và kiểm tra bằng hình ảnh thực tế. Không sản xuất hàng loạt trước khi mẫu được duyệt.
- **Gate C — Vertical Slice:** Sau khi có asset cần thiết, triển khai sáu màn hình đại diện theo mục 16. Kiểm tra API, dữ liệu thật, UI/UX, responsive, animation và hiệu năng. Dừng để chủ sản phẩm đánh giá.
- **Gate D — Rollout:** Chỉ sau khi lát cắt được phê duyệt mới mở rộng toàn bộ giao diện theo milestone. Kiểm tra hồi quy và ghi rõ những phần chưa đạt.

Ghi lại quyết định đã được phê duyệt, các vấn đề còn mở, asset đang chờ và bước tiếp theo vào `docs/redesign/STATUS.md` để Claude, Codex hoặc agent khác có thể tiếp tục từ trạng thái chính xác mà không phải phân tích lại từ đầu. Các mốc phê duyệt không phải quyền tự động sửa code hay phát sinh chi phí.
