import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { MfaSetup } from "@/features/account/MfaSetup";
import type { AccountSecurity } from "@/features/account/types";
import { api, messageFor } from "@/features/learning/api";
import { useLearner } from "@/features/learning/learner-context";
import { ResourceNotice } from "@/features/learning/ResourceNotice";
import { useApiResource } from "@/features/learning/useApiResource";

export default function AccountPage() {
  const { locale } = useLearner();
  const english = locale === "en-US";
  const resource = useApiResource<AccountSecurity>("/me/security", {
    keepData: true,
  });
  const [busy, setBusy] = useState(""),
    [error, setError] = useState(""),
    [status, setStatus] = useState("");
  async function action(path: string, body?: unknown) {
    if (busy) return;
    setBusy(path);
    setError("");
    setStatus("");
    try {
      await api(`/me/security/${path}`, {
        method: "POST",
        body: body ? JSON.stringify(body) : undefined,
      });
      setStatus(
        path === "verification"
          ? english
            ? "If verification is needed, check your inbox and spam folder."
            : "Nếu email cần xác minh, hãy kiểm tra hộp thư và thư rác."
          : english
            ? "Saved."
            : "Đã lưu.",
      );
      resource.reload();
    } catch (cause) {
      setError(messageFor(cause, locale));
    } finally {
      setBusy("");
    }
  }
  const account = resource.data;
  return (
    <section className="academy-settings account-page">
      <h1>{english ? "Account and security" : "Tài khoản và bảo mật"}</h1>
      {!account ? (
        <ResourceNotice error={resource.error} retry={resource.reload} />
      ) : (
        <>
          {status && (
            <p role="status" className="academy-feedback">
              {status}
            </p>
          )}
          {error && (
            <p role="alert" className="academy-error">
              {error}
            </p>
          )}
          <section className="academy-panel academy-form">
            <h2>Email</h2>
            <p>{account.email}</p>
            <p>
              {account.emailVerifiedAt
                ? english
                  ? "Email verified."
                  : "Email đã xác minh."
                : english
                  ? "Email is not verified yet."
                  : "Email chưa được xác minh."}
            </p>
            {!account.emailVerifiedAt && (
              <Button
                disabled={!account.emailDelivery || !!busy}
                loading={busy === "verification"}
                onClick={() => action("verification")}
              >
                {english ? "Send verification link" : "Gửi liên kết xác minh"}
              </Button>
            )}
            {!account.emailDelivery && !account.emailVerifiedAt && (
              <p>
                {english
                  ? "Email delivery is temporarily unavailable."
                  : "Gửi email hiện chưa sẵn sàng. Vui lòng thử lại sau."}
              </p>
            )}
            <Link to="/forgot-password">
              {english ? "Reset my password" : "Đặt lại mật khẩu"}
            </Link>
          </section>
          <MfaSetup
            account={account}
            reload={resource.reload}
            english={english}
          />
          <section className="academy-panel academy-form">
            <h2>{english ? "Learning data" : "Dữ liệu học tập"}</h2>
            <Link to="/data-notice">
              {english
                ? "Read the learning data notice"
                : "Đọc thông báo về dữ liệu học tập"}
            </Link>
            {account.consentVersion === account.policyVersion ? (
              <p>
                {english
                  ? "You accepted the current notice."
                  : "Bạn đã chấp nhận thông báo hiện tại."}{" "}
                {account.consentAt &&
                  new Date(account.consentAt).toLocaleDateString(locale)}
              </p>
            ) : (
              <Button
                loading={busy === "consent"}
                disabled={!!busy}
                onClick={() => action("consent", { accepted: true })}
              >
                {english
                  ? "I agree to save my learning data"
                  : "Tôi đồng ý lưu dữ liệu học tập"}
              </Button>
            )}
          </section>
          <section className="academy-panel academy-form">
            <h2>{english ? "Active sessions" : "Phiên đăng nhập"}</h2>
            <ul className="security-sessions">
              {account.sessions.map((session) => (
                <li key={session.id}>
                  <strong>
                    {session.current
                      ? english
                        ? "This session"
                        : "Phiên hiện tại"
                      : english
                        ? "Another session"
                        : "Phiên khác"}
                  </strong>
                  <span>
                    {english ? "Expires: " : "Hết hạn: "}
                    {new Date(session.expiresAt).toLocaleString(locale)}
                  </span>
                </li>
              ))}
            </ul>
            <Button
              variant="secondary"
              disabled={
                !!busy || account.sessions.every((session) => session.current)
              }
              loading={busy === "sessions/revoke-others"}
              onClick={() => action("sessions/revoke-others")}
            >
              {english ? "Sign out other sessions" : "Đăng xuất các phiên khác"}
            </Button>
          </section>
        </>
      )}
    </section>
  );
}
