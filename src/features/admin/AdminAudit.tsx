import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { useApiResource } from "@/features/learning/useApiResource";
import {
  AdminHeading,
  AdminError,
  EmptyState,
  Pagination,
  exportCsv,
} from "./AdminUI";
import { dateText, type PageResult } from "./admin-model";
interface Audit {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  reason: string;
  actor: string | null;
  createdAt: string;
  metadata: Record<string, unknown>;
}
export default function AdminAudit() {
  const [page, setPage] = useState(1),
    [q, setQ] = useState(""),
    [search, setSearch] = useState("");
  const resource = useApiResource<PageResult<Audit>>(
    `/admin/audit?page=${page}&q=${encodeURIComponent(search)}`,
  );
  return (
    <>
      <AdminHeading
        title="Nhật ký hoạt động"
        description="Lịch sử thao tác quản trị. Chỉ đọc, không chỉnh sửa hoặc xóa từ giao diện."
      />
      <div className="admin-flat">
        <form
          className="admin-toolbar"
          onSubmit={(event) => {
            event.preventDefault();
            setSearch(q);
            setPage(1);
          }}
        >
          <input
            className="admin-input"
            aria-label="Tìm audit"
            placeholder="Tìm thao tác, lý do hoặc ID…"
            value={q}
            onChange={(event) => setQ(event.target.value)}
          />
          <Button variant="secondary" type="submit">
            Tìm kiếm
          </Button>
          <Button
            variant="secondary"
            type="button"
            disabled={!resource.data?.items.length}
            onClick={() =>
              exportCsv(
                "nhat-ky.csv",
                [
                  "Thời gian",
                  "Người thực hiện",
                  "Thao tác",
                  "Loại",
                  "ID",
                  "Lý do",
                ],
                resource.data!.items.map((item) => [
                  dateText(item.createdAt),
                  item.actor ?? "Hệ thống",
                  item.action,
                  item.entityType,
                  item.entityId,
                  item.reason,
                ]),
              )
            }
          >
            Xuất trang CSV
          </Button>
        </form>
        {resource.error ? (
          <AdminError error={resource.error} />
        ) : !resource.data ? (
          <p className="admin-loading" role="status">
            Đang tải audit…
          </p>
        ) : (
          <>
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>THỜI GIAN</th>
                    <th>THAO TÁC</th>
                    <th>NGƯỜI THỰC HIỆN</th>
                    <th>NỘI DUNG</th>
                  </tr>
                </thead>
                <tbody>
                  {resource.data.items.map((item) => (
                    <tr key={item.id}>
                      <td className="admin-muted">
                        {dateText(item.createdAt)}
                      </td>
                      <td>
                        <code className="admin-audit-action">
                          {item.action}
                        </code>
                        <small className="admin-cell-subtitle">
                          {item.entityType} · {item.entityId}
                        </small>
                      </td>
                      <td>{item.actor ?? "Hệ thống"}</td>
                      <td>
                        <p>{item.reason}</p>
                        <details className="admin-audit-meta">
                          <summary>Chi tiết thay đổi</summary>
                          <pre>{JSON.stringify(item.metadata, null, 2)}</pre>
                        </details>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {!resource.data.items.length && <EmptyState />}
            <Pagination
              page={page}
              total={resource.data.total}
              onChange={setPage}
            />
          </>
        )}
      </div>
    </>
  );
}
