import type { Exercise } from "@/features/learning/types";

export interface TrialSnapshot {
  id: string;
  claimed: boolean;
  exercises: Exercise[];
  result: { correct: number; total: number; score: number; passed: boolean } | null;
}
