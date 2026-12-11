import { useOutletContext } from "react-router-dom";
import { learnerCopy } from "./learner-copy";
import type { LearnerPreferences, LearningProfile } from "./learner-settings";
import type { Learner } from "./types";

export interface LearnerContext {
  learner: Learner;
  setPreferences: (preferences: LearnerPreferences) => void;
  setLearningProfile: (profile: LearningProfile) => void;
  setAvatarId: (avatarId: string | null) => void;
}

export function useLearner() {
  const context = useOutletContext<LearnerContext>();
  const locale = context.learner.preferences.uiLocale;
  return { ...context, locale, copy: learnerCopy(locale) };
}
