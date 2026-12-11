export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    readonly fieldErrors?: Record<string, string[]>,
    readonly detail?: string,
  ) {
    super(code);
  }
}

export async function api<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const response = await fetch(`/api/v1${path}`, {
    ...options,
    headers:
      options.body && !(options.body instanceof FormData)
        ? { ...options.headers, "Content-Type": "application/json" }
        : options.headers,
    credentials: "same-origin",
  });
  if (!response.ok) {
    const problem = await response.json().catch(() => null);
    throw new ApiError(
      response.status,
      problem?.code ?? "UNAVAILABLE",
      problem?.fieldErrors,
      problem?.detail,
    );
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

const errorMessages: Record<string, string> = {
  PASSWORD_CHANGE_REQUIRED:
    "Hãy đổi mật khẩu tạm trong mục Tài khoản trước khi tiếp tục.",
  PASSWORD_UNCHANGED: "Mật khẩu mới phải khác mật khẩu hiện tại.",
  FEATURE_DISABLED: "Chức năng này đang tạm dừng. Vui lòng quay lại sau.",
  MFA_REQUIRED: "Nhập mã xác thực hai bước để tiếp tục.",
  MFA_INVALID: "Mã xác thực không hợp lệ hoặc đã dùng. Hãy nhập mã mới.",
  MFA_SETUP_REQUIRED:
    "Tài khoản quản trị cần bật xác thực hai bước trong mục Tài khoản.",
  MFA_REQUIRED_FOR_ADMIN: "Tài khoản quản trị cần giữ xác thực hai bước.",
  MFA_ALREADY_ENABLED:
    "Xác thực hai bước đã được bật. Hãy tải lại thông tin tài khoản.",
  EMAIL_VERIFICATION_REQUIRED:
    "Hãy xác minh email trong mục Tài khoản trước khi học.",
  INVALID_ACCOUNT_LINK:
    "Liên kết đã dùng, không hợp lệ hoặc hết hạn. Hãy yêu cầu liên kết mới.",
  CONSENT_REQUIRED:
    "Hãy xác nhận thông báo lưu dữ liệu học tập trong mục Tài khoản.",
  PLACEMENT_STALE: "Câu hỏi đã thay đổi. Tải lại trang để tiếp tục.",
  PLACEMENT_COMPLETE: "Bài kiểm tra đầu vào đã hoàn tất.",
  INVALID_CREDENTIALS: "Email hoặc mật khẩu chưa đúng.",
  ACCOUNT_EXISTS:
    "Email này chưa thể dùng để tạo tài khoản. Hãy thử đăng nhập.",
  VALIDATION_FAILED: "Thông tin chưa hợp lệ. Hãy kiểm tra và thử lại.",
  RATE_LIMITED: "Bạn đã thử nhiều lần. Hãy đợi một chút rồi thử lại.",
  LESSON_LOCKED: "Hãy hoàn thành bài trước để mở bài này.",
  ANSWER_LOCKED: "Câu trả lời đã được lưu. Hãy tải lại để tiếp tục.",
  LESSON_INCOMPLETE: "Hãy trả lời đủ các câu trước khi nộp bài.",
  UNAUTHENTICATED: "Phiên đăng nhập đã hết. Hãy đăng nhập lại.",
  FORBIDDEN: "Tài khoản chưa có quyền vào mục này.",
  NOT_FOUND: "Không tìm thấy nội dung này.",
  INVALID_TIMEZONE: "Hãy nhập tên múi giờ hợp lệ, ví dụ Asia/Ho_Chi_Minh.",
  TRIAL_EXPIRED:
    "Phiên học thử đã hết hạn. Tải lại trang để bắt đầu phiên mới.",
};

const englishErrors: Record<string, string> = {
  PASSWORD_CHANGE_REQUIRED:
    "Change your temporary password in Account before continuing.",
  PASSWORD_UNCHANGED: "Choose a password different from your current password.",
  FEATURE_DISABLED: "This feature is temporarily paused. Try again later.",
  MFA_REQUIRED: "Enter your two-step verification code.",
  MFA_INVALID: "The code is invalid or already used. Enter a new code.",
  MFA_SETUP_REQUIRED:
    "Administrators must set up two-step verification in Account.",
  MFA_REQUIRED_FOR_ADMIN:
    "Administrators must keep two-step verification enabled.",
  MFA_ALREADY_ENABLED:
    "Two-step verification is already enabled. Refresh your account.",
  EMAIL_VERIFICATION_REQUIRED: "Verify your email in Account before learning.",
  INVALID_ACCOUNT_LINK:
    "The link is invalid, expired or already used. Request a new one.",
  CONSENT_REQUIRED: "Accept the learning data notice in Account.",
  PLACEMENT_STALE: "The question changed. Reload to continue.",
  PLACEMENT_COMPLETE: "Your starting-point check is complete.",
  INVALID_CREDENTIALS: "Check your email and password.",
  ACCOUNT_EXISTS: "This email could not be used. Try signing in.",
  VALIDATION_FAILED: "Check the fields and try again.",
  RATE_LIMITED: "Too many attempts. Wait a moment before trying again.",
  LESSON_LOCKED: "Complete the previous lesson to unlock this one.",
  ANSWER_LOCKED: "The answer was already saved. Reload to continue.",
  LESSON_INCOMPLETE: "Answer every question before submitting.",
  UNAUTHENTICATED: "Your session has expired. Sign in again.",
  FORBIDDEN: "You do not have access to this section.",
  NOT_FOUND: "We could not find this content.",
  INVALID_TIMEZONE: "Enter a valid time zone name, such as Asia/Ho_Chi_Minh.",
};

export function messageFor(
  error: unknown,
  locale: "vi-VN" | "en-US" = "vi-VN",
) {
  const messages = locale === "en-US" ? englishErrors : errorMessages;
  const fallback =
    locale === "en-US"
      ? "Could not connect. Try again."
      : "Chưa kết nối được. Hãy thử lại.";
  return error instanceof ApiError
    ? (messages[error.code] ?? fallback)
    : fallback;
}
