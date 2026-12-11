# 100 bài nhập môn — HSK 3.0 cấp 1

Nội dung cho 10 hành trình × 10 bài (70 bài học từ, 20 bài luyện tập, 10 bài kiểm tra) phủ đủ 500 từ cấp 1 của chuẩn HSK 3.0. Đây là nội dung luyện tập theo danh mục cấp 1, **không phải đề thi hay tài liệu chính thức của HSK**.

## Nguồn và giấy phép

| Phần | Nguồn | Giấy phép / ghi chú |
|---|---|---|
| Danh mục 500 từ, ký hiệu từ loại | 《国际中文教育中文水平等级标准》GF0025-2021, cấp 1 | Chuẩn quốc gia; chỉ dùng danh mục từ (sự kiện), không chép phần diễn giải |
| Bản chép danh mục | [elkmovie/hsk30](https://github.com/elkmovie/hsk30) `wordlist.txt` (OCR từ Pleco) | MIT. Tác giả ghi "chưa soát kỹ", nên mọi mục được đối chiếu thêm |
| Đối chiếu danh mục, phồn thể | [drkameleon/complete-hsk-vocabulary](https://github.com/drkameleon/complete-hsk-vocabulary) `wordlists/exclusive/new/1.json` | MIT. Chỉ dùng để kiểm tra danh mục và lấy dạng phồn thể. **Không** dùng nghĩa CC-CEDICT (CC BY-SA) của bộ này |
| Pinyin | Chọn tay theo nghĩa cấp 1 cho các mục đa âm; kiểm tra tự động: thứ tự âm tiết đầu khớp thứ tự của danh mục chuẩn, số âm tiết = số chữ | Dữ kiện |
| Nghĩa Việt/Anh, ghi chú, câu ví dụ, tiêu đề bài, câu hỏi | Soạn mới cho dự án (AI soạn nháp, người duyệt sửa) | Nội dung gốc của dự án, `source = hsk30-l1-original` |

Ngày lấy nguồn: 2026-12-11. Không dùng câu Tatoeba hay nghĩa từ điển có điều kiện chia sẻ lại.

## Tệp

- `base.json`: danh mục chuẩn (500 từ, `official` giữ nguyên dòng gốc, pinyin đã duyệt, phồn thể) và cách chia 10 hành trình × 7 bài học từ (7–8 từ mỗi bài, không trùng).
- `drafts/jNN.json`: nghĩa, ghi chú, câu ví dụ (chữ Hán, pinyin, Việt, Anh) và tiêu đề bài của từng hành trình.
- Seed sinh ra: `backend/seed/hsk1-v1.sql` (không sửa tay).

## Quy ước

- Pinyin của từ dùng thanh gốc (citation). Câu ví dụ ghi biến điệu của 一/不 (yí gè, bú shì), không ghi biến điệu thanh 3. Có dấu `'` trước âm tiết a/o/e (nǚ'ér). 儿化 viết liền âm tiết trước (nǎr).
- Câu ví dụ chỉ dùng chữ của các từ đã học tới hết hành trình đó; câu ngắn, có dấu câu cuối.
- Bài học từ (phiên bản 2) là một chuỗi chặng quanh cùng nhóm 7–8 từ, 16 câu, đạt 70%: thẻ từ mới → **Ghép nghĩa** (2 vòng ≤ 4 cặp; hai từ cùng nghĩa như 他们/她们 không chung vòng khi chia được) → **Ghép cách đọc** (2 vòng; không có hai cách đọc trùng như 他/她 trong một vòng) → **Chọn nghĩa** (3 câu chọn nghĩa, 2 câu chọn chữ theo nghĩa) → **Chọn cách đọc** (2) → **Điền từ vào câu** (2) → **Gõ pinyin và chữ Hán** (1 + 2). Các chặng chọn từ ưu tiên từ ít được hỏi để mọi từ đều được ôn. Phiên bản 1 (chỉ chọn nghĩa và gõ) vẫn còn trong DB cho lượt làm bài cũ.
- Luyện tập (sau bài 3 và bài 7): 10 câu trộn gồm điền từ vào câu ví dụ (có kèm bản dịch), chọn chữ, chọn cách đọc, gõ pinyin, gõ chữ Hán. Đạt 70%.
- Kiểm tra cuối hành trình: 16 câu trên cả 7 bài. Đạt 80% mới mở hành trình sau.
- Đáp án nhiễu: không trùng nghĩa (so từng nghĩa con), không chứa nhau, không thuộc nhóm gần nghĩa khai báo trong bộ sinh (听到/听见, 能/会, 想/要…). Câu chọn cách đọc dùng biến thể thanh của chính từ đó và bỏ từ có 一/不. Câu gõ pinyin chỉ dùng từ mà mọi âm tiết đều có dấu thanh.

## Quy trình

```bash
node scripts/content/validate-hsk1.mjs            # kiểm tra mọi bản soạn (0 lỗi mới được sinh seed)
node scripts/content/build-hsk1-seed.mjs          # sinh backend/seed/hsk1-v1.sql
node scripts/content/build-hsk1-seed.mjs --preview hsk1-j05-q   # xem nhanh câu hỏi của các bài khớp tiền tố
npm run db:migrate --prefix backend && npm run db:seed --prefix backend
```

Validator kiểm: đủ trường, độ dài nghĩa/ghi chú, nghĩa Việt không chứa chữ Hán, câu ví dụ chứa từ, chỉ dùng chữ đã học, pinyin hợp lệ và số âm tiết khớp số chữ (tính 儿化), cảnh báo câu dài hoặc thiếu dấu câu.

Seed chạy lại không ghi đè bản ghi đã có. Muốn sửa nội dung đã phát hành, sửa qua CMS (bản mới của bài) hoặc tăng phiên bản seed (`VERSION` theo loại bài trong bộ sinh): seed thêm phiên bản mới, chuyển `current_version` của bài hệ thống chưa sửa qua CMS và cập nhật bản sao CMS; lượt làm bài cũ vẫn gắn với phiên bản cũ. Thẻ từ mới (`intro`) không sửa trong CMS; khi CMS đăng bản mới, thẻ của bản trước được giữ nguyên.

## Đã duyệt

Người duyệt đọc toàn bộ 500 mục: nghĩa theo từng nghĩa con ở cấp 1, độ tự nhiên của câu ví dụ, pinyin và biến điệu. Đã sửa: câu gò (我介绍, 我们见面，很高兴, 北京在中国北, 他在我左…), lượng từ không có ở cấp 1 (件, 朵: đặt lại câu không cần lượng từ), câu ví dụ trùng nhau giữa các từ, pinyin `Zhè gè` → `Zhège`, biến điệu `bùyòng` → `búyòng`. Vẫn còn một số câu đơn giản lặp mẫu (我…去北京) do vốn chữ ở cấp 1 còn ít; nên cho giáo viên duyệt lại trước khi dùng chính thức.
