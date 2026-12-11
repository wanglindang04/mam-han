import { Link } from "react-router-dom";
import { TigerMark } from "@/components/art/TigerMark";

export function AcademyBrand() {
  return (
    <Link className="brand academy-brand" to="/">
      <span className="brand-symbol"><TigerMark /></span>
      <span>Mầm Hán <span className="brand-chinese" lang="zh-CN">汉芽</span></span>
    </Link>
  );
}
