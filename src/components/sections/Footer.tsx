import { Link } from "react-router-dom";
import { TigerMark } from "../art/TigerMark";
import { landingLinks } from "./landing-links";
export function Footer() {
  return (
    <footer className="container site-footer">
      <div>
        <Link className="brand" to="/">
          <span className="brand-symbol">
            <TigerMark />
          </span>
          Mầm Hán{" "}
          <span className="brand-chinese" lang="zh-CN">
            汉芽
          </span>
        </Link>
        <p>Mỗi ngày một chút lớn lên.</p>
      </div>
      <div className="footer-links">
        {landingLinks.map(({ to, label }) => <Link key={to} to={to}>{label}</Link>)}
        <Link to="/showcase">Thư viện giao diện</Link>
      </div>
      <div className="footer-bottom">
        <span>
          © {new Date().getFullYear()} Mầm Hán. Được tạo bằng sự tò mò.
        </span>
      </div>
    </footer>
  );
}
