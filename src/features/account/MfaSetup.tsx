import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { FormInput } from "@/components/ui/FormInput";
import { api, messageFor } from "@/features/learning/api";
import { AccountSection } from "./AccountSection";
import type { AccountSecurity } from "./types";

export function MfaSetup({
  account,
  reload,
  english,
}: {
  account: AccountSecurity;
  reload: () => void;
  english: boolean;
}) {
  const [setup, setSetup] = useState<{ secret: string; otpauthUrl: string }>();
  const [codes, setCodes] = useState<string[]>();
  const [confirmed, setConfirmed] = useState(false);
  const enabled = !!account.mfaEnabledAt || confirmed;
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const navigate = useNavigate();
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    const fields = new FormData(event.currentTarget);
    try {
      if (enabled) {
        await api("/me/security/mfa/disable", {
          method: "POST",
          body: JSON.stringify(Object.fromEntries(fields)),
        });
        navigate("/login", { replace: true });
      } else if (setup) {
        const result = await api<{ recoveryCodes: string[] }>(
          "/me/security/mfa/confirm",
          {
            method: "POST",
            body: JSON.stringify({ code: fields.get("code") }),
          },
        );
        setCodes(result.recoveryCodes);
        setConfirmed(true);
        setSetup(undefined);
        reload();
      } else {
        setSetup(
          await api("/me/security/mfa/enroll", {
            method: "POST",
            body: JSON.stringify({ password: fields.get("password") }),
          }),
        );
      }
    } catch (cause) {
      setError(messageFor(cause, english ? "en-US" : "vi-VN"));
    } finally {
      setBusy(false);
    }
  }
  return (
    <AccountSection spot="shield" title={english ? "Two-step verification" : "Xác thực hai bước"}>
      <p>
        <span className={`status-chip ${enabled ? "status-chip--on" : "status-chip--off"}`} aria-hidden="true">
          {enabled ? (english ? "MFA on" : "Đang bật") : english ? "MFA off" : "Đang tắt"}
        </span>
      </p>
      <p>
        {enabled
          ? english
            ? `Enabled · ${account.recoveryCodesRemaining} recovery codes remain.`
            : `Đã bật · Còn ${account.recoveryCodesRemaining} mã dự phòng.`
          : english
            ? "Use an authenticator app to protect your account."
            : "Dùng ứng dụng xác thực để bảo vệ tài khoản."}
      </p>
      {codes ? (
        <>
          <p role="status">
            {english
              ? "Save these recovery codes somewhere private. Each works once. They will not be displayed again."
              : "Lưu các mã dự phòng ở nơi riêng tư. Mỗi mã chỉ dùng một lần và không được hiển thị lại."}
          </p>
          <textarea
            className="security-codes"
            readOnly
            aria-label={english ? "Recovery codes" : "Mã dự phòng"}
            rows={8}
            value={codes.join("\n")}
          />
          <Button variant="secondary" onClick={() => setCodes(undefined)}>
            {english ? "I saved the codes" : "Tôi đã lưu mã"}
          </Button>
        </>
      ) : (
        <form className="academy-form" onSubmit={submit}>
          {!setup && (
            <FormInput
              label={english ? "Current password" : "Mật khẩu hiện tại"}
              name="password"
              type="password"
              required
              autoComplete="current-password"
            />
          )}
          {setup && (
            <>
              <p>
                {english
                  ? "Enter this setup key in your authenticator app, then enter its six-digit code."
                  : "Nhập khóa này vào ứng dụng xác thực, sau đó nhập mã sáu chữ số do ứng dụng tạo."}
              </p>
              <FormInput
                label={english ? "Setup key" : "Khóa thiết lập"}
                value={setup.secret}
                readOnly
              />
              <a className="security-link" href={setup.otpauthUrl}>
                {english ? "Open authenticator app" : "Mở ứng dụng xác thực"}
              </a>
            </>
          )}
          {(setup || enabled) && (
            <FormInput
              label={english ? "Authenticator code" : "Mã xác thực"}
              name="code"
              required
              autoComplete="one-time-code"
              maxLength={18}
              pattern={setup ? "[0-9]{6}" : "([0-9]{6}|R-[A-Za-z0-9_-]{16})"}
              hint={
                enabled
                  ? english
                    ? "A new six-digit code or an unused recovery code."
                    : "Mã sáu chữ số mới hoặc một mã dự phòng chưa dùng."
                  : undefined
              }
            />
          )}
          {error && (
            <p role="alert" className="academy-error">
              {error}
            </p>
          )}
          <Button
            loading={busy}
            variant={enabled ? "secondary" : "primary"}
            disabled={!account.mfaEnrollment && !enabled}
            type="submit"
          >
            {enabled
              ? english
                ? "Turn off and sign out"
                : "Tắt và đăng xuất"
              : setup
                ? english
                  ? "Confirm code"
                  : "Xác nhận mã"
                : english
                  ? "Set up authenticator"
                  : "Thiết lập xác thực"}
          </Button>
          {!account.mfaEnrollment && !enabled && (
            <p>
              {english
                ? "Account security setup is temporarily unavailable."
                : "Thiết lập bảo mật hiện chưa sẵn sàng."}
            </p>
          )}
        </form>
      )}
    </AccountSection>
  );
}
