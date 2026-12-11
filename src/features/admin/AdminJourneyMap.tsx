import { useEffect, useState, type FormEvent, type PointerEvent } from "react";
import { Button } from "@/components/ui/Button";
import { api } from "@/features/learning/api";
import { useApiResource } from "@/features/learning/useApiResource";
import type {
  ChunkName,
  JourneyConfig,
} from "@/features/learning/journey-path";
import { AdminHeading, AdminError } from "./AdminUI";

interface Catalog {
  size: { width: number; height: number };
  chunks: Record<
    ChunkName,
    {
      stops: { x: number; y: number }[];
      trail: number[][];
      stopIndexes: number[];
    }
  >;
}
const labels: Record<ChunkName, string> = {
  "chunk-start": "Khúc mở đầu",
  "chunk-bamboo": "Rừng tre",
  "chunk-stream": "Bên suối",
  "chunk-teahouse": "Quán trà",
  "chunk-pagoda": "Đình tháp",
  "chunk-mist": "Khúc sương kết thúc",
};
const loopNames: ChunkName[] = [
  "chunk-bamboo",
  "chunk-stream",
  "chunk-teahouse",
  "chunk-pagoda",
];
export default function AdminJourneyMap() {
  const resource = useApiResource<{
    revision: number;
    config: JourneyConfig;
    catalog: Catalog;
  }>("/admin/journey-config");
  const [config, setConfig] = useState<JourneyConfig>(),
    [selected, setSelected] = useState<ChunkName>("chunk-start"),
    [reason, setReason] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState<unknown>(),
    [saved, setSaved] = useState(false);
  useEffect(() => {
    if (resource.data) setConfig(structuredClone(resource.data.config));
  }, [resource.data]);
  const catalog = resource.data?.catalog,
    entry = catalog?.chunks[selected],
    indexes = config?.stopIndexes[selected] ?? entry?.stopIndexes;
  function bounds(slot: number) {
    if (!entry || !indexes) return { min: 0, max: 0 };
    const valid = entry.trail.flatMap((point, index) =>
      point[1] >= 140 && point[1] <= catalog!.size.height - 140 ? [index] : [],
    );
    return {
      min: Math.max(valid[0], slot ? indexes[slot - 1] + 1 : 0),
      max: Math.min(
        valid.at(-1)!,
        slot < 2 ? indexes[slot + 1] - 1 : entry.trail.length - 1,
      ),
    };
  }
  function move(slot: number, index: number) {
    if (!config || !indexes) return;
    const range = bounds(slot),
      next = [...indexes];
    next[slot] = Math.max(range.min, Math.min(range.max, index));
    setConfig({
      ...config,
      stopIndexes: { ...config.stopIndexes, [selected]: next },
    });
    setSaved(false);
  }
  function drag(event: PointerEvent<HTMLButtonElement>, slot: number) {
    if (!event.currentTarget.hasPointerCapture(event.pointerId) || !entry)
      return;
    const rect = event.currentTarget.parentElement!.getBoundingClientRect();
    const point = [
      ((event.clientX - rect.left) / rect.width) * 1536,
      ((event.clientY - rect.top) / rect.height) * 1024,
    ];
    const range = bounds(slot);
    let closest = range.min,
      distance = Infinity;
    for (let index = range.min; index <= range.max; index++) {
      const current = entry.trail[index],
        next = (current[0] - point[0]) ** 2 + (current[1] - point[1]) ** 2;
      if (next < distance) {
        distance = next;
        closest = index;
      }
    }
    move(slot, closest);
  }
  async function save(event: FormEvent) {
    event.preventDefault();
    if (!config || busy) return;
    setBusy(true);
    setError(undefined);
    try {
      await api("/admin/journey-config", {
        method: "PUT",
        body: JSON.stringify({
          revision: resource.data!.revision,
          config,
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
  return (
    <>
      <AdminHeading
        title="Bản đồ hành trình"
        description="Chỉnh bãi dừng trên lối mòn và thứ tự khúc tranh của bản đồ cuộn dọc. Cấu hình được dùng trực tiếp trên trang học viên."
      />
      {!!error && <AdminError error={error} />}{" "}
      {saved && (
        <p className="admin-success" role="status">
          Đã lưu cấu hình bản đồ. Tải lại hành trình học để xem thay đổi.
        </p>
      )}
      {!config || !catalog || !entry || !indexes ? (
        resource.error ? (
          <AdminError error={resource.error} retry={resource.reload} />
        ) : (
          <p role="status">Đang tải cấu hình khúc tranh…</p>
        )
      ) : (
        <form className="admin-map-layout" onSubmit={save}>
          <section className="admin-card">
            <div className="admin-card-heading">
              <h2>{labels[selected]}</h2>
              <select
                className="admin-input"
                style={{ maxWidth: 190 }}
                aria-label="Khúc tranh đang chỉnh"
                value={selected}
                onChange={(event) =>
                  setSelected(event.target.value as ChunkName)
                }
              >
                {Object.keys(catalog.chunks).map((name) => (
                  <option key={name} value={name}>
                    {labels[name as ChunkName]}
                  </option>
                ))}
              </select>
            </div>
            <div
              className="admin-map-canvas admin-chunk-canvas"
              role="group"
              aria-label="Chỉnh bãi dừng trên khúc tranh"
            >
              <img
                className="admin-chunk-background"
                src={`/art/world/${selected}.webp`}
                alt={labels[selected]}
              />
              {indexes.map((index, slot) => {
                const point = entry.trail[index];
                return (
                  <button
                    key={slot}
                    type="button"
                    className="admin-map-pin"
                    style={{
                      left: `${(point[0] / 1536) * 100}%`,
                      top: `${(point[1] / 1024) * 100}%`,
                    }}
                    data-trail-index={index}
                    aria-label={`Di chuyển bãi dừng ${slot + 1}`}
                    onPointerDown={(event) =>
                      event.currentTarget.setPointerCapture(event.pointerId)
                    }
                    onPointerMove={(event) => drag(event, slot)}
                    onPointerUp={(event) => {
                      if (
                        event.currentTarget.hasPointerCapture(event.pointerId)
                      )
                        event.currentTarget.releasePointerCapture(
                          event.pointerId,
                        );
                    }}
                    onKeyDown={(event) => {
                      if (
                        [
                          "ArrowLeft",
                          "ArrowUp",
                          "ArrowRight",
                          "ArrowDown",
                        ].includes(event.key)
                      ) {
                        event.preventDefault();
                        move(
                          slot,
                          index +
                            (["ArrowLeft", "ArrowUp"].includes(event.key)
                              ? -1
                              : 1),
                        );
                      }
                    }}
                  >
                    {slot + 1}
                    <span>Bãi dừng {slot + 1}</span>
                  </button>
                );
              })}
            </div>
            <p className="admin-muted">
              Kéo bãi dừng dọc theo đường đã vẽ hoặc dùng phím mũi tên. Điểm bám
              lối mòn để Tiểu Hổ vẫn đi đúng đường; giữ thứ tự từ trên xuống
              dưới.
            </p>
            <div className="admin-form" style={{ marginTop: 20 }}>
              {indexes.map((index, slot) => (
                <label key={slot} className="admin-field">
                  <span>
                    Bãi dừng {slot + 1} · điểm {index}
                  </span>
                  <input
                    type="range"
                    min={bounds(slot).min}
                    max={bounds(slot).max}
                    value={index}
                    aria-label={`Vị trí trên lối mòn bãi ${slot + 1}`}
                    onChange={(event) => move(slot, Number(event.target.value))}
                  />
                </label>
              ))}
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  const next = { ...config.stopIndexes };
                  delete next[selected];
                  setConfig({ ...config, stopIndexes: next });
                  setSaved(false);
                }}
              >
                Khôi phục bãi dừng gốc của khúc này
              </Button>
            </div>
          </section>
          <aside className="admin-card admin-form">
            <h2>Thứ tự khúc lặp</h2>
            <p className="admin-muted">
              Khúc mở đầu và sương kết thúc giữ cố định. Các khúc giữa lặp theo
              danh sách này khi có thêm bài học.
            </p>
            {config.loopChunks.map((name, index) => (
              <div className="admin-map-route-row" key={`${name}-${index}`}>
                <span>
                  {index + 1}. {labels[name]}
                </span>
                <div>
                  <button
                    type="button"
                    disabled={!index}
                    aria-label={`Đưa khúc ${index + 1} lên`}
                    onClick={() => {
                      const list = [...config.loopChunks];
                      [list[index - 1], list[index]] = [
                        list[index],
                        list[index - 1],
                      ];
                      setConfig({ ...config, loopChunks: list });
                    }}
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    disabled={index === config.loopChunks.length - 1}
                    aria-label={`Đưa khúc ${index + 1} xuống`}
                    onClick={() => {
                      const list = [...config.loopChunks];
                      [list[index + 1], list[index]] = [
                        list[index],
                        list[index + 1],
                      ];
                      setConfig({ ...config, loopChunks: list });
                    }}
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    disabled={config.loopChunks.length === 1}
                    aria-label={`Bỏ khúc ${index + 1}`}
                    onClick={() =>
                      setConfig({
                        ...config,
                        loopChunks: config.loopChunks.filter(
                          (_, i) => i !== index,
                        ),
                      })
                    }
                  >
                    ×
                  </button>
                </div>
              </div>
            ))}
            <label className="admin-field">
              <span>Thêm khúc lặp</span>
              <select
                className="admin-input"
                value=""
                disabled={config.loopChunks.length >= 8}
                onChange={(event) => {
                  if (event.target.value)
                    setConfig({
                      ...config,
                      loopChunks: [
                        ...config.loopChunks,
                        event.target.value as ChunkName,
                      ],
                    });
                }}
              >
                <option value="">Chọn khúc…</option>
                {loopNames.map((name) => (
                  <option key={name} value={name}>
                    {labels[name]}
                  </option>
                ))}
              </select>
            </label>
            <label className="admin-field">
              <span>Lý do cập nhật *</span>
              <textarea
                className="admin-input"
                rows={3}
                required
                minLength={8}
                maxLength={500}
                value={reason}
                onChange={(event) => setReason(event.target.value)}
              />
            </label>
            <Button loading={busy} type="submit">
              Lưu cấu hình bản đồ
            </Button>
            <small className="admin-muted">
              Revision {resource.data?.revision} · Không đổi prerequisite hoặc
              cấp XP.
            </small>
          </aside>
        </form>
      )}
    </>
  );
}
