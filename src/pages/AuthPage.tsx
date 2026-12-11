import { useState, type FormEvent } from "react";
import { Sticker } from "@/components/art/Sticker";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { FormInput } from "@/components/ui/FormInput";
import { AcademyBrand } from "@/features/learning/AcademyBrand";
import { ApiError, api, messageFor } from "@/features/learning/api";
import { learnerReturnPath } from "@/features/learning/learner-routes";

export default function AuthPage({ register = false }: { register?: boolean }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [needsOtp, setNeedsOtp] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const title = register ? "Tạo tài khoản" : "Đăng nhập";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const fields = new FormData(event.currentTarget);
    setError("");
    setBusy(true);
    try {
      await api(register ? "/auth/register" : "/auth/login", {
        method: "POST",
        body: JSON.stringify({
          ...Object.fromEntries(fields),
          ...(register
            ? { acceptPolicy: fields.get("acceptPolicy") === "true" }
            : {}),
        }),
      });
      const returnTo = learnerReturnPath(location.state?.returnTo);
      if (!register) {
        const account = await api<{
          permissions: string[];
          mustChangePassword: boolean;
          mfaEnabled: boolean;
          mfaAuthenticated: boolean;
        }>("/me");
        if (account.permissions.includes("Admin.Access")) {
          navigate(returnTo.startsWith("/admin") ? returnTo : "/admin", {
            replace: true,
          });
          return;
        }
        if (account.mustChangePassword) {
          navigate("/account", { replace: true, state: { adminSetup: true } });
          return;
        }
      }
      if (register)
        navigate("/onboarding", { replace: true, state: { returnTo } });
      else navigate(returnTo, { replace: true });
    } catch (cause) {
      if (
        cause instanceof ApiError &&
        (cause.code === "MFA_REQUIRED" || cause.code === "MFA_INVALID")
      )
        setNeedsOtp(true);
      setError(messageFor(cause));
      setBusy(false);
    }
  }

  return (
    <div className="academy academy-auth">
      <header className="academy-header">
        <AcademyBrand />
      </header>
      <main id="main" className="academy-auth-main">
        <section className="academy-panel academy-auth-panel">
          <Sticker
            pose={register ? "map" : "wave"}
            tint={register ? "sun" : "primary"}
            size="6.5rem"
            bob
            className="auth-greeting"
          />
          <p className="auth-kicker">
            {register ? "Bắt đầu hành trình nào!" : "Chào mừng trở lại!"}
          </p>
          <h1>{title}</h1>
          <form className="academy-form" onSubmit={submit}>
            {register && (
              <FormInput
                label="Tên hiển thị"
                name="displayName"
                autoComplete="nickname"
                required
                minLength={2}
                maxLength={60}
              />
            )}
            <FormInput
              label="Email"
              type="email"
              name="email"
              autoComplete="username"
              required
              maxLength={254}
            />
            <FormInput
              label="Mật khẩu"
              type="password"
              name="password"
              autoComplete={register ? "new-password" : "current-password"}
              required
              minLength={register ? 12 : undefined}
              maxLength={128}
              hint={register ? "Ít nhất 12 ký tự." : undefined}
            />
            {register && (
              <label className="account-consent">
                <input
                  type="checkbox"
                  name="acceptPolicy"
                  value="true"
                  required
                />
                <span>
                  Tôi đồng ý lưu dữ liệu học tập theo{" "}
                  <Link
                    to="/data-notice"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    thông báo dữ liệu
                  </Link>
                  .
                </span>
              </label>
            )}
            {!register && needsOtp && (
              <FormInput
                label="Mã xác thực"
                name="otp"
                autoComplete="one-time-code"
                required
                maxLength={18}
                pattern="([0-9]{6}|R-[A-Za-z0-9_-]{16})"
                hint="Nhập mã từ ứng dụng xác thực hoặc mã dự phòng chưa dùng."
              />
            )}
            {error && (
              <p role="alert" className="academy-error">
                {error}
              </p>
            )}
            <Button type="submit" loading={busy}>
              {title}
            </Button>
          </form>
          {!register && (
            <p className="academy-auth-switch">
              <Link to="/forgot-password">Quên mật khẩu?</Link>
            </p>
          )}
          <p className="academy-auth-switch">
            {register ? "Đã có tài khoản? " : "Mới đến Mầm Hán? "}
            <Link to={register ? "/login" : "/register"} state={location.state}>
              {register ? "Đăng nhập" : "Tạo tài khoản"}
            </Link>
          </p>
        </section>
        <div
          className={`academy-side-art auth-art ${register ? "academy-register-art auth-art-sun" : "academy-login-art"}`}
          aria-hidden="true"
        />
      </main>
    </div>
  );
}
