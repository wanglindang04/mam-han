// Dựng từ điển từ ghép cho bộ gõ pinyin → chữ Hán.
// Chạy: node scripts/build-ime-dictionary.mjs <cedict_ts.u8> <jieba dict.txt> [số từ, mặc định 30000]
//   CC-CEDICT: https://www.mdbg.net/chinese/dictionary?page=cc-cedict (CC BY-SA 4.0) — chỉ lấy chữ + pinyin, bỏ nghĩa.
//   jieba dict.txt: https://github.com/fxsjy/jieba (MIT) — chỉ lấy tần suất để xếp hạng.
//   Từ HSK 3.0 cấp 1 (content/hsk30-l1/base.json) được đánh dấu ưu tiên và luôn có mặt nếu CC-CEDICT có.
// Kết quả: src/features/input/hanzi-words.json (CC BY-SA 4.0, ghi nguồn trong tệp).
import { readFileSync, writeFileSync } from "node:fs";

const [cedictPath, jiebaPath, limitArg] = process.argv.slice(2);
if (!cedictPath || !jiebaPath) {
  console.error("Cần đường dẫn CC-CEDICT và jieba dict.txt.");
  process.exit(1);
}
const limit = Number(limitArg ?? 30000);

// #region Tần suất từ jieba
const frequency = new Map();
for (const line of readFileSync(jiebaPath, "utf8").split("\n")) {
  const [word, count] = line.trim().split(" ");
  if (word && count) frequency.set(word, Number(count));
}
// #endregion

// #region Từ + pinyin từ CC-CEDICT
/** "xue2 sheng5" → "xue sheng" (bỏ thanh, ü viết v); null nếu có phần không phải âm tiết Latin. */
function plainPinyin(pinyin) {
  const syllables = pinyin.toLowerCase().replace(/u:/g, "v").split(" ").map((syllable) => syllable.replace(/[1-5]$/, ""));
  return syllables.every((syllable) => /^[a-z]+$/.test(syllable)) ? syllables.join(" ") : null;
}

/** Pinyin có dấu của HSK ("àihào") → chuỗi không dấu liền ("aihao") để đối chiếu với CC-CEDICT. */
const toneless = (pinyin) => pinyin.replace(/[üǖǘǚǜ]/g, "v").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z]/gi, "").toLowerCase();
const hskWords = new Map(JSON.parse(readFileSync(new URL("../content/hsk30-l1/base.json", import.meta.url), "utf8")).words
  .filter((word) => [...word.hanzi].length > 1)
  .map((word) => [word.hanzi, toneless(word.pinyin)]));

const entries = new Map();
const line = /^(\S+) (\S+) \[([^\]]+)\]/;
for (const row of readFileSync(cedictPath, "utf8").split("\n")) {
  const match = line.exec(row);
  if (!match) continue;
  const [, traditional, simplified, pinyin] = match;
  const length = [...simplified].length;
  if (length < 2 || length > 4 || !/^\p{Script=Han}+$/u.test(simplified)) continue;
  const key = plainPinyin(pinyin);
  if (!key || key.split(" ").length !== length) continue;
  const hsk = hskWords.get(simplified) === key.replace(/ /g, "");
  const count = frequency.get(simplified) ?? (hsk ? 1 : 0);
  if (!count) continue;
  const id = `${simplified}|${key}`;
  if (!entries.has(id)) entries.set(id, [key, simplified, traditional === simplified ? "" : traditional, count, hsk]);
}
// #endregion

const ranked = [...entries.values()].sort((left, right) => right[3] - left[3]);
const words = [...ranked.slice(0, limit), ...ranked.slice(limit).filter((word) => word[4])];
// Mỗi dòng "pinyin|giản thể|phồn thể (bỏ trống nếu giống)|h nếu là từ HSK 1"; thứ tự dòng = xếp hạng tần suất.
writeFileSync(new URL("../src/features/input/hanzi-words.json", import.meta.url), JSON.stringify({
  source: "Từ và pinyin: CC-CEDICT (MDBG, CC BY-SA 4.0, https://cc-cedict.org). Thứ hạng: tần suất jieba dict.txt (MIT). Tệp này phát hành theo CC BY-SA 4.0.",
  words: words.map(([key, simplified, traditional, , hsk]) => `${key}|${simplified}|${traditional}${hsk ? "|h" : ""}`).join("\n"),
}));
const missing = [...hskWords.keys()].filter((word) => !words.some((row) => row[1] === word && row[4]));
console.log(`Đã ghi ${words.length} từ (${words.filter((word) => word[4]).length} từ HSK 1). Thiếu trong CC-CEDICT: ${missing.join(" ") || "không"}.`);
