import { useApiResource } from "@/features/learning/useApiResource";
import { AdminHeading, AdminError } from "./AdminUI";
export default function AdminRoles() {
  const resource =
    useApiResource<{ key: string; permissions: string[] }[]>("/admin/roles");
  return (
    <>
      <AdminHeading
        title="Vai trò & phân quyền"
        description="Mẫu quyền hệ thống theo nguyên tắc tối thiểu. Gán vai trò trong mục Người dùng."
      />
      {resource.error ? (
        <AdminError error={resource.error} />
      ) : !resource.data ? (
        <p role="status">Đang tải vai trò…</p>
      ) : (
        <div className="admin-roles-grid">
          {resource.data.map((role) => (
            <section className="admin-role-card" key={role.key}>
              <h2>{role.key}</h2>
              <p>{role.permissions.length} quyền đã cấu hình</p>
              <ul>
                {role.permissions.map((permission) => (
                  <li key={permission}>
                    <span className="admin-permission-check">✓</span>
                    {permission}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </>
  );
}
