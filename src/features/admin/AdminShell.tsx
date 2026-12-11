import { useEffect, useRef, useState } from "react";
import {
  Link,
  Navigate,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { TigerMark } from "@/components/art/TigerMark";
import { api, ApiError } from "@/features/learning/api";
import { useApiResource } from "@/features/learning/useApiResource";
import { moduleLinks, type AdminUser } from "./admin-model";
import { AdminError, AdminModal } from "./AdminUI";
import { AdminIcon } from "./AdminIcon";
import "@/styles/admin.css";

export default function AdminShell() {
  const session = useApiResource<AdminUser>("/me");
  const location = useLocation(),
    navigate = useNavigate();
  const [menu, setMenu] = useState(false),
    [search, setSearch] = useState<string | null>(null),
    [error, setError] = useState<unknown>();
  const trigger = useRef<HTMLButtonElement>(null);
  const [dark, setDark] = useState(
    () => localStorage.getItem("mam-han-admin-theme") === "dark",
  );
  const learner = session.data;
  const allowed = moduleLinks.filter((item) =>
    learner?.permissions.includes(item.permission),
  );
  useEffect(() => {
    setMenu(false);
    setSearch(null);
    document.title = "Quản trị — Mầm Hán";
  }, [location.pathname, location.search]);
  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key === "k") {
        event.preventDefault();
        setSearch("");
      }
      if (event.key === "Escape" && menu) {
        setMenu(false);
        trigger.current?.focus();
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [menu]);
  if (session.error instanceof ApiError && session.error.status === 401)
    return (
      <Navigate
        to="/login"
        replace
        state={{ returnTo: location.pathname + location.search }}
      />
    );
  if (learner && !learner.permissions.includes("Admin.Access"))
    return (
      <main id="main" className="admin-access-denied">
        <h1>Bạn không có quyền quản trị</h1>
        <p>Hãy dùng tài khoản được cấp vai trò quản trị.</p>
        <Link to="/learn">Về lớp học</Link>
      </main>
    );
  if (
    learner &&
    (learner.mustChangePassword ||
      !learner.mfaEnabled ||
      !learner.mfaAuthenticated)
  )
    return <Navigate to="/account" replace state={{ adminSetup: true }} />;
  async function logout() {
    try {
      await api("/auth/logout", { method: "POST" });
      navigate("/login", { replace: true });
    } catch (cause) {
      setError(cause);
    }
  }
  return (
    <div className="admin-shell" data-theme={dark ? "dark" : "light"}>
      <aside className={`admin-sidebar ${menu ? "is-open" : ""}`}>
        <Link className="admin-brand" to="/admin">
          <TigerMark />
          <span>
            Mầm Hán<small>ADMIN CONSOLE</small>
          </span>
        </Link>
        <nav aria-label="Quản trị">
          {allowed.map((item, index) => {
            const active =
              location.pathname === item.to.split("?")[0] &&
              (item.to.includes("?")
                ? new URLSearchParams(location.search).get('kind')===new URLSearchParams(item.to.split('?')[1]).get('kind')
                : true);
            return (
              <div key={item.to}>
                {(index === 0 || allowed[index - 1].group !== item.group) && (
                  <p className="admin-nav-group">{item.group}</p>
                )}
                <Link
                  to={item.to}
                  className={active ? "active" : ""}
                  aria-current={active ? "page" : undefined}
                >
                  <AdminIcon name={item.icon} />
                  <span>{item.label}</span>
                  {active && <span className="admin-nav-dot" />}
                </Link>
              </div>
            );
          })}
        </nav>
        <div className="admin-sidebar-footer">
          <span className="admin-avatar">
            {learner?.displayName?.slice(0, 1) ?? "M"}
          </span>
          <span>
            {learner?.displayName ?? "Đang tải…"}
            <small>Phiên đã xác thực hai bước</small>
          </span>
          <Link to="/account" aria-label="Bảo mật tài khoản">
            <AdminIcon name="settings" />
          </Link>
        </div>
      </aside>
      {menu && (
        <button
          className="admin-sidebar-backdrop"
          onClick={() => setMenu(false)}
          aria-label="Đóng menu quản trị"
        />
      )}
      <div className="admin-workspace">
        <header className="admin-topbar">
          <button
            ref={trigger}
            className="admin-icon-button admin-menu-trigger"
            onClick={() => setMenu((v) => !v)}
            aria-label="Mở menu quản trị"
            aria-expanded={menu}
          >
            <AdminIcon name="menu" />
          </button>
          <button
            className="admin-search-trigger"
            onClick={() => setSearch("")}
          >
            <AdminIcon name="search" />
            <span>Tìm trang quản trị…</span>
            <kbd>Ctrl K</kbd>
          </button>
          <div className="admin-topbar-actions">
            <Link to="/learn">Vào lớp học</Link>
            <button
              className="admin-icon-button"
              onClick={() => {
                setDark(!dark);
                localStorage.setItem(
                  "mam-han-admin-theme",
                  !dark ? "dark" : "light",
                );
              }}
              aria-label="Đổi giao diện sáng tối"
            >
              <AdminIcon name="sun" />
            </button>
            <button
              className="admin-avatar"
              title="Đăng xuất"
              aria-label="Đăng xuất quản trị"
              onClick={logout}
            >
              {learner?.displayName?.slice(0, 1) ?? "M"}
            </button>
          </div>
        </header>
        <main id="main" className="admin-main">
          {!!error && <AdminError error={error} />}{" "}
          {!learner ? (
            session.error ? (
              <AdminError error={session.error} retry={session.reload} />
            ) : (
              <p role="status">Đang kiểm tra phiên quản trị…</p>
            )
          ) : (
            <Outlet context={{ admin: learner }} />
          )}
        </main>
        <footer className="admin-footer">
          <span>Mầm Hán · Không gian quản trị</span>
          <span>Dữ liệu trực tiếp từ PostgreSQL</span>
        </footer>
      </div>
      {search !== null && (
        <AdminModal title="Đi tới module" onClose={() => setSearch(null)}>
          <input
            className="admin-input"
            autoFocus
            aria-label="Tìm module quản trị"
            placeholder="Tên module…"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <div className="admin-quick-links">
            {allowed
              .filter((item) =>
                item.label
                  .toLocaleLowerCase("vi")
                  .includes(search.toLocaleLowerCase("vi")),
              )
              .map((item) => (
                <Link key={item.to} to={item.to}>
                  <AdminIcon name={item.icon} />
                  {item.label}
                  <AdminIcon name="arrow" size={14} />
                </Link>
              ))}
          </div>
        </AdminModal>
      )}
    </div>
  );
}
