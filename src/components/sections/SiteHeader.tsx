import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { TigerMark } from "../art/TigerMark";
import { ButtonLink } from "../ui/ButtonLink";
import { Icon } from "../ui/Icon";
import { landingLinks } from "./landing-links";

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const header = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const { hash } = useLocation();

  useEffect(() => {
    if (!menuOpen) return;
    const desktop = window.matchMedia("(min-width: 900px)");
    const closeMenu = () => setMenuOpen(false);

    function closeOutside(event: PointerEvent) {
      if (event.target instanceof Node && !header.current?.contains(event.target)) closeMenu();
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      closeMenu();
      toggle.current?.focus();
    }

    desktop.addEventListener("change", closeMenu);
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      desktop.removeEventListener("change", closeMenu);
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [menuOpen]);

  const sectionLinks = landingLinks.map(({ to, label }) => (
    <Link key={to} to={to} aria-current={to === `/${hash}` ? "location" : undefined} onClick={() => setMenuOpen(false)}>
      {label}
    </Link>
  ));

  return (
    <header className="site-header" ref={header}>
      <nav className="nav-shell" aria-label="Điều hướng chính" onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setMenuOpen(false);
      }}>
        <Link to="/" className="brand" aria-label="Mầm Hán — Trang chủ" onClick={() => setMenuOpen(false)}>
          <span className="brand-symbol"><TigerMark /></span>
          <span>Mầm Hán<span className="brand-chinese" lang="zh-CN">汉芽</span></span>
        </Link>
        <div className="nav-desktop">{sectionLinks}</div>
        <div className="nav-actions">
          <Link className="nav-account-link" to="/login">Đăng nhập</Link>
          <ButtonLink size="sm" to="/learn">Vào lớp</ButtonLink>
          <button
            ref={toggle}
            type="button"
            className="icon-button mobile-toggle"
            aria-label={menuOpen ? "Đóng menu" : "Mở menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <Icon name={menuOpen ? "close" : "menu"} />
          </button>
        </div>
        <div id="mobile-nav" className="mobile-nav" hidden={!menuOpen}>
          {sectionLinks}
          <Link to="/login" onClick={() => setMenuOpen(false)}>Đăng nhập</Link>
        </div>
      </nav>
    </header>
  );
}
