export interface LearnerPreferences {
  uiLocale: "vi-VN" | "en-US";
  supportLocale: "vi" | "en";
  scriptPreference: "simplified" | "traditional" | "both";
  pinyinMode: "always" | "onTap" | "hide";
  timezone: string;
}

export interface LearningProfile {
  goal: "hsk" | "conversation" | "work" | "writing" | "curiosity";
  level: "new" | "beginner" | "returning";
  dailyMinutes: 5 | 10 | 15 | 25;
}
