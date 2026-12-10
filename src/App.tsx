import { lazy, Suspense, useEffect } from "react";
import { Link, Route, Routes, useLocation } from "react-router-dom";
import HomePage from "./pages/HomePage";

const ShowcasePage = lazy(() => import("./pages/ShowcasePage"));

function RouteEffects() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    document.title =
      pathname.replace(/\/$/, "") === "/showcase"
        ? "Thư viện giao diện — Mầm Hán"
        : "Mầm Hán — Mỗi ngày một chút lớn lên";
    const frame = requestAnimationFrame(() => {
      if (hash)
        document
          .getElementById(decodeURIComponent(hash.slice(1)))
          ?.scrollIntoView();
      else window.scrollTo(0, 0);
    });
    return () => cancelAnimationFrame(frame);
  }, [pathname, hash]);
  return null;
}

export function App() {
  return (
    <>
      <a className="skip-link" href="#main">
        Đến nội dung chính
      </a>
      <Suspense
        fallback={
          <main id="main" className="container py-16" role="status">
            Đang mở thư viện giao diện…
          </main>
        }
      >
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/showcase" element={<ShowcasePage />} />
          <Route
            path="*"
            element={
              <main id="main" className="container py-16">
                <h1>Không tìm thấy trang</h1>
                <Link to="/">Về trang chủ</Link>
              </main>
            }
          />
        </Routes>
        <RouteEffects />
      </Suspense>
    </>
  );
}
