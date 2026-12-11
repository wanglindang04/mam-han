import { useEffect, useState, type FormEvent } from "react";
import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { api } from "@/features/learning/api";
import { useApiResource } from "@/features/learning/useApiResource";
import { AdminHeading, AdminError, AdminModal, StatusBadge } from "./AdminUI";
import { ContentFields, defaultBody, TextField } from "./ContentFields";
import {
  kindLabels,
  dateText,
  type ContentItem,
  type ContentKind,
} from "./admin-model";
import { useAdmin } from "./useAdmin";
import { ContentComparison } from "./ContentComparison";

export default function AdminContentEditor() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const creating = id === "new";
  const resource = useApiResource<ContentItem>(`/admin/content/${id}`, {
    enabled: !creating,
  });
  const kind = (
    creating ? (params.get("kind") ?? "lesson") : resource.data?.kind
  ) as ContentKind;
  const { admin, can } = useAdmin();
  const navigate = useNavigate();
  const [draft, setDraft] = useState<{
      title: string;
      slug: string;
      summary: string;
      body: Record<string, unknown>;
    }>(),
    [reason, setReason] = useState(""),
    [action, setAction] = useState<string>(),
    [error, setError] = useState<unknown>(),
    [busy, setBusy] = useState(false),
    [saved, setSaved] = useState(false);
  const targets = useApiResource<
      { id: string; glyph: string; pinyin: string }[]
    >("/admin/targets?pageSize=100"),
    lessons = useApiResource<{ id: string; title: string; position: number }[]>(
      "/admin/lesson-options",
    );
  useEffect(() => {
    if (creating) {
      setDraft({
        title: "",
        slug: "",
        summary: "",
        body: defaultBody(kind in kindLabels ? kind : "lesson"),
      });
    } else if (resource.data) {
      setDraft({
        title: resource.data.title,
        slug: resource.data.slug,
        summary: resource.data.summary,
        body: resource.data.body,
      });
    }
  }, [creating, kind, resource.data]);
  const editable = creating
    ? can("Content.CreateDraft")
    : can("Content.Edit") &&
      ["draft", "changes_requested"].includes(resource.data?.status ?? "") &&
      (resource.data?.authorId === admin.id || can("System.Configure"));
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft || busy) return;
    setBusy(true);
    setError(undefined);
    setSaved(false);
    try {
      const payload = {
        kind,
        slug: draft.slug,
        title: draft.title,
        summary: draft.summary,
        body: draft.body,
      };
      const record = await api<{ id: string }>(
        creating ? "/admin/content" : `/admin/content/${id}`,
        {
          method: creating ? "POST" : "PATCH",
          body: JSON.stringify(
            creating
              ? payload
              : { revision: resource.data!.revision, reason, content: payload },
          ),
        },
      );
      if (creating) navigate(`/admin/content/${record.id}`, { replace: true });
      else {
        setSaved(true);
        resource.reload();
      }
    } catch (cause) {
      setError(cause);
    } finally {
      setBusy(false);
    }
  }
  if (!creating && !resource.data)
    return resource.error ? (
      <AdminError error={resource.error} retry={resource.reload} />
    ) : (
      <p role="status">Đang tải nội dung…</p>
    );
  const item = resource.data;
  const buttons = item
    ? [
        ...(can("Content.Edit") &&
        ["draft", "changes_requested"].includes(item.status)
          ? [["submit", "Gửi duyệt"]]
          : []),
        ...(can("Content.Review") &&
        item.status === "in_review" &&
        item.authorId !== admin.id
          ? [
              ["approve", "Phê duyệt"],
              ["request_changes", "Yêu cầu chỉnh sửa"],
            ]
          : []),
        ...(can("Content.Publish") &&
        ["approved", "scheduled"].includes(item.status)
          ? [
              ["publish", "Xuất bản ngay"],
              ["schedule", "Lên lịch"],
            ]
          : []),
        ...(can("Content.Publish") && item.status === "scheduled"
          ? [["cancel_schedule", "Hủy lịch"]]
          : []),
        ...(can("Content.Edit") &&
        ["published", "retired"].includes(item.status)
          ? [["fork", "Tạo bản nháp tiếp theo"]]
          : []),
        ...(can("Content.Publish") &&
        item.publishedVersion &&
        item.status !== "retired"
          ? [["retire", "Ngừng phát hành"]]
          : []),
        ...(can("Content.DeleteDraft") &&
        !item.publishedVersion &&
        ["draft", "changes_requested"].includes(item.status)
          ? [["delete", "Xóa bản nháp"]]
          : []),
      ]
    : [];
  return (
    <>
      <AdminHeading
        title={
          creating ? "Tạo bản nháp" : (draft?.title ?? "Chi tiết học liệu")
        }
        description={kindLabels[kind]}
      >
        <Link
          className="button button-secondary"
          to={`/admin/content?kind=${kind}`}
        >
          Về danh sách
        </Link>
      </AdminHeading>
      <div className="admin-editor-layout">
        <form
          className="admin-card admin-form admin-editor-form"
          onSubmit={submit}
        >
          {draft && (
            <>
              <fieldset
                disabled={!editable || busy}
                className="admin-editor-fields"
              >
                <div className="admin-form-grid">
                  <TextField
                    label="Tiêu đề"
                    value={draft.title}
                    onChange={(value) => setDraft({ ...draft, title: value })}
                  />
                  <TextField
                    label="Mã nội dung"
                    value={draft.slug}
                    onChange={(value) =>
                      creating && setDraft({ ...draft, slug: value })
                    }
                    hint="Chữ thường a–z, số và dấu gạch ngang. Không đổi sau khi tạo."
                  />
                </div>
                <TextField
                  label="Mô tả ngắn"
                  required={false}
                  area
                  value={draft.summary}
                  onChange={(value) => setDraft({ ...draft, summary: value })}
                />
                <ContentFields
                  kind={kind}
                  body={draft.body}
                  onChange={(body) => setDraft({ ...draft, body })}
                  targets={targets.data ?? []}
                  lessons={lessons.data ?? []}
                />
                {!creating && (
                  <TextField
                    label="Lý do chỉnh sửa"
                    value={reason}
                    onChange={setReason}
                  />
                )}
              </fieldset>
              {!!error && <AdminError error={error} />}{" "}
              {saved && (
                <p role="status" className="admin-success">
                  Đã lưu bản nháp.
                </p>
              )}
              {editable && (
                <div className="admin-editor-save">
                  <Button type="submit" loading={busy}>
                    Lưu bản nháp
                  </Button>
                  <p>Chưa xuất bản cho học viên.</p>
                </div>
              )}
            </>
          )}
        </form>
        <aside className="admin-editor-aside">
          {item && <ContentComparison item={item} />}
          {!!item?.reviewNotes?.length && (
            <section className="admin-card">
              <h2>Nhận xét duyệt</h2>
              {item.reviewNotes.map((note, index) => (
                <div className="admin-review-note" key={index}>
                  <strong>{note.reviewer ?? "Hệ thống"}</strong>
                  <p>{note.reason}</p>
                  <small>{dateText(note.createdAt)}</small>
                </div>
              ))}
            </section>
          )}
          <section className="admin-card">
            <h2>Quy trình biên tập</h2>
            {item ? (
              <>
                <StatusBadge status={item.status} />
                <dl className="admin-detail-list">
                  <div>
                    <dt>Revision</dt>
                    <dd>{item.revision}</dd>
                  </div>
                  <div>
                    <dt>Bản phát hành</dt>
                    <dd>
                      {item.publishedVersion
                        ? `v${item.publishedVersion}`
                        : "Chưa có"}
                    </dd>
                  </div>
                  <div>
                    <dt>Người soạn</dt>
                    <dd>{item.author ?? "Dữ liệu gốc"}</dd>
                  </div>
                  <div>
                    <dt>Người duyệt</dt>
                    <dd>{item.reviewer ?? "Chưa duyệt"}</dd>
                  </div>
                </dl>
                <div className="admin-workflow-actions">
                  {buttons.map(([key, label]) => (
                    <Button
                      variant={key === "publish" ? "primary" : "secondary"}
                      key={key}
                      onClick={() => setAction(key)}
                    >
                      {label}
                    </Button>
                  ))}
                </div>
                {item.status === "in_review" && item.authorId === admin.id && (
                  <p className="admin-muted">
                    Người khác cần duyệt bản nháp do bạn soạn.
                  </p>
                )}
              </>
            ) : (
              <p className="admin-muted">
                Lưu bản nháp để bắt đầu quy trình duyệt. Nội dung đã phát hành
                được giữ bất biến.
              </p>
            )}
          </section>
          {item?.versions?.length ? (
            <section className="admin-card">
              <h2>Lịch sử phiên bản</h2>
              {item.versions.map((version) => (
                <details className="admin-version" key={version.version}>
                  <summary>
                    Phiên bản {version.version}
                    <small>{dateText(version.publishedAt)}</small>
                  </summary>
                  <p>{version.title}</p>
                  <pre>{JSON.stringify(version.body, null, 2)}</pre>
                </details>
              ))}
            </section>
          ) : null}
        </aside>
      </div>
      {item && action && (
        <ContentAction
          item={item}
          action={action}
          onClose={() => setAction(undefined)}
          onSaved={(deleted) => {
            setAction(undefined);
            if (deleted) navigate(`/admin/content?kind=${kind}`);
            else resource.reload();
          }}
        />
      )}
    </>
  );
}

function ContentAction({
  item,
  action,
  onClose,
  onSaved,
}: {
  item: ContentItem;
  action: string;
  onClose: () => void;
  onSaved: (deleted: boolean) => void;
}) {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState<unknown>();
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(undefined);
    const fields = new FormData(event.currentTarget);
    try {
      await api(`/admin/content/${item.id}/actions`, {
        method: "POST",
        body: JSON.stringify({
          action,
          revision: item.revision,
          reason: fields.get("reason"),
          ...(action === "schedule"
            ? {
                scheduledAt: new Date(
                  String(fields.get("scheduledAt")),
                ).toISOString(),
              }
            : {}),
        }),
      });
      onSaved(action === "delete");
    } catch (cause) {
      setError(cause);
      setBusy(false);
    }
  }
  return (
    <AdminModal title="Xác nhận thao tác học liệu" onClose={onClose}>
      <form className="admin-form" onSubmit={submit}>
        <p>
          <strong>{item.title}</strong> · {action}
        </p>
        {action === "publish" && (
          <p>
            Bản đã duyệt sẽ được chốt thành một phiên bản mới. Bài học đã bắt
            đầu tiếp tục dùng phiên bản cũ.
          </p>
        )}
        {action === "schedule" && (
          <label className="admin-field">
            <span>Thời gian xuất bản</span>
            <input
              className="admin-input"
              type="datetime-local"
              name="scheduledAt"
              required
            />
          </label>
        )}
        <label className="admin-field">
          <span>Lý do thao tác *</span>
          <textarea
            className="admin-input"
            name="reason"
            required
            minLength={8}
            maxLength={500}
            rows={3}
          />
        </label>
        {!!error && <AdminError error={error} />}
        <Button type="submit" loading={busy}>
          Xác nhận thao tác
        </Button>
      </form>
    </AdminModal>
  );
}
