import type { LearnerPreferences, LearningProfile } from "./learner-settings";

export interface Learner {
  id: string;
  displayName: string;
  permissions: string[];
  preferences: LearnerPreferences;
  learningProfile: LearningProfile | null;
}

export interface LessonSummary {
  id: string;
  title: string;
  summary: string;
  bestScore: number | null;
  /** Chương chứa bài (tùy chọn); các bài liên tiếp cùng chương được nhóm trên bản đồ. */
  chapterId?: string;
  state: "available" | "inProgress" | "completed" | "locked";
}

export interface LearningHome {
  xp: number;
  dueCount: number;
  lessons: LessonSummary[];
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
  answer: AnswerFeedback | null;
}

export interface Attempt {
  id: string;
  title: string;
  lessonId: string;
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
