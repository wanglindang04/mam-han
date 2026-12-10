import { Link } from "react-router-dom";
import { useState } from "react";
import { useStudy } from "../learning/StudyProvider";
import { Icon } from "../ui/Icon";
import { Button } from "../ui/Button";
import { TigerMark } from "../art/TigerMark";
export function SiteHeader() {
  const [menu, setMenu] = useState(false);
  const { start } = useStudy();
  return (
    <header className="site-header">
      <nav className="nav-shell" aria-label="Điều hướng chính">
        <Link to="/" className="brand" aria-label="Mầm Hán — Trang chủ">
          <span className="brand-symbol">
            <TigerMark />
          </span>
          <span>
            Mầm Hán
            <span className="brand-chinese" lang="zh-CN">
              汉芽
            </span>
          </span>
        </Link>
        <div className="nav-desktop">
          <a href="/#journey">Hành trình học</a>
          <a href="/#method">Cách học</a>
          <a href="/#practice">Góc luyện tập</a>
          <Link to="/learn">Vào lớp</Link>
        </div>
        <div className="nav-actions">
          <button className="nav-login" onClick={() => start()}>
            Học thử
          </button>
          <Button size="sm" onClick={() => start()}>
            Bắt đầu học
          </Button>
          <button
            className="icon-button mobile-toggle"
            aria-label={menu ? "Đóng menu" : "Mở menu"}
            aria-expanded={menu}
            aria-controls="mobile-nav"
            onClick={() => setMenu((v) => !v)}
          >
            <Icon name={menu ? "close" : "menu"} />
          </button>
        </div>
      </nav>
      {menu && (
        <div id="mobile-nav" className="mobile-nav">
          <Link to="/learn" onClick={() => setMenu(false)}>Vào lớp</Link>
          <a href="/#journey" onClick={() => setMenu(false)}>
            Hành trình học
          </a>
          <a href="/#method" onClick={() => setMenu(false)}>
            Cách học
          </a>
          <a href="/#practice" onClick={() => setMenu(false)}>
            Góc luyện tập
          </a>
          <Link to="/showcase" onClick={() => setMenu(false)}>
            Thư viện component
          </Link>
        </div>
      )}
    </header>
  );
}
