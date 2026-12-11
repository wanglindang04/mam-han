import { motion, useReducedMotion } from "motion/react";
import { Link } from "react-router-dom";
import { Icon } from "../ui/Icon";
import { ButtonLink } from "../ui/ButtonLink";
import { FloatingHanzi } from "../landing/FloatingHanzi";
import { TypingWord } from "../landing/TypingWord";

const heroTopics = ["Pinyin", "Chữ Hán", "Hội thoại", "Ngữ pháp", "Luyện viết"] as const;

export function Hero() {
  const reduced = useReducedMotion();

  return (
    <section className="island-hero" aria-labelledby="hero-title">
      <div className="island-hero-art blob-frame" aria-hidden="true">
        <img src="/art/scenes/hero-day.webp" width="1536" height="1024" alt="" fetchPriority="high" draggable="false" />
        <span className="wind-leaf hero-cloud cloud-a" />
        <span className="wind-leaf hero-cloud cloud-b" />
      </div>
      <FloatingHanzi />

      <div className="container island-hero-inner">
        <motion.div
          className="island-hero-copy"
          initial={reduced ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="island-hero-kicker">
            <span lang="zh-CN">你好</span> Nǐ hǎo! Một thế giới mới đang chờ bạn.
          </p>
          <h1 id="hero-title">
            Học tiếng Trung.
            <br />
            Đi xa hơn từng ngày.
            <span className="island-hero-topic">
              Cùng Tiểu Hổ học <TypingWord words={heroTopics} />
            </span>
          </h1>
          <div className="hero-actions">
            <ButtonLink to="/trial" className="hero-start">
              Học thử 3 câu <Icon name="play" size={14} />
            </ButtonLink>
            <Link to="/#journey" className="hero-explore">
              Xem lộ trình
            </Link>
          </div>
          <p className="island-hero-signin">
            Đã có tài khoản? <Link to="/login">Đăng nhập</Link>
          </p>
        </motion.div>
      </div>
    </section>
  );
}
