import { Link } from "react-router-dom";
import { RabbitMark } from "../art/RabbitMark";
export function Footer() {
  return (
    <footer className="container site-footer">
      <div>
        <Link className="brand" to="/">
          <span className="brand-symbol">
            <RabbitMark />
          </span>
          Mầm Hán{" "}
          <span className="brand-chinese" lang="zh-CN">
            汉芽
          </span>
        </Link>
        <p>Mỗi ngày một chút lớn lên.</p>
      </div>
      <div className="footer-links">
        <a href="/#journey">Hành trình</a>
        <a href="/#method">Cách học</a>
        <Link to="/showcase">Thư viện giao diện</Link>
      </div>
      <div className="footer-bottom">
        <span>
          © {new Date().getFullYear()} Mầm Hán. Được tạo bằng sự tò mò.
        </span>
        <span>Bản trải nghiệm · Tiến độ lưu trên thiết bị</span>
      </div>
    </footer>
  );
}
