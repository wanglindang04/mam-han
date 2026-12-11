import type { LearnerPreferences, LearningProfile } from "./learner-settings";

export interface Learner {
  id: string;
  displayName: string;
  /** Avatar hệ thống đã chọn (src/features/account/avatars.ts); null thì hiện chữ cái đầu. */
  avatarId: string | null;
  permissions: string[];
  preferences: LearnerPreferences;
  learningProfile: LearningProfile | null;
}

export interface LessonSummary {
  id: string;
  title: string;
  summary: string;
  bestScore: number | null;
  /** Hành trình chứa bài; null với bài lẻ không thuộc hành trình nào. */
  journeyId?: string | null;
  /** vocab: học từ mới · quiz: luyện tập tổng hợp · test: bài kiểm tra cuối hành trình. */
  kind?: LessonKind;
  state: "available" | "inProgress" | "completed" | "locked";
}

export type LessonKind = "vocab" | "quiz" | "test";

export interface JourneySummary {
  id: string;
  title: string;
  summary: string;
  completed: number;
  total: number;
}

export interface LearningHome {
  xp: number;
  dueCount: number;
  lessons: LessonSummary[];
  journeys?: JourneySummary[];
}

/** Thẻ từ mới hiển thị trước câu hỏi của bài học từ. */
export interface IntroCard {
  hanzi: string;
  pinyin: string;
  traditional: string | null;
  meaningVi: string;
  meaningEn: string;
  note?: string;
  noteEn?: string;
  example?: { zh: string; pinyin: string; vi: string; en: string };
}

export interface AnswerFeedback {
  value: string;
  correct: boolean;
  feedback: string;
}

export interface Exercise {
  id: string;
  type: string;
  schemaVersion: number;
  prompt: string;
  cue: string;
  options: { id: string; text: string }[];
  /** Tên chặng của bài nhiều chặng ("Ghép nghĩa"…); null với bài một chặng. */
  stage?: string | null;
  answer: AnswerFeedback | null;
}

export interface Attempt {
  id: string;
  title: string;
  lessonId: string;
  kind?: LessonKind;
  intro?: IntroCard[];
  submitted: boolean;
  exercises: Exercise[];
}

export interface LessonResult {
  score: number;
  passed: boolean;
  xpAwarded: number;
}

export interface ReviewQueue {
  items: {
    id: string;
    glyph: string;
    glyphScript: "zh-Hans" | "zh-Hant";
    alternateGlyph: string | null;
    pinyin: string;
    meaning: string;
    skill: string;
  }[];
  hasMore: boolean;
}
