import { useCallback, useEffect, useState } from "react";
const key = "mam-han-study-v1";
function readProgress(): number {
  try {
    const value = Number(localStorage.getItem(key));
    return Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
  } catch {
    return 0;
  }
}
export function useStudyProgress() {
  const [completed, setCompleted] = useState(0);
  useEffect(() => {
    const sync = () => setCompleted(readProgress());
    sync();
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  const complete = useCallback(() => {
    const next = Math.max(completed, readProgress()) + 1;
    try {
      localStorage.setItem(key, String(next));
    } catch {}
    setCompleted(next);
  }, [completed]);
  return { completed, complete };
}
