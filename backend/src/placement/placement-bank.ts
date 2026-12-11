export type PlacementSkill = "pinyin" | "recognition" | "meaning" | "grammar";
export interface PlacementQuestion {
  id: string;
  skill: PlacementSkill;
  difficulty: number;
  type: "singleChoice" | "pinyin";
  prompt: string;
  cue: string;
  options: { id: string; text: string }[] | null;
  expected: string;
}

function choice(
  id: string,
  skill: PlacementSkill,
  difficulty: number,
  prompt: string,
  cue: string,
  correct: string,
  ...distractors: string[]
): PlacementQuestion {
  return {
    id,
    skill,
    difficulty,
    type: "singleChoice",
    prompt,
    cue,
    expected: "a",
    options: [correct, ...distractors].map((text, index) => ({
      id: String.fromCharCode(97 + index),
      text,
    })),
  };
}
function pinyin(
  id: string,
  difficulty: number,
  cue: string,
  expected: string,
): PlacementQuestion {
  return {
    id,
    skill: "pinyin",
    difficulty,
    type: "pinyin",
    prompt: "Nhập Pinyin có thanh cho từ này.",
    cue,
    expected,
    options: null,
  };
}

// Original diagnostic material. Not an official HSK assessment or listening/writing test.
export const placementBank: PlacementQuestion[] = [
  pinyin("p1", 1, "你", "nǐ"),
  pinyin("p2", 1, "好", "hǎo"),
  pinyin("p3", 2, "学习", "xuéxí"),
  pinyin("p4", 2, "朋友", "péngyou"),
  pinyin("p5", 3, "认识", "rènshi"),
  pinyin("p6", 3, "图书馆", "túshūguǎn"),
  choice(
    "r1",
    "recognition",
    1,
    "Chọn chữ có nghĩa là mặt trời.",
    "mặt trời",
    "日",
    "目",
    "月",
  ),
  choice(
    "r2",
    "recognition",
    1,
    "Chọn chữ có nghĩa là người.",
    "người",
    "人",
    "入",
    "八",
  ),
  choice(
    "r3",
    "recognition",
    2,
    "Chọn từ có nghĩa là học tập.",
    "học tập",
    "学习",
    "学校",
    "学生",
  ),
  choice(
    "r4",
    "recognition",
    2,
    "Chọn từ dùng để cảm ơn.",
    "cảm ơn",
    "谢谢",
    "再见",
    "你好",
  ),
  choice(
    "r5",
    "recognition",
    3,
    "Chọn từ có nghĩa là thư viện.",
    "thư viện",
    "图书馆",
    "电影院",
    "体育馆",
  ),
  choice(
    "r6",
    "recognition",
    3,
    "Chọn từ có nghĩa là thời gian.",
    "thời gian",
    "时间",
    "房间",
    "中间",
  ),
  choice(
    "m1",
    "meaning",
    1,
    "Từ này có nghĩa là gì?",
    "水",
    "nước",
    "lửa",
    "núi",
  ),
  choice(
    "m2",
    "meaning",
    1,
    "Từ này có nghĩa là gì?",
    "我",
    "tôi",
    "bạn",
    "anh ấy",
  ),
  choice(
    "m3",
    "meaning",
    2,
    "Từ này có nghĩa là gì?",
    "今天",
    "hôm nay",
    "ngày mai",
    "hôm qua",
  ),
  choice(
    "m4",
    "meaning",
    2,
    "Từ này có nghĩa là gì?",
    "喜欢",
    "thích",
    "biết",
    "muốn",
  ),
  choice(
    "m5",
    "meaning",
    3,
    "Từ nối này diễn đạt điều gì?",
    "因为",
    "bởi vì",
    "nhưng",
    "nếu",
  ),
  choice(
    "m6",
    "meaning",
    3,
    "Từ nối này diễn đạt điều gì?",
    "但是",
    "nhưng",
    "vì vậy",
    "và",
  ),
  choice(
    "g1",
    "grammar",
    1,
    "Chọn từ điền vào chỗ trống.",
    "我___学生。",
    "是",
    "有",
    "在",
  ),
  choice(
    "g2",
    "grammar",
    1,
    "Chọn từ điền vào chỗ trống.",
    "你___吗？",
    "好",
    "很",
    "不",
  ),
  choice(
    "g3",
    "grammar",
    2,
    "Chọn lượng từ phù hợp.",
    "我有一___书。",
    "本",
    "个",
    "口",
  ),
  choice(
    "g4",
    "grammar",
    2,
    "Chọn cách phủ định phù hợp.",
    "她___中国人。",
    "不是",
    "不有",
    "没是",
  ),
  choice(
    "g5",
    "grammar",
    3,
    "Chọn cụm diễn đạt việc đã hoàn tất.",
    "我昨天___一本书。",
    "买了",
    "买着",
    "要买",
  ),
  choice(
    "g6",
    "grammar",
    3,
    "Chọn từ hoàn thành câu so sánh.",
    "他比我___。",
    "高",
    "很高",
    "是高",
  ),
];

export const placementSkills: PlacementSkill[] = [
  "pinyin",
  "recognition",
  "meaning",
  "grammar",
];
export const placementLength = 12;
export interface PlacementAnswer {
  questionId: string;
  value: string;
  correct: boolean;
  skill: PlacementSkill;
  difficulty: number;
}

export function nextPlacementQuestion(
  bank: PlacementQuestion[],
  answers: PlacementAnswer[],
) {
  const skill = placementSkills[answers.length % placementSkills.length];
  const previous = answers.filter((answer) => answer.skill === skill).at(-1);
  const level = previous
    ? Math.min(
        3,
        Math.max(1, previous.difficulty + (previous.correct ? 1 : -1)),
      )
    : 1;
  const answered = new Set(answers.map((answer) => answer.questionId));
  return bank
    .filter(
      (question) => question.skill === skill && !answered.has(question.id),
    )
    .sort(
      (a, b) =>
        Math.abs(a.difficulty - level) - Math.abs(b.difficulty - level) ||
        a.id.localeCompare(b.id),
    )[0];
}

export function placementResult(answers: PlacementAnswer[]) {
  const skills = Object.fromEntries(
    placementSkills.map((skill) => {
      const evidence = answers.filter((answer) => answer.skill === skill);
      return [
        skill,
        {
          correct: evidence.filter((answer) => answer.correct).length,
          total: evidence.length,
        },
      ];
    }),
  );
  const correct = answers.filter((answer) => answer.correct).length;
  return {
    correct,
    total: answers.length,
    internalLevel: correct >= 9 ? "foundation-plus" : "foundation",
    confidence: "limited",
    skills,
    unavailableSkills: ["listening", "speaking", "independent-writing"],
    nextSteps:
      correct >= 9
        ? [
            "Ôn lại thanh điệu chưa chắc chắn.",
            "Bắt đầu bài Tự giới thiệu để xác nhận kiến thức.",
            "Hoàn thành bài rồi ôn thẻ đến hạn.",
          ]
        : [
            "Làm quen âm đọc và thanh điệu.",
            "Học bài Tự giới thiệu từ đầu.",
            "Ôn lại những từ vừa học.",
          ],
    note: "Gợi ý nội bộ từ 12 câu ngắn; không xác nhận cấp HSK và không tự mở khóa bài học.",
  };
}
