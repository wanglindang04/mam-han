import { useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { api } from "@/features/learning/api";
import { useApiResource } from "@/features/learning/useApiResource";
import {
  AdminHeading,
  AdminError,
  AdminModal,
  EmptyState,
  Pagination,
  StatusBadge,
  exportCsv,
} from "./AdminUI";
import {
  kindLabels,
  stateLabels,
  dateText,
  type ContentItem,
  type ContentKind,
  type PageResult,
} from "./admin-model";
import { defaultBody } from "./ContentFields";
import { useAdmin } from "./useAdmin";
import { AdminIcon } from "./AdminIcon";
import { parseContentCsv } from './import-content';

export default function AdminContentList() {
  const { can } = useAdmin();
  const [params, setParams] = useSearchParams();
  const kind = (params.get("kind") ?? "lesson") as ContentKind;
  const [search, setSearch] = useState(params.get("q") ?? ""),
    [importing, setImporting] = useState(false);
  const page = Number(params.get("page") ?? 1);
  const query = new URLSearchParams(params);
  if (!query.has("kind")) query.set("kind", kind);
  const resource = useApiResource<PageResult<ContentItem>>(
    `/admin/content?${query}`,
  );
  const data = resource.data;
  function filter(values: Record<string, string>) {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(values)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    if (!("page" in values)) next.delete("page");
    setParams(next);
  }
  return (
    <>
      <AdminHeading
        title={kindLabels[kind] ?? "Học liệu"}
        description="Soạn thảo, kiểm duyệt và quản lý phiên bản học liệu."
      >
        {can("Content.CreateDraft") && (
          <>
            <Button variant="secondary" onClick={() => setImporting(true)}>
              <AdminIcon name="download" size={17} />
              Nhập dữ liệu
            </Button>
            <Link
              className="button button-primary"
              to={`/admin/content/new?kind=${kind}`}
            >
              <AdminIcon name="plus" size={17} />
              Tạo bản nháp
            </Link>
          </>
        )}
      </AdminHeading>
      <div className="admin-content-tabs">
        {[
          "",
          "draft",
          "in_review",
          "approved",
          "published",
          "scheduled",
          "retired",
        ].map((status) => (
          <button
            key={status}
            className={(params.get("status") ?? "") === status ? "active" : ""}
            onClick={() => filter({ status })}
          >
            {status ? stateLabels[status] : "Tất cả"}
          </button>
        ))}
      </div>
      <div className="admin-flat">
        <form
          className="admin-toolbar"
          onSubmit={(event) => {
            event.preventDefault();
            filter({ q: search });
          }}
        >
          <label className="admin-search-field">
            <AdminIcon name="search" />
            <input
              aria-label="Tìm học liệu"
              placeholder="Tìm tiêu đề hoặc mã nội dung…"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
          <select
            className="admin-input"
            aria-label="Loại học liệu"
            value={kind}
            onChange={(event) => filter({ kind: event.target.value })}
          >
            {Object.entries(kindLabels).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
          <Button type="submit" variant="secondary">
            Lọc
          </Button>
          <Button
            type="button"
            variant="secondary"
            disabled={!data?.items.length}
            onClick={() =>
              exportCsv(
                "hoc-lieu.csv",
                ["Tiêu đề", "Mã", "Loại", "Trạng thái", "Revision"],
                data!.items.map((item) => [
                  item.title,
                  item.slug,
                  item.kind,
                  item.status,
                  item.revision,
                ]),
              )
            }
          >
            Xuất trang CSV
          </Button>
        </form>
        {resource.error ? (
          <AdminError error={resource.error} retry={resource.reload} />
        ) : !data ? (
          <p className="admin-loading" role="status">
            Đang tải học liệu…
          </p>
        ) : (
          <>
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>TIÊU ĐỀ</th>
                    <th>TRẠNG THÁI</th>
                    <th>NGƯỜI SOẠN</th>
                    <th>CẬP NHẬT</th>
                    <th>PHIÊN BẢN</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <Link
                          className="admin-record-title"
                          to={`/admin/content/${item.id}`}
                        >
                          {item.title}
                        </Link>
                        <small className="admin-cell-subtitle">
                          {item.slug}
                        </small>
                      </td>
                      <td>
                        <StatusBadge status={item.status} />
                      </td>
                      <td>{item.author ?? "Dữ liệu gốc"}</td>
                      <td className="admin-muted">
                        {dateText(item.updatedAt)}
                      </td>
                      <td>
                        {item.publishedVersion
                          ? `v${item.publishedVersion}`
                          : "—"}
                        <small className="admin-cell-subtitle">
                          Rev. {item.revision}
                        </small>
                      </td>
                      <td>
                        <Link
                          className="admin-icon-button"
                          to={`/admin/content/${item.id}`}
                          aria-label={`Mở ${item.title}`}
                        >
                          <AdminIcon name="edit" size={18} />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {!data.items.length && <EmptyState />}
            <Pagination
              total={data.total}
              page={page}
              onChange={(page) => filter({ page: String(page) })}
            />
          </>
        )}
      </div>
      {importing && (
        <ContentImport
          kind={kind}
          onClose={() => setImporting(false)}
          onSaved={() => {
            setImporting(false);
            resource.reload();
          }}
        />
      )}
    </>
  );
}

function ContentImport({
  kind,
  onClose,
  onSaved,
}: {
  kind: ContentKind;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [text, setText] = useState(""),
    [error, setError] = useState<unknown>(),
    [report, setReport] = useState<{
      valid: boolean;
      rows: {
        row: number;
        title: string;
        error: string | null;
        valid: boolean;
      }[];
    }>(),
    [busy, setBusy] = useState(false);
  const [key] = useState(() => crypto.randomUUID());
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(undefined);
    try {
      const rows = JSON.parse(text);
      const result = await api<typeof report>("/admin/content/import", {
        method: "POST",
        body: JSON.stringify({ dryRun: true, idempotencyKey: key, rows }),
      });
      setReport(result);
    } catch (cause) {
      setError(cause);
    } finally {
      setBusy(false);
    }
  }
  async function commit() {
    setBusy(true);
    setError(undefined);
    try {
      await api("/admin/content/import", {
        method: "POST",
        body: JSON.stringify({
          dryRun: false,
          idempotencyKey: key,
          rows: JSON.parse(text),
        }),
      });
      onSaved();
    } catch (cause) {
      setError(cause);
      setBusy(false);
    }
  }
  function template() {
    setText(
      JSON.stringify(
        [
          {
            kind,
            slug: "noi-dung-moi",
            title: "Nội dung mới",
            summary: "",
            body: defaultBody(kind),
          },
        ],
        null,
        2,
      ),
    );
    setReport(undefined);
  }
  return (
    <AdminModal title="Nhập bản nháp từ JSON / CSV" onClose={onClose}>
      <p className="admin-muted">
        Tối đa 10 dòng mỗi lần. Luôn kiểm tra trước; không ghi đè nội dung đang
        phát hành.
      </p>
      <form className="admin-form" onSubmit={submit}>
        <input
          type="file"
          accept="application/json,.json,text/csv,.csv"
          aria-label="Chọn tệp JSON"
          onChange={async (event) => {
            const file = event.target.files?.[0];
            if (file) {
              if (file.size > 20000) {
                setError(new Error("Tệp quá lớn."));
                return;
              }
              const source=await file.text();
              try{setText(file.name.toLowerCase().endsWith('.csv')?JSON.stringify(parseContentCsv(source),null,2):source);}catch(cause){setError(cause);return;}
              setReport(undefined);
            }
          }}
        />
        <button type="button" className="admin-text-link" onClick={template}>
          Điền cấu trúc mẫu
        </button>
        <textarea
          className="admin-input admin-code"
          rows={12}
          aria-label="Nội dung JSON nhập"
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            setReport(undefined);
          }}
          required
        />
        {!!error && <AdminError error={error} />}
        <Button type="submit" variant="secondary" loading={busy}>
          Kiểm tra dữ liệu
        </Button>
        {report && (
          <div className="admin-import-report" role="status">
            {report.rows.map((row) => (
              <p key={row.row}>
                <strong>
                  Dòng {row.row} · {row.title || "Chưa có tiêu đề"}
                </strong>
                <span>{row.valid ? "Hợp lệ" : row.error}</span>
              </p>
            ))}
          </div>
        )}
        {report?.valid && (
          <Button type="button" loading={busy} onClick={commit}>
            Tạo {report.rows.length} bản nháp
          </Button>
        )}
      </form>
    </AdminModal>
  );
}
