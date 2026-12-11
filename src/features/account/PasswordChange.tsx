import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { FormInput } from "@/components/ui/FormInput";
import { api, messageFor } from "@/features/learning/api";
import { AccountSection } from "./AccountSection";
export function PasswordChange({
  required,
  english,
  reload,
}: {
  required: boolean;
  english: boolean;
  reload: () => void;
}) {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [saved, setSaved] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const values = new FormData(form);
    setError("");
    setSaved(false);
    if (values.get("newPassword") !== values.get("confirmPassword")) {
      setError(
        english ? "Passwords do not match." : "Mật khẩu xác nhận chưa khớp.",
      );
      return;
    }
    setBusy(true);
    try {
      await api("/me/security/password", {
        method: "POST",
        body: JSON.stringify({
          password: values.get("password"),
          newPassword: values.get("newPassword"),
        }),
      });
      form.reset();
      setSaved(true);
      reload();
    } catch (cause) {
      setError(messageFor(cause, english ? "en-US" : "vi-VN"));
    } finally {
      setBusy(false);
    }
  }
  return (
    <AccountSection spot="key" title={english ? "Change password" : "Đổi mật khẩu"}>
      {required && (
        <p role="alert">
          {english
            ? "Change your temporary password before continuing."
            : "Hãy đổi mật khẩu tạm trước khi tiếp tục. Mật khẩu mới cần ít nhất 12 ký tự."}
        </p>
      )}
      <form className="academy-form" onSubmit={submit}>
        <FormInput
          label={english ? "Current password" : "Mật khẩu hiện tại"}
          name="password"
          type="password"
          required
          autoComplete="current-password"
        />
        <FormInput
          label={english ? "New password" : "Mật khẩu mới"}
          name="newPassword"
          type="password"
          required
          minLength={12}
          maxLength={128}
          autoComplete="new-password"
        />
        <FormInput
          label={english ? "Confirm new password" : "Xác nhận mật khẩu mới"}
          name="confirmPassword"
          type="password"
          required
          minLength={12}
          maxLength={128}
          autoComplete="new-password"
        />
        {error && (
          <p role="alert" className="academy-error">
            {error}
          </p>
        )}
        {saved && (
          <p role="status">
            {english
              ? "Password changed. Other sessions were signed out."
              : "Đã đổi mật khẩu và đăng xuất các phiên khác."}
          </p>
        )}
        <Button type="submit" loading={busy}>
          {english ? "Save new password" : "Lưu mật khẩu mới"}
        </Button>
      </form>
    </AccountSection>
  );
}
