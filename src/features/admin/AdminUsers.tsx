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
  exportCsv,
} from "./AdminUI";
import { dateText, type PageResult } from "./admin-model";
import { AdminIcon } from "./AdminIcon";
import { useAdmin } from "./useAdmin";

interface UserRow {
  id: string;
  email: string;
  displayName: string;
  roles: string[];
  disabledAt: string | null;
  emailVerified: boolean;
  createdAt: string;
  mustChangePassword: boolean;
}
interface UserDetail extends UserRow {
  attempts: number;
  completed: number;
  xp: number;
  sessions: number;
  mfaEnabled: boolean;
}
type UserAction = "detail" | "edit" | "roles" | "revoke";

export default function AdminUsers() {
  const { can } = useAdmin();
  const [q, setQ] = useState(""),
    [search, setSearch] = useState(""),
    [status, setStatus] = useState(""),
    [page, setPage] = useState(1),
    [create, setCreate] = useState(false),
    [selected, setSelected] = useState<{ user: UserRow; action: UserAction }>();
  const params = new URLSearchParams({
    q: search,
    page: String(page),
    ...(status ? { status } : {}),
  });
  const resource = useApiResource<PageResult<UserRow>>(
    `/admin/users?${params}`,
  );
  const data = resource.data;
  return (
    <>
      <AdminHeading
        title="Người dùng"
        description="Tra cứu tài khoản, trạng thái, vai trò và phiên đăng nhập."
      >
        {can("User.Manage") && (
          <Button onClick={() => setCreate(true)}>
            <AdminIcon name="plus" size={17} />
            Thêm người dùng
          </Button>
        )}
      </AdminHeading>
      <div className="admin-flat">
        <form
          className="admin-toolbar"
          onSubmit={(event) => {
            event.preventDefault();
            setSearch(q);
            setPage(1);
          }}
        >
          <label className="admin-search-field">
            <AdminIcon name="search" />
            <input
              aria-label="Tìm người dùng"
              placeholder="Tìm theo email hoặc tên…"
              value={q}
              onChange={(event) => setQ(event.target.value)}
            />
          </label>
          <select
            className="admin-input"
            aria-label="Trạng thái tài khoản"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(1);
            }}
          >
            <option value="">Tất cả trạng thái</option>
            <option value="active">Đang hoạt động</option>
            <option value="suspended">Tạm khóa</option>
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
                "nguoi-dung.csv",
                ["Tên", "Email", "Vai trò", "Trạng thái"],
                data!.items.map((user) => [
                  user.displayName,
                  user.email,
                  user.roles.join("; "),
                  user.disabledAt ? "Tạm khóa" : "Hoạt động",
                ]),
              )
            }
          >
            <AdminIcon name="download" size={17} />
            Xuất trang CSV
          </Button>
        </form>
        {resource.error ? (
          <AdminError error={resource.error} retry={resource.reload} />
        ) : !data ? (
          <p className="admin-loading" role="status">
            Đang tải người dùng…
          </p>
        ) : (
          <>
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>NGƯỜI DÙNG</th>
                    <th>VAI TRÒ</th>
                    <th>TRẠNG THÁI</th>
                    <th>NGÀY TẠO</th>
                    <th>THAO TÁC</th>
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((user) => (
                    <tr key={user.id}>
                      <td>
                        <button
                          className="admin-user-cell"
                          onClick={() =>
                            setSelected({ user, action: "detail" })
                          }
                        >
                          <span className="admin-avatar">
                            {user.displayName.slice(0, 1)}
                          </span>
                          <span>
                            <strong>{user.displayName}</strong>
                            <small>{user.email}</small>
                          </span>
                        </button>
                      </td>
                      <td>
                        <div className="admin-role-tags">
                          {user.roles.map((role) => (
                            <span key={role}>{role}</span>
                          ))}
                        </div>
                      </td>
                      <td>
                        <span
                          className={`admin-status ${user.disabledAt ? "status-retired" : "status-published"}`}
                        >
                          {user.disabledAt ? "Tạm khóa" : "Hoạt động"}
                        </span>
                      </td>
                      <td className="admin-muted">
                        {dateText(user.createdAt)}
                      </td>
                      <td>
                        <div className="admin-row-actions">
                          {can("User.Manage") && (
                            <button
                              onClick={() =>
                                setSelected({ user, action: "edit" })
                              }
                              aria-label={`Sửa ${user.email}`}
                            >
                              <AdminIcon name="edit" size={17} />
                            </button>
                          )}
                          {can("User.AssignRole") && (
                            <button
                              onClick={() =>
                                setSelected({ user, action: "roles" })
                              }
                              aria-label={`Phân quyền ${user.email}`}
                            >
                              <AdminIcon name="shield" size={17} />
                            </button>
                          )}
                          {can("User.Manage") && (
                            <button
                              onClick={() =>
                                setSelected({ user, action: "revoke" })
                              }
                              aria-label={`Thu hồi phiên ${user.email}`}
                            >
                              <AdminIcon name="close" size={17} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {!data.items.length && (
              <EmptyState title="Không tìm thấy người dùng" />
            )}
            <Pagination page={page} total={data.total} onChange={setPage} />
          </>
        )}
      </div>
      {create && (
        <UserForm
          onClose={() => setCreate(false)}
          onSaved={() => {
            setCreate(false);
            resource.reload();
          }}
        />
      )}
      {selected && (
        <UserDialog
          {...selected}
          onClose={() => setSelected(undefined)}
          onSaved={() => {
            setSelected(undefined);
            resource.reload();
          }}
        />
      )}
    </>
  );
}

function UserForm({
  onClose,
  onSaved,
}: {
  onClose: () => void;
  onSaved: () => void;
}) {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState<unknown>();
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(undefined);
    try {
      await api("/admin/users", {
        method: "POST",
        body: JSON.stringify(
          Object.fromEntries(new FormData(event.currentTarget)),
        ),
      });
      onSaved();
    } catch (cause) {
      setError(cause);
      setBusy(false);
    }
  }
  return (
    <AdminModal title="Thêm người dùng" onClose={onClose}>
      <form className="admin-form" onSubmit={submit}>
        <FormInput
          label="Tên hiển thị"
          name="displayName"
          required
          minLength={2}
          maxLength={60}
        />
        <FormInput label="Email" name="email" type="email" required />
        <FormInput
          label="Mật khẩu tạm"
          name="temporaryPassword"
          type="password"
          required
          minLength={12}
          maxLength={128}
          hint="Ít nhất 12 ký tự. Người dùng phải đổi trước khi học; hết hạn sau 24 giờ."
        />
        <FormInput
          label="Lý do tạo tài khoản"
          name="reason"
          required
          minLength={8}
          maxLength={500}
        />
        {!!error && <AdminError error={error} />}
        <Button type="submit" loading={busy}>
          Tạo tài khoản
        </Button>
      </form>
    </AdminModal>
  );
}

function UserDialog({
  user,
  action,
  onClose,
  onSaved,
}: {
  user: UserRow;
  action: UserAction;
  onClose: () => void;
  onSaved: () => void;
}) {
  const detail = useApiResource<UserDetail>(`/admin/users/${user.id}`);
  const roles =
    useApiResource<{ key: string; permissions: string[] }[]>("/admin/roles");
  const [chosen, setChosen] = useState(user.roles),
    [busy, setBusy] = useState(false),
    [error, setError] = useState<unknown>();
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(undefined);
    const values = Object.fromEntries(new FormData(event.currentTarget));
    const path =
      action === "roles"
        ? `/admin/users/${user.id}/roles`
        : action === "revoke"
          ? `/admin/users/${user.id}/revoke-sessions`
          : `/admin/users/${user.id}`;
    try {
      await api(path, {
        method:
          action === "roles" ? "PUT" : action === "revoke" ? "POST" : "PATCH",
        body: JSON.stringify({
          ...values,
          ...(action === "roles" ? { roles: chosen } : {}),
        }),
      });
      onSaved();
    } catch (cause) {
      setError(cause);
      setBusy(false);
    }
  }
  return (
    <AdminModal
      title={
        action === "detail"
          ? "Chi tiết người dùng"
          : action === "roles"
            ? "Phân quyền tài khoản"
            : action === "revoke"
              ? "Thu hồi phiên đăng nhập"
              : "Cập nhật người dùng"
      }
      onClose={onClose}
    >
      {action === "detail" ? (
        <>
          {detail.error ? (
            <AdminError error={detail.error} />
          ) : !detail.data ? (
            <p role="status">Đang tải…</p>
          ) : (
            <div className="admin-detail-list">
              <h3>{detail.data.displayName}</h3>
              <p>{detail.data.email}</p>
              <div>
                <span>Bài đã làm</span>
                <strong>{detail.data.attempts}</strong>
              </div>
              <div>
                <span>Bài đã đạt</span>
                <strong>{detail.data.completed}</strong>
              </div>
              <div>
                <span>XP</span>
                <strong>{detail.data.xp}</strong>
              </div>
              <div>
                <span>Phiên hoạt động</span>
                <strong>{detail.data.sessions}</strong>
              </div>
              <div>
                <span>MFA</span>
                <strong>
                  {detail.data.mfaEnabled ? "Đã bật" : "Chưa bật"}
                </strong>
              </div>
            </div>
          )}
        </>
      ) : (
        <form className="admin-form" onSubmit={submit}>
          <p className="admin-muted">{user.email}</p>
          {action === "edit" && (
            <>
              <FormInput
                label="Tên hiển thị"
                name="displayName"
                defaultValue={user.displayName}
                required
                minLength={2}
                maxLength={60}
              />
              <label>
                Trạng thái
                <select
                  className="admin-input"
                  name="status"
                  defaultValue={user.disabledAt ? "suspended" : "active"}
                >
                  <option value="active">Đang hoạt động</option>
                  <option value="suspended">Tạm khóa</option>
                </select>
              </label>
            </>
          )}
          {action === "roles" && (
            <fieldset className="admin-check-list">
              <legend>Vai trò hệ thống</legend>
              {roles.data?.map((role) => (
                <label key={role.key}>
                  <input
                    type="checkbox"
                    checked={chosen.includes(role.key)}
                    onChange={(event) =>
                      setChosen(
                        event.target.checked
                          ? [...chosen, role.key]
                          : chosen.filter((item) => item !== role.key),
                      )
                    }
                  />
                  <span>
                    {role.key}
                    <small>{role.permissions.length} quyền</small>
                  </span>
                </label>
              ))}
              <p>
                Thay vai trò sẽ thu hồi các phiên của tài khoản này. Người quản
                trị cần MFA.
              </p>
            </fieldset>
          )}
          {action === "revoke" && (
            <p>
              Tất cả các phiên của người dùng này sẽ hết hiệu lực. Không đổi mật
              khẩu hoặc xóa tiến độ học.
            </p>
          )}
          <FormInput
            label="Lý do thao tác"
            name="reason"
            required
            minLength={8}
            maxLength={500}
            hint="Ghi rõ mục đích. Không nhập mật khẩu hoặc thông tin nhạy cảm."
          />
          {!!error && <AdminError error={error} />}
          <Button
            type="submit"
            loading={busy}
            disabled={action === "roles" && !chosen.length}
          >
            Xác nhận
          </Button>
        </form>
      )}
    </AdminModal>
  );
}
