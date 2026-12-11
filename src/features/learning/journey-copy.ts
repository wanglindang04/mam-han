import type { LearnerPreferences } from "./learner-settings";

// Chữ riêng cho giao diện bản đồ / bài học / ôn tập (Design System V2).
const vi = {
  continueLearning: "Tiếp tục học",
  startLearning: "Bắt đầu học",
  whereAmI: "Bạn đang ở đây",
  whatNext: "Việc tiếp theo",
  toReview: "Cần ôn lại",
  unlocksNext: "Sắp mở khóa",
  unlockHint: (title: string) => `Hoàn thành “${title}” để mở trạm này.`,
  allDone: "Bạn đã đi hết các trạm hiện có. Hãy ôn lại để nhớ lâu hơn.",
  nothingToReview: "Chưa có thẻ nào cần ôn.",
  noMoreStops: "Chưa có trạm nào đang khóa.",
  xpTotal: "Điểm kinh nghiệm",
  stopNumber: (n: number) => `Trạm ${n}`,
  resultPassedNote: "Tiểu Hổ tự hào về bạn!",
  resultFailedNote: "Chưa đạt lần này, luyện thêm là được.",
  scoreLabel: "Điểm số",
  flipHint: "Chạm để lật thẻ",
  skillPinyin: "Đọc pinyin",
  skillMeaning: "Hiểu nghĩa",
  reviewSubtitle: "Lật từng thẻ để nhớ chữ, pinyin và nghĩa.",
  reviewEmptyTitle: "Hết thẻ cần ôn rồi!",
  dueBadge: (count: number) => `${count} thẻ`,
  question: (n: number, total: number) => `Câu ${n}/${total}`,
  mapHere: "Học tiếp",
};

const en: typeof vi = {
  continueLearning: "Continue learning",
  startLearning: "Start learning",
  whereAmI: "You are here",
  whatNext: "Up next",
  toReview: "To review",
  unlocksNext: "Unlocks next",
  unlockHint: (title) => `Finish “${title}” to open this stop.`,
  allDone: "You have visited every stop for now. Review to remember longer.",
  nothingToReview: "No cards to review yet.",
  noMoreStops: "No locked stops right now.",
  xpTotal: "Experience points",
  stopNumber: (n) => `Stop ${n}`,
  resultPassedNote: "Tiểu Hổ is proud of you!",
  resultFailedNote: "Not this time. A little more practice will do it.",
  scoreLabel: "Score",
  flipHint: "Tap to flip the card",
  skillPinyin: "Read pinyin",
  skillMeaning: "Know the meaning",
  reviewSubtitle: "Flip each card to recall the character, pinyin and meaning.",
  reviewEmptyTitle: "No cards left to review!",
  dueBadge: (count) => `${count} cards`,
  question: (n, total) => `Question ${n}/${total}`,
  mapHere: "Continue",
};

export function journeyCopy(locale: LearnerPreferences["uiLocale"]) {
  return locale === "en-US" ? en : vi;
}
