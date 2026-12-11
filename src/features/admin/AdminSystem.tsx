import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { FormInput } from "@/components/ui/FormInput";
import { api } from "@/features/learning/api";
import { useApiResource } from "@/features/learning/useApiResource";
import { AdminHeading, AdminError, AdminModal } from "./AdminUI";
interface System {
  settings: {
    key: string;
    value: boolean;
    revision: number;
    updatedAt: string;
  }[];
  environment: string;
  emailConfigured: boolean;
  mfaConfigured: boolean;
  apiVersion: string;
  database: string;
  features: {
    lessonTypes: string[];
    examEngine: boolean;
    externalVirusScanner: boolean;
  };
}
const names: Record<string, string> = {
  registrationEnabled: "Đăng ký tài khoản",
  trialEnabled: "Học thử cho khách",
};
export default function AdminSystem() {
  const resource = useApiResource<System>("/admin/system");
  const [selected, setSelected] = useState<System["settings"][0]>();
  return (
    <>
      <AdminHeading
        title="Cấu hình hệ thống"
        description="Cờ vận hành có tác dụng thật. Secret và thông tin kết nối chỉ được đặt trong môi trường máy chủ."
      />
      {resource.error ? (
        <AdminError error={resource.error} />
      ) : !resource.data ? (
        <p role="status">Đang tải cấu hình…</p>
      ) : (
        <div className="admin-system-grid">
          <section className="admin-card">
            <h2>Chức năng đang mở</h2>
            {resource.data.settings.map((setting) => (
              <div className="admin-setting-row" key={setting.key}>
                <div>
                  <strong>{names[setting.key] ?? setting.key}</strong>
                  <small>Revision {setting.revision}</small>
                </div>
                <Button
                  size="sm"
                  variant={setting.value ? "primary" : "secondary"}
                  onClick={() => setSelected(setting)}
                >
                  {setting.value ? "Đang bật" : "Đang tắt"}
                </Button>
              </div>
            ))}
          </section>
          <section className="admin-card">
            <h2>Thông tin vận hành</h2>
            <dl className="admin-detail-list">
              {[
                ["Môi trường", resource.data.environment],
                ["Database", resource.data.database],
                ["API", resource.data.apiVersion],
                [
                  "Email",
                  resource.data.emailConfigured
                    ? "Đã cấu hình"
                    : "Chưa cấu hình",
                ],
                [
                  "MFA",
                  resource.data.mfaConfigured ? "Đã cấu hình" : "Chưa cấu hình",
                ],
                [
                  "Dạng bài đang hỗ trợ",
                  resource.data.features.lessonTypes.join(", "),
                ],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            <p className="admin-muted">
              Các engine exam/PvP/thanh toán chưa được kích hoạt. Thư viện media
              chỉ nhận ảnh và tái mã hóa; không tuyên bố đã quét antivirus bên
              ngoài.
            </p>
          </section>
        </div>
      )}
      {selected && (
        <SettingDialog
          setting={selected}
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
function SettingDialog({
  setting,
  onClose,
  onSaved,
}: {
  setting: System["settings"][0];
  onClose: () => void;
  onSaved: () => void;
}) {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState<unknown>();
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    try {
      await api(`/admin/system/${setting.key}`, {
        method: "PUT",
        body: JSON.stringify({
          value: !setting.value,
          revision: setting.revision,
          reason: new FormData(event.currentTarget).get("reason"),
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
      title={`${setting.value ? "Tắt" : "Bật"} ${names[setting.key]}`}
      onClose={onClose}
    >
      <form className="admin-form" onSubmit={submit}>
        <p>
          Thay đổi này ảnh hưởng ngay tới request mới. Không xóa tài khoản hay
          tiến độ đã lưu.
        </p>
        <FormInput
          label="Lý do đổi cấu hình"
          name="reason"
          minLength={8}
          maxLength={500}
          required
        />
        {!!error && <AdminError error={error} />}
        <Button loading={busy} type="submit">
          Xác nhận thay đổi
        </Button>
      </form>
    </AdminModal>
  );
}
