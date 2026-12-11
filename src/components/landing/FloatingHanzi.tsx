import { useState } from "react";

// Chữ Hán trôi như đèn trời trên hero. Mỗi chữ là một nút: chạm để xem pinyin và nghĩa.
const lanternWords = [
  { hanzi: "你", pinyin: "nǐ", meaning: "bạn", x: "8%", y: "70%", delay: 0 },
  { hanzi: "好", pinyin: "hǎo", meaning: "tốt, khỏe", x: "40%", y: "8%", delay: 1.4 },
  { hanzi: "学", pinyin: "xué", meaning: "học", x: "44%", y: "62%", delay: 2.6 },
  { hanzi: "山", pinyin: "shān", meaning: "núi", x: "61%", y: "12%", delay: 0.8 },
  { hanzi: "月", pinyin: "yuè", meaning: "mặt trăng", x: "4%", y: "30%", delay: 2 },
] as const;

export function FloatingHanzi() {
  const [active, setActive] = useState<string | null>(null);

  return (
    <div className="hanzi-sky">
      {lanternWords.map((word) => {
        const open = active === word.hanzi;
        return (
          <button
            key={word.hanzi}
            type="button"
            className={`hanzi-lantern drift ${open ? "is-open" : ""}`}
            style={{ left: word.x, top: word.y, animationDelay: `${word.delay}s` }}
            aria-pressed={open}
            aria-label={`Chữ ${word.hanzi}, đọc ${word.pinyin}, nghĩa là ${word.meaning}`}
            onClick={() => setActive(open ? null : word.hanzi)}
          >
            <span className="hanzi-lantern-glyph" lang="zh-CN">
              {word.hanzi}
            </span>
            <span className="hanzi-lantern-tip" aria-hidden="true">
              <b>{word.pinyin}</b> {word.meaning}
            </span>
          </button>
        );
      })}
    </div>
  );
}
