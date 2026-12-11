import { motion, useReducedMotion } from "motion/react";
import { Spot } from "../art/Spot";
import { Sticker } from "../art/Sticker";

// Minh họa vòng lặp động lực. Số liệu chỉ là ví dụ, chưa nối dữ liệu thật.
const weekDays = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
const litDays = 5;
const seals = [
  { hanzi: "初", earned: true },
  { hanzi: "声", earned: true },
  { hanzi: "笔", earned: true },
  { hanzi: "恒", earned: false },
  { hanzi: "远", earned: false },
];

export function SealCollection() {
  const reduced = useReducedMotion();
  const reveal = (delay: number) =>
    reduced
      ? {}
      : {
          initial: { opacity: 0, y: 20 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 0.3 },
          transition: { delay, duration: 0.5, ease: [0.22, 1, 0.36, 1] as const },
        };

  return (
    <section className="loop-section container" aria-labelledby="loop-title">
      <div className="loop-intro">
        <p className="eyebrow">ĐỘNG LỰC MỖI NGÀY</p>
        <h2 id="loop-title">Muốn quay lại vào ngày mai</h2>
        <p>Tiến bộ được thắp sáng, đóng dấu và nhắc lại đúng lúc — không chỉ là những con số.</p>
      </div>

      <div className="loop-layout">
        <motion.article className="loop-streak-card tile" data-tone="sun" {...reveal(0)}>
          <div className="loop-streak-copy">
            <p className="tile-label">Chuỗi ngày</p>
            <h3>Thắp một chiếc đèn mỗi ngày</h3>
            <p>Học vài phút là đủ giữ lửa. Bảy ngày liên tiếp thắp sáng cả dãy đèn lồng.</p>
            <div className="loop-streak" role="img" aria-label={`Ví dụ: ${litDays} trên 7 ngày đã thắp sáng`}>
              {weekDays.map((day, index) => (
                <span key={day} className={index < litDays ? "is-lit" : ""}>
                  <i />
                  <small>{day}</small>
                </span>
              ))}
            </div>
          </div>
          <Sticker pose="lantern" tint="sun" size="13rem" bob className="loop-streak-sticker" />
        </motion.article>

        <ul className="loop-rows">
          <motion.li className="loop-row" {...reveal(0.12)}>
            <Spot name="seal" size="4.5rem" />
            <div>
              <h3>Ấn triện thành tựu</h3>
              <p>Bước đầu tiên, bắt nhịp thanh điệu, nét bút vững vàng… Mỗi cột mốc một con dấu đỏ.</p>
              <div className="loop-seals" aria-label="Ví dụ: đã có 3 trên 5 ấn triện">
                {seals.map((seal) => (
                  <span key={seal.hanzi} lang="zh-CN" className={seal.earned ? "is-earned" : ""}>
                    {seal.hanzi}
                  </span>
                ))}
              </div>
            </div>
          </motion.li>
          <motion.li className="loop-row" {...reveal(0.22)}>
            <Spot name="cards" size="4.5rem" />
            <div>
              <h3>Ôn tập đúng lúc</h3>
              <p>Thẻ từ quay lại đúng ngày bạn sắp quên, để mỗi chữ đã học ở lại lâu hơn.</p>
              <p className="loop-review">
                <b>12</b> thẻ đến hạn hôm nay
              </p>
            </div>
          </motion.li>
        </ul>
      </div>
    </section>
  );
}
