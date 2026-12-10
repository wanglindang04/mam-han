import { PaintedScene } from "../art/PaintedScene";
import { Icon } from "../ui/Icon";
import { Button } from "../ui/Button";
import { useStudy } from "../learning/StudyProvider";
import { motion, useReducedMotion } from "motion/react";
import { Link } from "react-router-dom";
export function Hero() {
  const { start } = useStudy();
  const reduced = useReducedMotion();
  return (
    <section className="adventure-hero">
      <div className="hero-illustration" aria-hidden="true">
        <PaintedScene variant="hero" eager />
        <svg className="wind-leaf leaf-a" viewBox="0 0 40 20">
          <path d="M2 10Q20-10 38 7Q20 28 2 10Z" fill="#a9c16e" />
          <path d="m5 10 27-2" stroke="#617e45" />
        </svg>
        <svg className="wind-leaf leaf-b" viewBox="0 0 40 20">
          <path d="M2 10Q20-10 38 7Q20 28 2 10Z" fill="#e8b164" />
        </svg>
      </div>
      <div className="container adventure-hero-inner">
        <motion.div
          className="adventure-hero-copy"
          initial={false}
          animate={reduced ? undefined : { opacity: [0.6, 1], y: [14, 0] }}
          transition={{ duration: 0.65 }}
        >
          <p className="hero-intro">Nǐ hǎo! Một thế giới mới đang chờ bạn.</p>
          <h1>
            Học tiếng Trung.
            <br />
            Đi xa hơn
            <br />
            <span>từng ngày.</span>
          </h1>
          <p className="adventure-hero-description">
            Từ lời chào đầu tiên đến những câu chuyện của riêng bạn. Cùng Mầm
            khám phá tiếng Trung qua từng chặng phiêu lưu.
          </p>
          <Button onClick={() => start()} className="adventure-start">
            Gieo mầm đầu tiên <Icon name="leaf" size={20} />
          </Button>
          <p className="hero-small-note">
            <Link to="/trial" className="hero-trial-link">Học thử 3 câu khi chưa có tài khoản</Link>
          </p>
          <a href="#journey" className="hero-explore-link">
            Khám phá thế giới của Mầm <Icon name="chevron" size={17} />
          </a>
        </motion.div>
      </div>
      <div className="hero-bottom-note">
        <span lang="zh-CN">千里之行，始于足下。</span>
        <span>Đường xa bắt đầu từ một bước chân.</span>
      </div>
    </section>
  );
}
