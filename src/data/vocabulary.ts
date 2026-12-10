export type Vocabulary = {
  id: string;
  hanzi: string;
  pinyin: string;
  meaning: string;
  example: string;
  translation: string;
  level: number;
};
export const vocabulary: Vocabulary[] = [
  {
    id: "nihao",
    hanzi: "你好",
    pinyin: "nǐ hǎo",
    meaning: "Xin chào",
    example: "你好，很高兴认识你。",
    translation: "Xin chào, rất vui được làm quen với bạn.",
    level: 1,
  },
  {
    id: "xiexie",
    hanzi: "谢谢",
    pinyin: "xiè xie",
    meaning: "Cảm ơn",
    example: "谢谢你的帮助。",
    translation: "Cảm ơn sự giúp đỡ của bạn.",
    level: 1,
  },
  {
    id: "pengyou",
    hanzi: "朋友",
    pinyin: "péng you",
    meaning: "Bạn bè",
    example: "他是我的朋友。",
    translation: "Anh ấy là bạn của tôi.",
    level: 1,
  },
];
