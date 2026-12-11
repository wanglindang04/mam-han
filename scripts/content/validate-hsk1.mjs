// Kiểm tra bản soạn nội dung 100 bài nhập môn (HSK 3.0 cấp 1) trước khi tạo seed.
// Chạy: node scripts/content/validate-hsk1.mjs [j01 j02 ...]   (bỏ trống = kiểm tra mọi bản soạn đang có)
// Thoát mã 1 nếu có lỗi; cảnh báo chỉ in ra để người duyệt xem.
import { existsSync, readFileSync } from "node:fs";

const root = "content/hsk30-l1";
const base = JSON.parse(readFileSync(`${root}/base.json`, "utf8"));
const syllables = new Set([
  ...JSON.parse(readFileSync("src/features/input/pinyin-syllables.json", "utf8")),
  "en", "eng", "lo", "nve", "shei",
]);

// #region Pinyin: tách âm tiết (có quay lui), đếm âm tiết
const toneMarks = { ā: "a", á: "a", ǎ: "a", à: "a", ē: "e", é: "e", ě: "e", è: "e", ī: "i", í: "i", ǐ: "i", ì: "i", ō: "o", ó: "o", ǒ: "o", ò: "o", ū: "u", ú: "u", ǔ: "u", ù: "u", ǖ: "v", ǘ: "v", ǚ: "v", ǜ: "v", ü: "v" };
const plainOf = (text) => [...text.toLowerCase()].map((char) => toneMarks[char] ?? char).join("");

/** Tách một cụm pinyin thành âm tiết; "r" cuối cụm (sau một âm tiết) là 儿化, đánh dấu bằng "+r". */
function splitWord(plain, first = true) {
  if (!plain) return [];
  if (plain === "r" && !first) return ["+r"];
  for (let size = Math.min(6, plain.length); size > 0; size -= 1) {
    const head = plain.slice(0, size);
    if (head === "r" || !syllables.has(head)) continue;
    const rest = splitWord(plain.slice(size), false);
    if (rest) return [head, ...rest];
  }
  return null;
}

/** Số âm tiết (tính cả 儿化 như một chữ 儿) của một câu pinyin, hoặc null nếu có đoạn không hợp lệ. */
function countSyllables(pinyin) {
  let total = 0;
  for (const token of pinyin.split(/[\s'’,.!?;:，。！？、“”"()（）-]+/).filter(Boolean)) {
    const parts = splitWord(plainOf(token));
    if (!parts) return null;
    total += parts.length;
  }
  return total;
}

/** Số chữ Hán cần đọc: 儿化 được tính là một "âm tiết" +r ở phía pinyin nên giữ nguyên số chữ. */
function countHanzi(text) {
  return [...text].filter((char) => /\p{Script=Han}/u.test(char)).length;
}
// #endregion

// #region Chữ đã học tới từng hành trình
const wordsById = new Map(base.words.map((word) => [word.id, word]));
const knownByJourney = new Map();
const known = new Set();
for (const journey of base.journeys) {
  for (const lesson of journey.lessons) {
    for (const id of lesson.words) for (const char of wordsById.get(id).hanzi) known.add(char);
  }
  knownByJourney.set(journey.id, new Set(known));
}
// #endregion

const requested = process.argv.slice(2);
const journeys = base.journeys.filter((journey) => !requested.length || requested.includes(journey.id));
const errors = [];
const warnings = [];
let checkedWords = 0;

for (const journey of journeys) {
  const file = `${root}/drafts/${journey.id}.json`;
  if (!existsSync(file)) {
    warnings.push(`${journey.id}: chưa có bản soạn`);
    continue;
  }
  const draft = JSON.parse(readFileSync(file, "utf8"));
  const allowed = knownByJourney.get(journey.id);
  const fail = (where, message) => errors.push(`${journey.id} ${where}: ${message}`);

  for (const lesson of journey.lessons) {
    const meta = draft.lessons?.[lesson.id];
    if (!meta?.title?.trim() || !meta?.titleEn?.trim()) fail(lesson.id, "thiếu title/titleEn");
    else if (meta.title.length > 40) fail(lesson.id, `title quá dài (${meta.title.length} ký tự)`);

    for (const id of lesson.words) {
      checkedWords += 1;
      const word = wordsById.get(id);
      const entry = draft.words?.[id];
      const at = `${id} ${word.hanzi}`;
      if (!entry) {
        fail(at, "thiếu mục");
        continue;
      }
      if (!entry.meaningVi?.trim() || entry.meaningVi.length > 60) fail(at, "meaningVi trống hoặc > 60 ký tự");
      if (!entry.meaningEn?.trim() || entry.meaningEn.length > 60) fail(at, "meaningEn trống hoặc > 60 ký tự");
      if (/\p{Script=Han}/u.test(entry.meaningVi ?? "")) fail(at, "meaningVi chứa chữ Hán");
      if (entry.note && entry.note.length > 160) fail(at, "note > 160 ký tự");

      const example = entry.example;
      if (!example?.zh || !example?.pinyin || !example?.vi || !example?.en) {
        fail(at, "ví dụ thiếu zh/pinyin/vi/en");
        continue;
      }
      const forms = [word.hanzi, ...word.variants].map((form) => form.replace(/[（）()]/g, ""));
      if (!forms.some((form) => example.zh.includes(form))) fail(at, `câu ví dụ không chứa từ "${word.hanzi}"`);
      const unknown = [...new Set([...example.zh].filter((char) => /\p{Script=Han}/u.test(char) && !allowed.has(char)))];
      if (unknown.length) fail(at, `câu ví dụ dùng chữ chưa học tới ${journey.id}: ${unknown.join(" ")}`);
      const syllableCount = countSyllables(example.pinyin);
      if (syllableCount === null) fail(at, `pinyin ví dụ có âm tiết không hợp lệ: "${example.pinyin}"`);
      else if (syllableCount !== countHanzi(example.zh, example.pinyin)) {
        fail(at, `số âm tiết (${syllableCount}) ≠ số chữ (${countHanzi(example.zh, example.pinyin)}): ${example.zh} / ${example.pinyin}`);
      }
      if ([...example.zh].filter((char) => /\p{Script=Han}/u.test(char)).length > 14) warnings.push(`${journey.id} ${at}: câu ví dụ dài hơn 14 chữ`);
      if (!/[。！？]$/.test(example.zh)) warnings.push(`${journey.id} ${at}: câu ví dụ nên kết thúc bằng 。！？`);
    }
  }
}

for (const warning of warnings) console.log(`cảnh báo  ${warning}`);
for (const error of errors) console.log(`LỖI      ${error}`);
console.log(`\nĐã kiểm tra ${checkedWords} từ trong ${journeys.length} hành trình: ${errors.length} lỗi, ${warnings.length} cảnh báo.`);
process.exit(errors.length ? 1 : 0);
