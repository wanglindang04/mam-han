import { useEffect, useId, useRef, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { ApiError } from "@/features/learning/api";
import { stateLabels } from "./admin-model";
import { Sticker } from "@/components/art/Sticker";
import { AdminIcon } from "./AdminIcon";

export function adminError(error: unknown) {
  if(error instanceof SyntaxError)return 'JSON chưa đúng định dạng. Hãy kiểm tra lại tệp.';
  if(error instanceof Error&&(error.message.startsWith('CSV')||error.message==='Tệp quá lớn.'))return error.message;
  if (error instanceof ApiError) {
    const messages: Record<string, string> = {
      REVISION_CONFLICT: "Dữ liệu đã thay đổi. Tải lại trước khi lưu.",
      SELF_REVIEW_DENIED: "Cần người khác duyệt bản nháp do bạn soạn.",
      REVIEW_REQUIRED: "Nội dung phải được duyệt độc lập trước khi xuất bản.",
      LAST_ADMIN: "Phải giữ ít nhất một quản trị viên hệ thống đang hoạt động.",
      SELF_ROLE_CHANGE_DENIED:
        "Nhờ quản trị viên khác thay đổi vai trò của bạn.",
      SLUG_EXISTS: "Mã nội dung này đã tồn tại.",
      MEDIA_IN_USE: "Ảnh đang được học liệu tham chiếu, không thể xóa.",
      MFA_SETUP_REQUIRED: "Hãy bật xác thực hai bước trong mục Tài khoản.",
      PASSWORD_CHANGE_REQUIRED: "Hãy đổi mật khẩu tạm trong mục Tài khoản.",
    };
    return (
      messages[error.code] ??
      (error.fieldErrors
        ? Object.entries(error.fieldErrors)
            .map(([key, value]) => `${key}: ${value.join(", ")}`)
            .join(" · ")
        : (error.detail ?? "Không thể thực hiện. Vui lòng thử lại."))
    );
  }
  return "Mất kết nối. Vui lòng thử lại.";
}
export function AdminHeading({
  title,
  description,
  sticker,
  children,
}: {
  title: string;
  description?: string;
  /** Sticker Tiểu Hổ nhỏ cạnh tiêu đề (dùng cho lời chào dashboard). */
  sticker?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="admin-page-heading">
      <div className={sticker ? "admin-heading-with-sticker" : undefined}>
        {sticker}
        <div>
        <p className="admin-breadcrumb">
          Quản trị <AdminIcon name="arrow" size={13} />
          {title}
        </p>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
        </div>
      </div>
      <div className="admin-heading-actions">{children}</div>
    </div>
  );
}
export function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`admin-status status-${status}`}>
      {stateLabels[status] ?? status}
    </span>
  );
}
export function AdminError({
  error,
  retry,
}: {
  error: unknown;
  retry?: () => void;
}) {
  return (
    <div className="admin-error" role="alert">
      {adminError(error)}
      {retry && (
        <Button variant="secondary" size="sm" onClick={retry}>
          Thử lại
        </Button>
      )}
    </div>
  );
}
export function EmptyState({
  title = "Chưa có dữ liệu",
  description = "Thử thay đổi bộ lọc hoặc tạo mục đầu tiên.",
}: {
  title?: string;
  description?: string;
}) {
  return (
    <div className="admin-empty">
      <Sticker pose="sleep" size="7rem" />
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  );
}
export function Pagination({
  page,
  total,
  pageSize = 20,
  onChange,
}: {
  page: number;
  total: number;
  pageSize?: number;
  onChange: (page: number) => void;
}) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  return (
    <div className="admin-pagination">
      <span>
        {total} kết quả · Trang {page}/{pages}
      </span>
      <div>
        <Button
          variant="secondary"
          size="sm"
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
        >
          Trước
        </Button>
        <Button
          variant="secondary"
          size="sm"
          disabled={page >= pages}
          onClick={() => onChange(page + 1)}
        >
          Sau
        </Button>
      </div>
    </div>
  );
}
export function AdminModal({
  title,
  children,
  onClose,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
}) {
  const id = useId(),
    ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const previous = document.activeElement as HTMLElement;
    ref.current?.showModal();
    return () => {
      ref.current?.close();
      previous?.focus();
    };
  }, []);
  return (
    <dialog
      className="admin-modal"
      ref={ref}
      aria-labelledby={id}
      onKeyDown={event=>{if(event.key!=='Tab')return;const controls=[...event.currentTarget.querySelectorAll<HTMLElement>('button:not(:disabled),a[href],input:not(:disabled),textarea:not(:disabled),select:not(:disabled),[tabindex="0"]')].filter(element=>element.getClientRects().length);const first=controls[0],last=controls[controls.length-1];if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus();}}}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <div className="admin-modal-heading">
        <h2 id={id}>{title}</h2>
        <button
          className="admin-icon-button"
          onClick={onClose}
          aria-label="Đóng hộp thoại"
        >
          <AdminIcon name="close" />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export function exportCsv(name: string, headers: string[], rows: unknown[][]) {
  const cell = (value: unknown) => {
    let text = String(value ?? "");
    if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
    return `"${text.replaceAll('"', '""')}"`;
  };
  const content =
    "\ufeff" +
    [headers, ...rows].map((row) => row.map(cell).join(",")).join("\r\n");
  const url = URL.createObjectURL(
    new Blob([content], { type: "text/csv;charset=utf-8" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}
