export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
  ) {
    super(code);
  }
}

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`/api/v1${path}`, {
    ...options,
    headers: options.body ? { "Content-Type": "application/json" } : undefined,
    credentials: "same-origin",
  });
  if (!response.ok) {
    const problem = await response.json().catch(() => null);
    throw new ApiError(response.status, problem?.code ?? "UNAVAILABLE");
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

const errorMessages: Record<string, string> = {
  INVALID_CREDENTIALS: "Email hoặc mật khẩu chưa đúng.",
  ACCOUNT_EXISTS: "Email này chưa thể dùng để tạo tài khoản. Hãy thử đăng nhập.",
  VALIDATION_FAILED: "Thông tin chưa hợp lệ. Hãy kiểm tra và thử lại.",
  RATE_LIMITED: "Bạn đã thử nhiều lần. Hãy đợi một chút rồi thử lại.",
  LESSON_LOCKED: "Hãy hoàn thành bài trước để mở bài này.",
  ANSWER_LOCKED: "Câu trả lời đã được lưu. Hãy tải lại để tiếp tục.",
  LESSON_INCOMPLETE: "Hãy trả lời đủ các câu trước khi nộp bài.",
  UNAUTHENTICATED: "Phiên đăng nhập đã hết. Hãy đăng nhập lại.",
  FORBIDDEN: "Tài khoản chưa có quyền vào mục này.",
  NOT_FOUND: "Không tìm thấy nội dung này.",
  INVALID_TIMEZONE: "Hãy nhập tên múi giờ hợp lệ, ví dụ Asia/Ho_Chi_Minh.",
  TRIAL_EXPIRED: "Phiên học thử đã hết hạn. Tải lại trang để bắt đầu phiên mới.",
};

const englishErrors: Record<string, string> = {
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

export function messageFor(error: unknown, locale: "vi-VN" | "en-US" = "vi-VN") {
  const messages = locale === "en-US" ? englishErrors : errorMessages;
  const fallback = locale === "en-US" ? "Could not connect. Try again." : "Chưa kết nối được. Hãy thử lại.";
  return error instanceof ApiError ? messages[error.code] ?? fallback : fallback;
}
