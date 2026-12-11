// Sinh seed SQL cho 100 bài nhập môn (HSK 3.0 cấp 1) từ content/hsk30-l1.
// Chạy: node scripts/content/build-hsk1-seed.mjs   →  backend/seed/hsk1-v1.sql
// Mỗi hành trình: V1 V2 V3 Q1 V4 V5 V6 V7 Q2 T (7 bài học từ, 2 bài luyện tập, 1 bài kiểm tra).
// Bài học từ (phiên bản 2) là một chuỗi chặng quanh cùng nhóm từ: thẻ từ → ghép nghĩa → ghép cách đọc
// → chọn nghĩa → chọn cách đọc → điền từ vào câu → gõ. Phiên bản 1 (chỉ chọn nghĩa và gõ) giữ lại cho lượt làm cũ.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";

const root = new URL("../../", import.meta.url);
const readJson = (path) => JSON.parse(readFileSync(new URL(path, root), "utf8"));
const base = readJson("content/hsk30-l1/base.json");

const FIRST_POSITION = 101;
const SOURCE = "hsk30-l1-original";
const LICENSE = "Danh mục từ: GF0025-2021 (chuẩn quốc gia). Nghĩa, ví dụ, câu hỏi: nội dung gốc của dự án.";
const PASS_PERCENT = { vocab: 70, quiz: 70, test: 80 };
/** Phiên bản nội dung theo loại bài: bài học từ lên 2 khi chuyển sang dạng nhiều chặng. */
const VERSION = { vocab: 2, quiz: 1, test: 1 };

// #region Dữ liệu từ: ghép danh mục chuẩn với bản soạn đã duyệt
const words = new Map();
for (const journey of base.journeys) {
  const draft = readJson(`content/hsk30-l1/drafts/${journey.id}.json`);
  for (const lesson of journey.lessons) {
    for (const id of lesson.words) {
      const official = base.words.find((word) => word.id === id);
      words.set(id, { ...official, ...draft.words[id], journeyId: journey.id });
    }
  }
  journey.draft = draft;
}

const targetId = (word) => `hsk1-${word.id}`;
// #endregion

// #region Ngẫu nhiên có hạt giống: cùng nội dung luôn sinh cùng seed
function randomFor(key) {
  let state = parseInt(createHash("sha256").update(key).digest("hex").slice(0, 8), 16);
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffled(items, random) {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const other = Math.floor(random() * (index + 1));
    [copy[index], copy[other]] = [copy[other], copy[index]];
  }
  return copy;
}

const optionId = (key, text) => createHash("sha256").update(`${key}:${text}`).digest("hex").slice(0, 6);
// #endregion

// #region Đáp án nhiễu: không được đúng một cách khác
/** Nhóm từ gần nghĩa: không bao giờ làm đáp án nhiễu cho nhau. */
const synonymGroups = [
  ["听到", "听见"], ["忘", "忘记"], ["星期日", "星期天"], ["这里", "这儿"], ["那里", "那儿"], ["哪里", "哪儿"],
  ["一起", "一块儿"], ["看见", "看到"], ["孩子", "小孩儿", "小朋友"], ["块", "元"], ["睡", "睡觉"], ["记", "记得", "记住"],
  ["常", "常常"], ["正", "正在"], ["学", "学习"], ["国", "国家"], ["汉语", "中文"], ["没", "没有"], ["对", "不对", "错"],
  ["别的", "别人"], ["没事儿", "没关系", "没什么", "不客气"], ["有些", "一些", "有的"], ["你", "您"], ["他", "她"],
  ["他们", "她们"], ["男孩儿", "男生"], ["女孩儿", "女生"], ["上边", "上"], ["下边", "下"], ["里边", "里", "中"],
  ["外边", "外"], ["前边", "前"], ["后边", "后"], ["东边", "东"], ["西边", "西"], ["南边", "南"], ["北边", "北"],
  ["左边", "左"], ["右边", "右"], ["车", "汽车"], ["票", "车票"], ["很", "非常", "太", "真"], ["饭", "米饭"],
  ["奶", "牛奶"], ["回", "回去", "回来"], ["进", "进去", "进来"], ["出", "出去", "出来"], ["病", "生病"],
  ["帮", "帮忙"], ["打电话", "电话"], ["电视", "电视机"], ["地上", "地"], ["好", "行"], ["一下儿", "一会儿"],
  ["国外", "外国"], ["半", "一半"], ["家", "家里"], ["日", "天", "号"],
  ["能", "会", "行"], ["想", "要"], ["喜欢", "爱"], ["说", "告诉", "说话"], ["看", "看见", "看到", "看病"],
  ["在", "在家", "住"], ["去", "走"], ["到", "来到", "回到"], ["和", "跟"], ["也", "还", "都"], ["电话", "手机"], ["回家", "回去", "回来"],
];
const synonymOf = new Map();
for (const group of synonymGroups) for (const hanzi of group) synonymOf.set(hanzi, new Set(group));

const senses = (word) => new Set(word.meaningVi.toLowerCase().replace(/\([^)]*\)/g, "").split(/[,;]/).map((sense) => sense.trim()).filter(Boolean));

function confusable(answer, other) {
  if (answer.id === other.id || answer.hanzi === other.hanzi) return true;
  if (synonymOf.get(answer.hanzi)?.has(other.hanzi)) return true;
  if (answer.hanzi.includes(other.hanzi) || other.hanzi.includes(answer.hanzi)) return true;
  const mine = senses(answer);
  return [...senses(other)].some((sense) => mine.has(sense));
}

/** Chọn n đáp án nhiễu: ưu tiên từ cùng hành trình, cùng số chữ; giá trị hiển thị phải khác nhau. */
function distractors(answer, pool, count, random, display) {
  const used = new Set([display(answer)]);
  const picked = [];
  const sameJourney = pool.filter((word) => word.journeyId === answer.journeyId);
  const ranked = [
    ...shuffled(sameJourney.filter((word) => [...word.hanzi].length === [...answer.hanzi].length), random),
    ...shuffled(sameJourney, random),
    ...shuffled(pool, random),
  ];
  for (const word of ranked) {
    if (picked.length === count) break;
    const text = display(word);
    if (used.has(text) || confusable(answer, word)) continue;
    used.add(text);
    picked.push(word);
  }
  if (picked.length < count) throw new Error(`Không đủ đáp án nhiễu cho ${answer.hanzi}`);
  return picked;
}

function choice(key, texts, correctText) {
  const options = texts.map((text) => ({ id: optionId(key, text), text }));
  return { options, expected: optionId(key, correctText) };
}
// #endregion

// #region Pinyin: biến thể thanh điệu làm đáp án nhiễu
const toneOf = new Map();
for (const [plain, marks] of Object.entries({ a: "āáǎà", e: "ēéěè", i: "īíǐì", o: "ōóǒò", u: "ūúǔù", ü: "ǖǘǚǜ" })) {
  [...marks].forEach((mark, index) => toneOf.set(mark, { plain, tone: index + 1, marks }));
}

const markedVowels = (pinyin) => [...pinyin].map((char, index) => ({ char, index })).filter(({ char }) => toneOf.has(char));

/** Đổi thanh của một âm tiết để tạo ba cách đọc sai. */
function toneVariants(pinyin, random) {
  const vowels = markedVowels(pinyin);
  const { char, index } = vowels[Math.floor(random() * vowels.length)];
  const { marks } = toneOf.get(char);
  return [...marks].filter((mark) => mark !== char)
    .map((mark) => [...pinyin].map((letter, position) => (position === index ? mark : letter)).join(""));
}

/** Chọn cách đọc: bỏ từ có 一/不 vì biến điệu làm "đáp án nhiễu" cũng thành cách đọc đúng. */
const canChoosePinyin = (word) => !/[一不]/.test(word.hanzi) && markedVowels(word.pinyin).length > 0;

/** Gõ pinyin chỉ dùng cho từ mà mỗi chữ đều có dấu thanh rõ (không thanh nhẹ, không biến điệu 一/不). */
function canTypePinyin(word) {
  return !/[一不儿]/.test(word.hanzi) && markedVowels(word.pinyin).length === [...word.hanzi].length;
}
// #endregion

// #region Các dạng câu hỏi
const allWords = [...words.values()];

function recognition(key, word, random) {
  const others = distractors(word, allWords, 3, random, (item) => item.meaningVi);
  const texts = shuffled([word, ...others].map((item) => item.meaningVi), random);
  return {
    type: "singleChoice", skill: "recognition", word,
    prompt: "Từ này có nghĩa là gì?", cue: word.hanzi,
    ...choice(key, texts, word.meaningVi),
    feedback: `${word.hanzi} (${word.pinyin}) nghĩa là “${word.meaningVi}”.`,
  };
}

function meaningToHanzi(key, word, random) {
  const others = distractors(word, allWords, 3, random, (item) => item.hanzi);
  const texts = shuffled([word, ...others].map((item) => item.hanzi), random);
  return {
    type: "singleChoice", skill: "recognition", word,
    prompt: "Chọn chữ Hán đúng với nghĩa này.", cue: word.meaningVi,
    ...choice(key, texts, word.hanzi),
    feedback: `“${word.meaningVi}” là ${word.hanzi} (${word.pinyin}).`,
  };
}

function pinyinChoice(key, word, random) {
  const texts = shuffled([word.pinyin, ...toneVariants(word.pinyin, random)], random);
  return {
    type: "singleChoice", skill: "pinyin", word,
    prompt: "Chọn cách đọc đúng.", cue: word.hanzi,
    ...choice(key, texts, word.pinyin),
    feedback: `${word.hanzi} đọc là ${word.pinyin}.`,
  };
}

function pinyinInput(word) {
  return {
    type: "pinyin", skill: "pinyin", word, options: [],
    prompt: "Gõ pinyin có dấu thanh cho từ này.", cue: word.hanzi, expected: word.pinyin,
    feedback: `${word.hanzi} đọc là ${word.pinyin} (${word.meaningVi}).`,
  };
}

function hanziInput(word) {
  return {
    type: "hanzi", skill: "hanziInput", word, options: [],
    prompt: "Gõ chữ Hán cho từ này.", cue: `${word.pinyin} · ${word.meaningVi}`, expected: word.hanzi,
    feedback: `${word.pinyin} (${word.meaningVi}) viết là ${word.hanzi}.`,
  };
}

/** Hai từ có thể bị ghép nhầm cho nhau: cùng nhóm gần nghĩa hoặc chung một nghĩa (他们/她们 đều là "họ"). */
function sameSense(word, other) {
  if (synonymOf.get(word.hanzi)?.has(other.hanzi)) return true;
  const mine = senses(word);
  return [...senses(other)].some((sense) => mine.has(sense));
}

/**
 * Chia từ thành các vòng ghép ≤ 4 cặp. Trong một vòng, mục cột phải không được trùng (他/她 cùng đọc tā)
 * và (khi ghép nghĩa) không có hai từ cùng nghĩa. Thử lại vài cách xáo nếu cách đầu không chia được.
 */
function matchRounds(lessonWords, display, random, clash = () => false) {
  const roundCount = Math.ceil(lessonWords.length / 4);
  const capacity = Math.ceil(lessonWords.length / roundCount);
  const fits = (items, word) => items.length < capacity
    && !items.some((item) => display(item) === display(word) || clash(item, word));
  for (let attempt = 0; attempt < 30; attempt += 1) {
    const rounds = Array.from({ length: roundCount }, () => []);
    const placed = shuffled(lessonWords, random).every((word) => {
      const round = rounds.find((items) => fits(items, word));
      return round ? round.push(word) : false;
    });
    if (placed) return rounds;
  }
  // Quá nhiều từ cùng nghĩa (一些/有些/有的): bỏ ràng buộc nghĩa, nghĩa vẫn phải khác chữ.
  if (clash.length) return matchRounds(lessonWords, display, random);
  throw new Error(`Không chia được vòng ghép cho ${lessonWords.map((word) => word.hanzi).join(" ")}`);
}

/** Ghép nối: cột trái chữ Hán (L…), cột phải nghĩa hoặc pinyin (R…); đáp án "L…=R…,…". */
function matching(key, roundWords, side) {
  const right = side === "meaning" ? (word) => word.meaningVi : (word) => word.pinyin;
  const pairs = roundWords.map((word) => ({ word, left: `L${optionId(key, `L:${word.hanzi}`)}`, right: `R${optionId(key, `R:${right(word)}`)}` }));
  return {
    type: "match", skill: side === "meaning" ? "recognition" : "pinyin", word: roundWords[0],
    prompt: side === "meaning" ? "Ghép chữ Hán với nghĩa của nó." : "Ghép chữ Hán với cách đọc.",
    cue: "Chọn một chữ Hán rồi chọn mục tương ứng ở cột bên cạnh.",
    options: pairs.flatMap((pair) => [{ id: pair.left, text: pair.word.hanzi }, { id: pair.right, text: right(pair.word) }]),
    expected: pairs.map((pair) => `${pair.left}=${pair.right}`).sort().join(","),
    feedback: roundWords.map((word) => `${word.hanzi} — ${right(word)}`).join(" · "),
  };
}

/** Dạng chữ của từ xuất hiện đúng một lần trong câu ví dụ (từ gốc hoặc biến thể). */
function formInExample(word) {
  const forms = [word.hanzi, ...(word.variants ?? [])].sort((left, right) => right.length - left.length);
  return forms.find((form) => word.example.zh.split(form).length === 2);
}

function fillBlank(key, word, random) {
  const form = formInExample(word);
  const others = distractors(word, allWords, 3, random, (item) => item.hanzi)
    .filter((other) => !word.example.zh.includes(other.hanzi));
  if (others.length < 2) return null;
  const texts = shuffled([form, ...others.map((other) => other.hanzi)], random);
  return {
    type: "singleChoice", skill: "recognition", word,
    prompt: "Chọn từ đúng để điền vào chỗ trống.",
    cue: `${word.example.zh.replace(form, "＿＿")} · ${word.example.vi}`,
    ...choice(key, texts, form),
    feedback: `${word.example.zh} (${word.example.pinyin}) · ${word.example.vi}`,
  };
}

const canFillBlank = (word) => Boolean(formInExample(word));
// #endregion

// #region Ghép bài: học từ, luyện tập, kiểm tra
/** Chọn count từ, ưu tiên từ đã dùng ít lần nhất (usage đếm qua các chặng) để mọi từ đều được ôn. */
function pickSpread(list, count, random, usage) {
  const picked = shuffled(list, random)
    .sort((left, right) => (usage.get(left.id) ?? 0) - (usage.get(right.id) ?? 0))
    .slice(0, count);
  for (const word of picked) usage.set(word.id, (usage.get(word.id) ?? 0) + 1);
  return picked;
}

/** Bài học từ nhiều chặng (phiên bản 2): mỗi câu mang tên chặng để thanh tiến độ gom lại. */
function stagedExercises(lessonId, lessonWords, random) {
  const key = (n) => `${lessonId}:v2:${n}`;
  const usage = new Map();
  const staged = (stage, items) => items.filter(Boolean).map((item) => ({ ...item, stage }));
  const distinct = (list, count) => pickSpread(list, count, random, usage);
  const meaningRounds = matchRounds(lessonWords, (word) => word.meaningVi, random, sameSense);
  const pinyinRounds = matchRounds(lessonWords, (word) => word.pinyin, random);
  const recognitionWords = distinct(lessonWords, 3);
  const hanziChoiceWords = distinct(lessonWords.filter((word) => !recognitionWords.includes(word)), 2);
  const readWords = distinct(lessonWords.filter(canChoosePinyin), 2);
  const fillWords = distinct(lessonWords.filter(canFillBlank), 2);
  const typedPinyin = distinct(lessonWords.filter(canTypePinyin), 1);
  const typedHanzi = distinct(lessonWords.filter((word) => !typedPinyin.includes(word)), 2);
  return [
    ...staged("Ghép nghĩa", meaningRounds.map((round, n) => matching(key(`gm${n}`), round, "meaning"))),
    ...staged("Ghép cách đọc", pinyinRounds.map((round, n) => matching(key(`gp${n}`), round, "pinyin"))),
    ...staged("Chọn nghĩa", [
      ...recognitionWords.map((word, n) => recognition(key(`r${n}`), word, random)),
      ...hanziChoiceWords.map((word, n) => meaningToHanzi(key(`m${n}`), word, random)),
    ]),
    ...staged("Chọn cách đọc", readWords.map((word, n) => pinyinChoice(key(`p${n}`), word, random))),
    ...staged("Điền từ vào câu", fillWords.map((word, n) => fillBlank(key(`f${n}`), word, random))),
    ...staged("Gõ pinyin và chữ Hán", [...typedPinyin.map(pinyinInput), ...typedHanzi.map(hanziInput)]),
  ];
}

function pick(list, count, random, used = new Set()) {
  const picked = shuffled(list.filter((word) => !used.has(word.id)), random).slice(0, count);
  for (const word of picked) used.add(word.id);
  return picked;
}

function vocabExercises(lessonId, lessonWords, random) {
  const key = (n) => `${lessonId}:${n}`;
  const items = lessonWords.map((word, n) => recognition(key(`r${n}`), word, random));
  const [meaningWord] = pick(lessonWords, 1, random);
  items.push(meaningToHanzi(key("m"), meaningWord, random));
  const typable = lessonWords.filter(canTypePinyin);
  const [readWord] = pick(typable.length ? typable : lessonWords.filter(canChoosePinyin), 1, random);
  items.push(typable.length ? pinyinInput(readWord) : pinyinChoice(key("p"), readWord, random));
  const [writeWord] = pick(lessonWords.filter((word) => word.id !== meaningWord.id && word.id !== readWord.id), 1, random);
  items.push(hanziInput(writeWord));
  return items;
}

/** Bài tổng hợp: plan = số câu theo dạng; từ không lặp lại giữa các câu. */
function mixedExercises(lessonId, pool, plan, random) {
  const key = (n) => `${lessonId}:${n}`;
  const used = new Set();
  const items = [];
  for (const word of pick(pool.filter(canFillBlank), plan.fill, random, used)) {
    const item = fillBlank(key(`f${items.length}`), word, random);
    if (item) items.push(item);
  }
  for (const word of pick(pool, plan.recognition ?? 0, random, used)) items.push(recognition(key(`r${items.length}`), word, random));
  for (const word of pick(pool, plan.meaning, random, used)) items.push(meaningToHanzi(key(`m${items.length}`), word, random));
  for (const word of pick(pool.filter(canChoosePinyin), plan.pinyinChoice, random, used)) items.push(pinyinChoice(key(`p${items.length}`), word, random));
  for (const word of pick(pool.filter(canTypePinyin), 1, random, used)) items.push(pinyinInput(word));
  for (const word of pick(pool, 1, random, used)) items.push(hanziInput(word));
  return shuffled(items, random);
}

function introCard(word) {
  return {
    hanzi: word.hanzi, pinyin: word.pinyin, traditional: word.traditional ?? null,
    meaningVi: word.meaningVi, meaningEn: word.meaningEn,
    ...(word.note ? { note: word.note } : {}),
    example: word.example,
  };
}

function buildLessons() {
  const lessons = [];
  for (const journey of base.journeys) {
    const vocab = journey.lessons.map((lesson) => ({ ...lesson, words: lesson.words.map((id) => words.get(id)) }));
    const wordsOf = (from, to) => vocab.slice(from, to).flatMap((lesson) => lesson.words);
    const titled = (lesson) => journey.draft.lessons[lesson.id];
    const vocabLesson = (lesson) => {
      const id = `hsk1-${lesson.id}`;
      return {
        id, journey, kind: "vocab", title: titled(lesson).title,
        summary: `Học ${lesson.words.length} từ: ${lesson.words.map((word) => word.hanzi).join(", ")}.`,
        intro: lesson.words.map(introCard),
        exercises: stagedExercises(id, lesson.words, randomFor(id)),
      };
    };
    const quizLesson = (n, pool, scope) => {
      const id = `hsk1-${journey.id}-q${n}`;
      return {
        id, journey, kind: "quiz", title: `Luyện tập: ${journey.title} ${n}`,
        summary: `Ôn tổng hợp ${scope}: điền từ, chọn nghĩa, đọc và gõ.`, intro: [],
        exercises: mixedExercises(id, pool, { fill: 4, meaning: 2, pinyinChoice: 2 }, randomFor(id)),
      };
    };
    lessons.push(...vocab.slice(0, 3).map(vocabLesson));
    lessons.push(quizLesson(1, wordsOf(0, 3), "bài 1–3"));
    lessons.push(...vocab.slice(3).map(vocabLesson));
    lessons.push(quizLesson(2, wordsOf(3, 7), "bài 4–7"));
    const testId = `hsk1-${journey.id}-test`;
    lessons.push({
      id: testId, journey, kind: "test", title: `Kiểm tra: ${journey.title}`,
      summary: `Bài kiểm tra cuối hành trình, cần đạt ${PASS_PERCENT.test}% để đi tiếp.`, intro: [],
      exercises: mixedExercises(testId, wordsOf(0, 7), { fill: 6, recognition: 3, meaning: 3, pinyinChoice: 2 }, randomFor(testId)),
    });
  }
  return lessons;
}
// #endregion

// #region Xuất SQL
const sql = (value) => (value === null || value === undefined ? "NULL" : `'${String(value).replaceAll("'", "''")}'`);
const json = (value) => `${sql(JSON.stringify(value))}::jsonb`;
const rows = (list) => list.map((row) => `  (${row.join(", ")})`).join(",\n");

function cmsExercise(item) {
  return {
    type: item.type, prompt: item.prompt, cue: item.cue, options: item.options ?? [],
    expected: item.expected, feedback: item.feedback, reviewTargetId: targetId(item.word), skill: item.skill,
    ...(item.stage ? { stage: item.stage } : {}),
  };
}

/** Phần công khai của câu: lựa chọn (nếu có) và tên chặng (nếu có). */
function publicConfig(item) {
  const config = {
    ...(item.options?.length ? { options: item.options } : {}),
    ...(item.stage ? { stage: item.stage } : {}),
  };
  return Object.keys(config).length ? json(config) : "'{}'::jsonb";
}

function render(lessons) {
  const journeyRows = base.journeys.map((journey, index) => [
    sql(`hsk1-${journey.id}`), sql(journey.title), sql(journey.titleEn), sql(journey.summary), sql(journey.summaryEn),
    index + 1, sql(SOURCE),
  ]);
  const targetRows = allWords.map((word) => [
    sql(targetId(word)), sql(word.hanzi), sql(word.pinyin), sql(word.meaningVi), sql(word.meaningEn), sql(word.traditional ?? null),
  ]);
  const lessonRows = lessons.map((lesson, index) => [
    sql(lesson.id), sql(lesson.title), sql(lesson.summary), FIRST_POSITION + index,
    sql(index ? lessons[index - 1].id : null), VERSION[lesson.kind], sql(`hsk1-${lesson.journey.id}`), sql(lesson.kind),
  ]);
  const versionRows = lessons.map((lesson) => [
    sql(lesson.id), VERSION[lesson.kind], PASS_PERCENT[lesson.kind], sql(SOURCE), sql(lesson.title), sql(lesson.summary), json(lesson.intro),
  ]);
  const exerciseRows = lessons.flatMap((lesson) => lesson.exercises.map((item, index) => [
    sql(lesson.id), VERSION[lesson.kind], index + 1, sql(item.type), sql(item.prompt), sql(item.cue),
    publicConfig(item),
    json({ answer: item.expected, feedback: item.feedback }), sql(targetId(item.word)), sql(item.skill),
  ]));
  const cmsLessons = lessons.map((lesson, index) => [
    "'lesson'", sql(lesson.id), sql(lesson.title), sql(lesson.summary), "'published'",
    json({
      position: FIRST_POSITION + index, prerequisiteId: index ? lessons[index - 1].id : null,
      passPercent: PASS_PERCENT[lesson.kind], exercises: lesson.exercises.map(cmsExercise),
      source: SOURCE, license: LICENSE, mediaIds: [],
    }), VERSION[lesson.kind],
  ]);
  const cmsWords = allWords.map((word) => [
    "'vocabulary'", sql(targetId(word)), sql(word.hanzi), "''", "'published'",
    json({
      glyph: word.hanzi, traditional: word.traditional ?? "", pinyin: word.pinyin,
      meaningVi: word.meaningVi, meaningEn: word.meaningEn, source: SOURCE, license: LICENSE, mediaIds: [],
    }), 1,
  ]);

  return `-- SINH TỰ ĐỘNG bởi scripts/content/build-hsk1-seed.mjs từ content/hsk30-l1. Không sửa tay.
-- 100 bài nhập môn theo danh mục HSK 3.0 cấp 1 (GF0025-2021). Nghĩa, ví dụ và câu hỏi là nội dung gốc.
-- Chạy được nhiều lần: bản ghi đã có được giữ nguyên. Bài học từ dùng phiên bản 2 (nhiều chặng);
-- DB đã seed phiên bản 1 được chuyển sang phiên bản 2, lượt làm bài cũ vẫn gắn với phiên bản 1.

INSERT INTO mam_han.journeys (id, title, title_en, summary, summary_en, position, source) VALUES
${rows(journeyRows)}
ON CONFLICT DO NOTHING;

INSERT INTO mam_han.review_targets (id, glyph, pinyin, meaning_vi, meaning_en, traditional_glyph) VALUES
${rows(targetRows)}
ON CONFLICT DO NOTHING;

INSERT INTO mam_han.lessons (id, title, summary, position, prerequisite_id, current_version, journey_id, kind) VALUES
${rows(lessonRows)}
ON CONFLICT DO NOTHING;

INSERT INTO mam_han.lesson_versions (lesson_id, version, pass_percent, source, title, summary, intro) VALUES
${rows(versionRows)}
ON CONFLICT DO NOTHING;

INSERT INTO mam_han.exercises (
  lesson_id, lesson_version, position, type, prompt, cue, public_config, private_rubric, review_target_id, skill
) VALUES
${rows(exerciseRows)}
ON CONFLICT (lesson_id, lesson_version, position) DO NOTHING;

-- Nâng bản cũ: bài học từ hệ thống (chưa ai sửa qua CMS) chuyển sang phiên bản nhiều chặng.
UPDATE mam_han.lessons l SET current_version = 2
WHERE l.id LIKE 'hsk1-%' AND l.kind = 'vocab' AND l.current_version = 1
  AND EXISTS (SELECT 1 FROM mam_han.lesson_versions v WHERE v.lesson_id = l.id AND v.version = 2);

-- Hai bài demo cũ được thay bằng hành trình mới (bài đang làm dở vẫn hoàn thành được).
UPDATE mam_han.lessons SET retired_at = now()
WHERE id IN ('tu-gioi-thieu', 'chao-hoi') AND retired_at IS NULL;

-- Bố cục bản đồ cũ (trang quản trị) đang ghim hai bài demo: chuyển ghim sang hai bài đầu của hành trình mới.
UPDATE mam_han.runtime_settings
SET value = replace(replace(value::text, '"tu-gioi-thieu"', '"hsk1-j01-v1"'), '"chao-hoi"', '"hsk1-j01-v2"')::jsonb,
  revision = revision + 1, updated_at = now()
WHERE key = 'worldMap' AND (value::text LIKE '%"tu-gioi-thieu"%' OR value::text LIKE '%"chao-hoi"%');

-- Bản sao CMS để quản trị viên xem và chỉnh nội dung.
INSERT INTO mam_han.admin_content (kind, slug, title, summary, status, body, published_version) VALUES
${rows([...cmsLessons, ...cmsWords])}
ON CONFLICT (kind, slug) DO UPDATE SET
  title = EXCLUDED.title, summary = EXCLUDED.summary, body = EXCLUDED.body,
  published_version = EXCLUDED.published_version, revision = mam_han.admin_content.revision + 1, updated_at = now()
WHERE mam_han.admin_content.author_id IS NULL AND mam_han.admin_content.status = 'published'
  AND mam_han.admin_content.body->>'source' = ${sql(SOURCE)}
  AND mam_han.admin_content.published_version < EXCLUDED.published_version;

INSERT INTO mam_han.admin_content_versions (content_id, version, title, summary, body)
SELECT c.id, c.published_version, c.title, c.summary, c.body FROM mam_han.admin_content c
WHERE c.body->>'source' = ${sql(SOURCE)} AND c.author_id IS NULL AND c.published_version IS NOT NULL
ON CONFLICT DO NOTHING;
`;
}
// #endregion

const lessons = buildLessons();
const preview = process.argv.indexOf("--preview");
if (preview > 0) {
  // Xem nhanh câu hỏi của các bài khớp tiền tố, ví dụ: --preview hsk1-j05-q1
  for (const lesson of lessons.filter((item) => item.id.startsWith(process.argv[preview + 1]))) {
    console.log(`## ${lesson.id} · ${lesson.title} · ${lesson.summary}`);
    for (const item of lesson.exercises) {
      if (item.type === "match") {
        console.log(`- [${item.stage}] [match/${item.skill}] ${item.prompt} → ${item.feedback}`);
        continue;
      }
      const answer = item.options?.find((option) => option.id === item.expected)?.text ?? item.expected;
      const others = (item.options ?? []).map((option) => option.text).filter((text) => text !== answer);
      console.log(`- ${item.stage ? `[${item.stage}] ` : ""}[${item.type}/${item.skill}] ${item.prompt} ${item.cue} → ${answer}${others.length ? `  (nhiễu: ${others.join(" | ")})` : ""}`);
    }
  }
  process.exit(0);
}
writeFileSync(new URL("backend/seed/hsk1-v1.sql", root), render(lessons));
const counts = lessons.reduce((total, lesson) => ({ ...total, [lesson.kind]: (total[lesson.kind] ?? 0) + 1 }), {});
const questions = lessons.reduce((total, lesson) => total + lesson.exercises.length, 0);
console.log(`Đã sinh backend/seed/hsk1-v1.sql: ${lessons.length} bài (${JSON.stringify(counts)}), ${questions} câu hỏi, ${allWords.length} từ.`);
