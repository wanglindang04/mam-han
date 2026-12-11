import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { FormInput } from "@/components/ui/FormInput";
import { api } from "@/features/learning/api";
import { useApiResource } from "@/features/learning/useApiResource";
import {
  AdminHeading,
  AdminError,
  AdminModal,
  EmptyState,
  Pagination,
  StatusBadge,
} from "./AdminUI";
import { dateText, type PageResult } from "./admin-model";
import { useAdmin } from "./useAdmin";
interface Case {
  id: string;
  kind: string;
  title: string;
  description: string;
  status: string;
  resolution: string;
  revision: number;
  assignedTo: string | null;
  assignee: string | null;
  userId: string | null;
  learner: string | null;
  updatedAt: string;
}
export default function AdminCases() {
  const [page, setPage] = useState(1),
    [status, setStatus] = useState(""),
    [current, setCurrent] = useState<Case | "new">();
  const resource = useApiResource<PageResult<Case>>(
    `/admin/cases?page=${page}${status ? `&status=${status}` : ""}`,
  );
  return (
    <>
      <AdminHeading
        title="Hỗ trợ & báo cáo"
        description="Theo dõi yêu cầu hỗ trợ, lỗi học liệu và vụ việc kiểm duyệt."
      >
        <Button onClick={() => setCurrent("new")}>Tạo yêu cầu</Button>
      </AdminHeading>
      <div className="admin-flat">
        <div className="admin-toolbar">
          <select
            className="admin-input"
            aria-label="Lọc yêu cầu"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(1);
            }}
          >
            <option value="">Tất cả trạng thái</option>
            <option value="open">Mới</option>
            <option value="in_progress">Đang xử lý</option>
            <option value="resolved">Đã giải quyết</option>
            <option value="rejected">Đã từ chối</option>
          </select>
        </div>
        {resource.error ? (
          <AdminError error={resource.error} />
        ) : !resource.data ? (
          <p className="admin-loading" role="status">
            Đang tải yêu cầu…
          </p>
        ) : (
          <>
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>YÊU CẦU</th>
                    <th>LOẠI</th>
                    <th>TRẠNG THÁI</th>
                    <th>PHỤ TRÁCH</th>
                    <th>CẬP NHẬT</th>
                  </tr>
                </thead>
                <tbody>
                  {resource.data.items.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <button
                          className="admin-record-title"
                          onClick={() => setCurrent(item)}
                        >
                          {item.title}
                        </button>
                        <small className="admin-cell-subtitle">
                          {item.learner ?? "Chưa liên kết người học"}
                        </small>
                      </td>
                      <td>
                        {item.kind === "support"
                          ? "Hỗ trợ"
                          : item.kind === "content_issue"
                            ? "Lỗi học liệu"
                            : "Kiểm duyệt"}
                      </td>
                      <td>
                        <StatusBadge status={item.status} />
                      </td>
                      <td>{item.assignee ?? "Chưa phân công"}</td>
                      <td>{dateText(item.updatedAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {!resource.data.items.length && (
              <EmptyState title="Không có yêu cầu trong bộ lọc" />
            )}
            <Pagination
              page={page}
              total={resource.data.total}
              onChange={setPage}
            />
          </>
        )}
      </div>
      {current && (
        <CaseDialog
          item={current}
          onClose={() => setCurrent(undefined)}
          onSaved={() => {
            setCurrent(undefined);
            resource.reload();
          }}
        />
      )}
    </>
  );
}
function CaseDialog({
  item,
  onClose,
  onSaved,
}: {
  item: Case | "new";
  onClose: () => void;
  onSaved: () => void;
}) {
  const { admin } = useAdmin();
  const [busy, setBusy] = useState(false),
    [error, setError] = useState<unknown>();
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(undefined);
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    try {
      await api(item === "new" ? "/admin/cases" : `/admin/cases/${item.id}`, {
        method: item === "new" ? "POST" : "PATCH",
        body: JSON.stringify(
          item === "new"
            ? { ...fields, userId: fields.userId || null }
            : {
                status:fields.status,resolution:fields.resolution,reason:fields.reason,
                revision: item.revision,
                assignedTo:
                  fields.assignToMe === "on" ? admin.id : null,
              },
        ),
      });
      onSaved();
    } catch (cause) {
      setError(cause);
      setBusy(false);
    }
  }
  return (
    <AdminModal
      title={item === "new" ? "Tạo yêu cầu" : "Xử lý yêu cầu"}
      onClose={onClose}
    >
      <form className="admin-form" onSubmit={submit}>
        {item === "new" ? (
          <>
            <FormInput
              label="Tiêu đề"
              name="title"
              required
              minLength={3}
              maxLength={150}
            />
            <label className="admin-field">
              <span>Loại</span>
              <select className="admin-input" name="kind">
                <option value="support">Hỗ trợ người dùng</option>
                <option value="content_issue">Lỗi học liệu</option>
                <option value="moderation">Kiểm duyệt</option>
              </select>
            </label>
            <label className="admin-field">
              <span>Mô tả *</span>
              <textarea
                className="admin-input"
                name="description"
                rows={4}
                required
                minLength={8}
                maxLength={4000}
              />
            </label>
            <FormInput
              label="ID người dùng liên quan (không bắt buộc)"
              name="userId"
            />
          </>
        ) : (
          <>
            <h3>{item.title}</h3>
            <p className="admin-case-description">{item.description}</p>
            <label className="admin-field">
              <span>Trạng thái</span>
              <select
                className="admin-input"
                name="status"
                defaultValue={item.status}
              >
                {["open", "in_progress", "resolved", "rejected"].map(
                  (status) => (
                    <option key={status} value={status}>
                      {status === "open"
                        ? "Mới"
                        : status === "in_progress"
                          ? "Đang xử lý"
                          : status === "resolved"
                            ? "Đã giải quyết"
                            : "Đã từ chối"}
                    </option>
                  ),
                )}
              </select>
            </label>
            <label className="admin-checkbox">
              <input
                type="checkbox"
                name="assignToMe"
                defaultChecked={item.assignedTo === admin.id}
              />
              Giao cho tôi
            </label>
            <label className="admin-field">
              <span>Kết quả xử lý</span>
              <textarea
                className="admin-input"
                name="resolution"
                rows={4}
                defaultValue={item.resolution}
                maxLength={4000}
              />
            </label>
            <FormInput
              label="Lý do cập nhật"
              name="reason"
              required
              minLength={8}
              maxLength={500}
            />
          </>
        )}
        {!!error && <AdminError error={error} />}
        <Button type="submit" loading={busy}>
          Lưu yêu cầu
        </Button>
      </form>
    </AdminModal>
  );
}
