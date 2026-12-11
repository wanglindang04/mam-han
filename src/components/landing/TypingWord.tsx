import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";

const typeDelay = 90;
const eraseDelay = 45;
const holdDelay = 1600;

// Gõ lần lượt từng từ rồi xóa, như con trỏ đang viết. Người dùng giảm chuyển động sẽ thấy từ đầu tiên đứng yên.
export function TypingWord({ words }: { words: readonly string[] }) {
  const reduced = useReducedMotion();
  const [wordIndex, setWordIndex] = useState(0);
  const [length, setLength] = useState(words[0].length);
  const [erasing, setErasing] = useState(false);

  useEffect(() => {
    if (reduced) return;
    const word = words[wordIndex];
    let delay = erasing ? eraseDelay : typeDelay;
    if (!erasing && length === word.length) delay = holdDelay;

    const timer = window.setTimeout(() => {
      if (!erasing && length === word.length) {
        setErasing(true);
      } else if (erasing && length === 0) {
        setErasing(false);
        setWordIndex((index) => (index + 1) % words.length);
      } else {
        setLength((value) => value + (erasing ? -1 : 1));
      }
    }, delay);
    return () => window.clearTimeout(timer);
  }, [reduced, words, wordIndex, length, erasing]);

  const text = reduced ? words[0] : words[wordIndex].slice(0, length);
  return (
    <span className="typing-word">
      <span aria-hidden="true">{text}</span>
      <span className="typing-caret" aria-hidden="true" />
      <span className="sr-only">{words.join(", ")}</span>
    </span>
  );
}
