// Tạo bảng gợi ý chữ Hán cho bộ gõ Pinyin từ Unicode Unihan (trường kHanyuPinlu).
//
// kHanyuPinlu: cách đọc + tần suất của ~3800 chữ thông dụng, theo 《现代汉语频率词典》,
// phát hành trong Unihan Database (Unicode License v3, https://www.unicode.org/terms_of_use.html).
//
// Cách dùng (tải Unihan.zip từ https://www.unicode.org/Public/UCD/latest/ucd/Unihan.zip rồi giải nén):
//   node scripts/build-hanzi-readings.mjs <thư-mục>/Unihan_Readings.txt <thư-mục>/Unihan_Variants.txt
// Kết quả: src/features/input/hanzi-readings.json
import { readFileSync, writeFileSync } from "node:fs";

const [source, variantsSource] = process.argv.slice(2);
if (!source || !variantsSource) {
  console.error("Thiếu đường dẫn Unihan_Readings.txt hoặc Unihan_Variants.txt");
  process.exit(1);
}

// #region Tách âm tiết có dấu thành dạng không dấu + số thanh
const toneOf = {
  ā: ["a", 1], á: ["a", 2], ǎ: ["a", 3], à: ["a", 4],
  ē: ["e", 1], é: ["e", 2], ě: ["e", 3], è: ["e", 4],
  ī: ["i", 1], í: ["i", 2], ǐ: ["i", 3], ì: ["i", 4],
  ō: ["o", 1], ó: ["o", 2], ǒ: ["o", 3], ò: ["o", 4],
  ū: ["u", 1], ú: ["u", 2], ǔ: ["u", 3], ù: ["u", 4],
  ǖ: ["v", 1], ǘ: ["v", 2], ǚ: ["v", 3], ǜ: ["v", 4], ü: ["v", 5],
};

function splitTone(reading) {
  let tone = 5;
  let plain = "";
  for (const char of reading.normalize("NFC")) {
    const mapped = toneOf[char];
    if (mapped) {
      plain += mapped[0];
      if (mapped[1] !== 5) tone = mapped[1];
    } else {
      plain += char;
    }
  }
  return { plain, tone };
}
// #endregion

// #region Giản/phồn: chữ có biến thể giản thể khác nó là chữ phồn thể, và ngược lại
const simplifiedOnly = new Set();
const traditionalOnly = new Set();
for (const line of readFileSync(variantsSource, "utf8").split("\n")) {
  const [codePoint, field, value] = line.trim().split("\t");
  if (!codePoint.startsWith("U+")) continue;
  if (field !== "kSimplifiedVariant" && field !== "kTraditionalVariant") continue;
  const char = String.fromCodePoint(Number.parseInt(codePoint.slice(2), 16));
  const variants = value.split(" ").map((item) => String.fromCodePoint(Number.parseInt(item.slice(2), 16)));
  if (variants.every((variant) => variant === char)) continue;
  if (field === "kSimplifiedVariant") traditionalOnly.add(char);
  else simplifiedOnly.add(char);
}

/** "s" chỉ giản thể, "t" chỉ phồn thể, "" dùng chung. */
function scriptOf(char) {
  if (simplifiedOnly.has(char) && !traditionalOnly.has(char)) return "s";
  if (traditionalOnly.has(char) && !simplifiedOnly.has(char)) return "t";
  return "";
}
// #endregion

// #region Đọc Unihan và gom theo âm tiết không dấu
const bySyllable = new Map();
for (const line of readFileSync(source, "utf8").split("\n")) {
  if (!line.includes("\tkHanyuPinlu\t")) continue;
  const [codePoint, , value] = line.trim().split("\t");
  const char = String.fromCodePoint(Number.parseInt(codePoint.slice(2), 16));
  for (const match of value.matchAll(/([^\s(]+)\((\d+)\)/g)) {
    const { plain, tone } = splitTone(match[1]);
    const frequency = Number(match[2]);
    if (!bySyllable.has(plain)) bySyllable.set(plain, []);
    bySyllable.get(plain).push([char, tone, frequency, scriptOf(char)]);
  }
}
// #endregion

// Chữ dùng nhiều đứng trước; mỗi mục: [chữ, thanh (5 = thanh nhẹ), tần suất, giản/phồn].
const readings = Object.fromEntries(
  [...bySyllable.entries()]
    // Bỏ các âm mũi hiếm như ń/ňg (嗯): bàn phím Latin không gõ được.
    .filter(([syllable]) => /^[a-z]+$/.test(syllable))
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([syllable, entries]) => [syllable, entries.sort((left, right) => right[2] - left[2])]),
);

writeFileSync(
  "src/features/input/hanzi-readings.json",
  JSON.stringify({
    source: "Unicode Unihan Database, field kHanyuPinlu (Unicode License v3)",
    readings,
  }),
);
// Danh sách âm tiết nhỏ, nạp sẵn để tách pinyin khi gõ (bảng chữ đầy đủ chỉ nạp khi cần).
writeFileSync("src/features/input/pinyin-syllables.json", JSON.stringify(Object.keys(readings)));
console.log(`Đã ghi ${Object.keys(readings).length} âm tiết, ${[...bySyllable.values()].flat().length} mục.`);
