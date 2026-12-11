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
} from "./AdminUI";
import { dateText, type PageResult } from "./admin-model";
import { useAdmin } from "./useAdmin";
interface Media {
  id: string;
  filename: string;
  width: number;
  height: number;
  source: string;
  license: string;
  size: number;
  createdAt: string;
}
export default function AdminMedia() {
  const { can } = useAdmin();
  const [page, setPage] = useState(1),
    [upload, setUpload] = useState(false),
    [selected, setSelected] = useState<Media>(),
    [copied, setCopied] = useState("");
  const resource = useApiResource<PageResult<Media>>(
    `/admin/media?page=${page}`,
  );
  return (
    <>
      <AdminHeading
        title="Thư viện media"
        description="Ảnh có nguồn và giấy phép. PNG/JPEG/WebP được kiểm tra, tái mã hóa và lưu riêng."
      >
        {can("Media.Manage") && (
          <Button onClick={() => setUpload(true)}>Tải ảnh lên</Button>
        )}
      </AdminHeading>
      {copied && (
        <p className="admin-success" role="status">
          Đã sao chép ID ảnh.
        </p>
      )}
      {resource.error ? (
        <AdminError error={resource.error} retry={resource.reload} />
      ) : !resource.data ? (
        <p role="status">Đang tải media…</p>
      ) : (
        <>
          <div className="admin-media-grid">
            {resource.data.items.map((media) => (
              <article className="admin-card admin-media-item" key={media.id}>
                <img
                  loading="lazy"
                  src={`/api/v1/admin/media/${media.id}/file`}
                  alt={media.filename}
                />
                <div>
                  <h2>{media.filename}</h2>
                  <p>
                    {media.width} × {media.height} ·{" "}
                    {(media.size / 1024).toFixed(0)} KB
                  </p>
                  <p title={media.source}>Nguồn: {media.source}</p>
                  <p>Giấy phép: {media.license}</p>
                  <small>{dateText(media.createdAt)}</small>
                  <div className="admin-row-actions">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(media.id);
                          setCopied(media.id);
                        } catch {
                          setSelected(media);
                        }
                      }}
                    >
                      Sao chép ID
                    </Button>
                    {can("Media.Manage") && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setSelected(media)}
                      >
                        Chi tiết / xóa
                      </Button>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
          {!resource.data.items.length && (
            <div className="admin-card">
              <EmptyState
                title="Chưa có ảnh tải lên"
                description="Tải ảnh riêng của bạn kèm nguồn và giấy phép. Ảnh có sẵn trong ứng dụng vẫn được quản lý trong mã nguồn."
              />
            </div>
          )}
          <Pagination
            page={page}
            total={resource.data.total}
            onChange={setPage}
          />
        </>
      )}
      {upload && (
        <Upload
          onClose={() => setUpload(false)}
          onSaved={() => {
            setUpload(false);
            resource.reload();
          }}
        />
      )}
      {selected && (
        <MediaDetails
          media={selected}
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
function Upload({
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
      await api("/admin/media", {
        method: "POST",
        body: new FormData(event.currentTarget),
      });
      onSaved();
    } catch (cause) {
      setError(cause);
      setBusy(false);
    }
  }
  return (
    <AdminModal title="Tải ảnh lên" onClose={onClose}>
      <form className="admin-form" onSubmit={submit}>
        <label className="admin-upload-zone">
          Chọn ảnh PNG, JPEG hoặc WebP
          <input
            type="file"
            name="file"
            accept="image/png,image/jpeg,image/webp"
            required
          />
          <small>
            Tối đa 2 MB; không nhận SVG hoặc tệp thực thi. Ảnh được tái mã hóa
            WebP, không giữ metadata gốc.
          </small>
        </label>
        <FormInput
          label="Nguồn ảnh"
          name="source"
          required
          minLength={3}
          maxLength={500}
        />
        <FormInput
          label="Giấy phép / quyền sử dụng"
          name="license"
          required
          minLength={3}
          maxLength={500}
        />
        {!!error && <AdminError error={error} />}
        <Button type="submit" loading={busy}>
          Tải lên và kiểm tra
        </Button>
      </form>
    </AdminModal>
  );
}
function MediaDetails({
  media,
  onClose,
  onSaved,
}: {
  media: Media;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { can } = useAdmin();
  const [busy, setBusy] = useState(false),
    [error, setError] = useState<unknown>();
  async function remove(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    try {
      await api(`/admin/media/${media.id}`, {
        method: "DELETE",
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
    <AdminModal title={media.filename} onClose={onClose}>
      <div className="admin-form">
        <img
          className="admin-media-preview"
          src={`/api/v1/admin/media/${media.id}/file`}
          alt={media.filename}
        />
        <FormInput
          label="ID ảnh (dùng để đính kèm học liệu)"
          readOnly
          value={media.id}
        />
        <p>Ảnh đã được học liệu tham chiếu sẽ không thể xóa.</p>
        {can("Media.Manage") && (
          <form className="admin-form" onSubmit={remove}>
            <FormInput
              label="Lý do xóa"
              name="reason"
              required
              minLength={8}
              maxLength={500}
            />
            {!!error && <AdminError error={error} />}
            <Button variant="secondary" type="submit" loading={busy}>
              Xóa ảnh không sử dụng
            </Button>
          </form>
        )}
      </div>
    </AdminModal>
  );
}
