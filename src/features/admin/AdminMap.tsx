import { useEffect, useState, type CSSProperties } from "react";
import { Button } from "@/components/ui/Button";
import { api } from "@/features/learning/api";
import { useApiResource } from "@/features/learning/useApiResource";
import { WorldScenery } from "@/features/learning/WorldScenery";
import { resolveWorldLayout, type WorldLayout } from "@/features/learning/world-layout";
import { AdminHeading, AdminError } from "./AdminUI";
type Layout = WorldLayout;
export default function AdminMap() {
  const resource = useApiResource<{ revision: number; layout: Layout }>(
    "/admin/map",
  );
  const lessons = useApiResource<
    { id: string; title: string; retired: boolean }[]
  >("/admin/lesson-options");
  const [layout, setLayout] = useState<Layout>(),
    [selected, setSelected] = useState(""),
    [reason, setReason] = useState(""),
    [error, setError] = useState<unknown>(),
    [busy, setBusy] = useState(false),
    [saved, setSaved] = useState(false);
  useEffect(() => {
    if (resource.data) setLayout(structuredClone(resolveWorldLayout(resource.data.layout)));
  }, [resource.data]);
  function move(id: string, x: number, y: number) {
    if (!layout) return;
    setSaved(false);
    setLayout({
      ...layout,
      pins: layout.pins.map((pin) =>
        pin.lessonId === id
          ? {
              ...pin,
              x: Math.max(0, Math.min(1, x)),
              y: Math.max(0, Math.min(1, y)),
            }
          : pin,
      ),
    });
  }
  async function save() {
    if (!layout || busy) return;
    setBusy(true);
    setError(undefined);
    try {
      await api("/admin/map", {
        method: "PUT",
        body: JSON.stringify({
          revision: resource.data!.revision,
          layout,
          reason,
        }),
      });
      setSaved(true);
      resource.reload();
    } catch (cause) {
      setError(cause);
    } finally {
      setBusy(false);
    }
  }
  const pin = layout?.pins.find((item) => item.lessonId === selected);
  const lessonById = new Map(
    lessons.data?.map((lesson) => [lesson.id, lesson]) ?? [],
  );
  return (
    <>
      <AdminHeading
        title="Bản đồ hành trình"
        description="Kéo các trạm hoặc dùng phím mũi tên. Lưu bố cục để áp dụng cho bản đồ của người học."
      >
        <Button
          disabled={!layout || reason.trim().length < 8}
          loading={busy}
          onClick={save}
        >
          Lưu bố cục
        </Button>
      </AdminHeading>
      {resource.error && <AdminError error={resource.error} />}{" "}
      {!!error && <AdminError error={error} />}{" "}
      {saved && (
        <p className="admin-success" role="status">
          Đã lưu bố cục bản đồ.
        </p>
      )}
      {layout ? (
        <div className="admin-map-layout">
          <section className="admin-card">
            <div className="admin-card-heading">
              <h2>Preview bản đồ</h2>
              <span className="admin-muted">
                Revision {resource.data?.revision}
              </span>
            </div>
            <div
              className="admin-map-canvas"
              role="group"
              aria-label="Chỉnh vị trí trạm trên bản đồ"
            >
              <WorldScenery layout={layout} />
              <svg
                viewBox="0 0 1536 1024"
                className="admin-map-routes"
                aria-hidden="true"
              >
                {layout.routes.map((route, index) => {
                  const from = layout.pins.find(
                      (pin) => pin.lessonId === route.from,
                    ),
                    to = layout.pins.find((pin) => pin.lessonId === route.to);
                  return from && to ? (
                    <path
                      key={index}
                      d={`M${from.x * 1536} ${from.y * 1024} C${route.control1.x * 1536} ${route.control1.y * 1024} ${route.control2.x * 1536} ${route.control2.y * 1024} ${to.x * 1536} ${to.y * 1024}`}
                    />
                  ) : null;
                })}
              </svg>
              {layout.pins.map((pin, index) => (
                <button
                  type="button"
                  key={pin.lessonId}
                  className={`admin-map-pin ${selected === pin.lessonId ? "selected" : ""}`}
                  style={
                    {
                      left: `${pin.x * 100}%`,
                      top: `${pin.y * 100}%`,
                    } as CSSProperties
                  }
                  aria-label={`Di chuyển trạm ${lessonById.get(pin.lessonId)?.title ?? pin.lessonId}`}
                  onClick={() => setSelected(pin.lessonId)}
                  onPointerDown={(event) => {
                    setSelected(pin.lessonId);
                    event.currentTarget.setPointerCapture(event.pointerId);
                  }}
                  onPointerMove={(event) => {
                    if (!event.currentTarget.hasPointerCapture(event.pointerId))
                      return;
                    const rect =
                      event.currentTarget.parentElement!.getBoundingClientRect();
                    move(
                      pin.lessonId,
                      (event.clientX - rect.left) / rect.width,
                      (event.clientY - rect.top) / rect.height,
                    );
                  }}
                  onPointerUp={(event) => {
                    if (event.currentTarget.hasPointerCapture(event.pointerId))
                      event.currentTarget.releasePointerCapture(
                        event.pointerId,
                      );
                  }}
                  onKeyDown={(event) => {
                    const delta = {
                      ArrowLeft: [-0.01, 0],
                      ArrowRight: [0.01, 0],
                      ArrowUp: [0, -0.01],
                      ArrowDown: [0, 0.01],
                    }[event.key];
                    if (delta) {
                      event.preventDefault();
                      setSelected(pin.lessonId);
                      move(pin.lessonId, pin.x + delta[0], pin.y + delta[1]);
                    }
                  }}
                >
                  {index + 1}
                  <span>
                    {lessonById.get(pin.lessonId)?.title ?? pin.lessonId}
                  </span>
                </button>
              ))}
            </div>
            <label className="admin-field">
              <span>Lý do cập nhật *</span>
              <textarea
                className="admin-input"
                rows={2}
                minLength={8}
                maxLength={500}
                value={reason}
                onChange={(event) => setReason(event.target.value)}
              />
            </label>
          </section>
          <aside className="admin-card admin-form">
            <h2>Trạm & đường nối</h2>
            <label className="admin-field">
              <span>Chọn trạm</span>
              <select
                className="admin-input"
                value={selected}
                onChange={(event) => setSelected(event.target.value)}
              >
                <option value="">Chọn trạm…</option>
                {layout.pins.map((pin) => (
                  <option key={pin.lessonId} value={pin.lessonId}>
                    {lessonById.get(pin.lessonId)?.title ?? pin.lessonId}
                  </option>
                ))}
              </select>
            </label>
            {pin && (
              <>
                <label className="admin-field">
                  <span>Vị trí ngang · {(pin.x * 100).toFixed(0)}%</span>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={pin.x * 100}
                    onChange={(event) =>
                      move(
                        pin.lessonId,
                        Number(event.target.value) / 100,
                        pin.y,
                      )
                    }
                  />
                </label>
                <label className="admin-field">
                  <span>Vị trí dọc · {(pin.y * 100).toFixed(0)}%</span>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={pin.y * 100}
                    onChange={(event) =>
                      move(
                        pin.lessonId,
                        pin.x,
                        Number(event.target.value) / 100,
                      )
                    }
                  />
                </label>
                <button
                  className="admin-text-link"
                  type="button"
                  disabled={layout.pins.length <= 1}
                  onClick={() =>
                    setLayout({
                      ...layout,
                      pins: layout.pins.filter(
                        (item) => item.lessonId !== pin.lessonId,
                      ),
                      routes: layout.routes.filter(
                        (route) =>
                          route.from !== pin.lessonId &&
                          route.to !== pin.lessonId,
                      ),
                    })
                  }
                >
                  Bỏ trạm khỏi bản đồ
                </button>
              </>
            )}
            <label className="admin-field">
              <span>Thêm trạm từ bài đã xuất bản</span>
              <select
                className="admin-input"
                value=""
                onChange={(event) => {
                  if (event.target.value) {
                    setLayout({
                      ...layout,
                      pins: [
                        ...layout.pins,
                        { lessonId: event.target.value, x: 0.5, y: 0.5 },
                      ],
                    });
                    setSelected(event.target.value);
                  }
                }}
              >
                <option value="">Chọn bài học…</option>
                {lessons.data
                  ?.filter(
                    (lesson) =>
                      !lesson.retired &&
                      !layout.pins.some((pin) => pin.lessonId === lesson.id),
                  )
                  .map((lesson) => (
                    <option key={lesson.id} value={lesson.id}>
                      {lesson.title}
                    </option>
                  ))}
              </select>
            </label>
            <h3>Đường nối</h3>
            {layout.routes.map((route, index) => (
              <div className="admin-map-route-row" key={index}>
                <span>
                  {lessonById.get(route.from)?.title ?? route.from} →{" "}
                  {lessonById.get(route.to)?.title ?? route.to}
                </span>
                <button
                  type="button"
                  aria-label={`Xóa đường nối ${index + 1}`}
                  onClick={() =>
                    setLayout({
                      ...layout,
                      routes: layout.routes.filter((_, i) => i !== index),
                    })
                  }
                >
                  ×
                </button>
              </div>
            ))}
            <form
              className="admin-form"
              onSubmit={(event) => {
                event.preventDefault();
                const fields = new FormData(event.currentTarget),
                  from = String(fields.get("from")),
                  to = String(fields.get("to"));
                if (
                  from === to ||
                  layout.routes.some(
                    (route) => route.from === from && route.to === to,
                  )
                )
                  return;
                const a = layout.pins.find((pin) => pin.lessonId === from)!,
                  b = layout.pins.find((pin) => pin.lessonId === to)!;
                setLayout({
                  ...layout,
                  routes: [
                    ...layout.routes,
                    {
                      from,
                      to,
                      control1: { x: (a.x * 2 + b.x) / 3, y: a.y },
                      control2: { x: (a.x + b.x * 2) / 3, y: b.y },
                    },
                  ],
                });
              }}
            >
              <label className="admin-field">
                <span>Từ trạm</span>
                <select className="admin-input" name="from" required>
                  {layout.pins.map((pin) => (
                    <option key={pin.lessonId} value={pin.lessonId}>
                      {lessonById.get(pin.lessonId)?.title ?? pin.lessonId}
                    </option>
                  ))}
                </select>
              </label>
              <label className="admin-field">
                <span>Đến trạm</span>
                <select className="admin-input" name="to" required>
                  {layout.pins.map((pin) => (
                    <option key={pin.lessonId} value={pin.lessonId}>
                      {lessonById.get(pin.lessonId)?.title ?? pin.lessonId}
                    </option>
                  ))}
                </select>
              </label>
              <Button size="sm" variant="secondary" type="submit">
                Thêm đường nối
              </Button>
            </form>
          </aside>
        </div>
      ) : (
        <p role="status">Đang tải bản đồ…</p>
      )}
    </>
  );
}
