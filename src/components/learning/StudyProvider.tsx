import { createContext, useContext, useState, type ReactNode } from "react";
import { vocabulary } from "@/data/vocabulary";
import { useStudyProgress } from "@/hooks/useStudyProgress";
import { ReviewSession } from "./ReviewSession";
const StudyContext = createContext<{
  start: (title?: string) => void;
  completed: number;
}>({ start: () => {}, completed: 0 });
export function StudyProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false),
    [title, setTitle] = useState<string>();
  const { completed, complete } = useStudyProgress();
  return (
    <StudyContext.Provider
      value={{
        start: (t) => {
          setTitle(t);
          setOpen(true);
        },
        completed,
      }}
    >
      {children}
      <ReviewSession
        open={open}
        onClose={() => setOpen(false)}
        words={vocabulary}
        onComplete={complete}
        title={title}
      />
    </StudyContext.Provider>
  );
}
export const useStudy = () => useContext(StudyContext);
