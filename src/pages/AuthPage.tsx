import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { FormInput } from "@/components/ui/FormInput";
import { AcademyBrand } from "@/features/learning/AcademyBrand";
import { api, messageFor } from "@/features/learning/api";
import { learnerReturnPath } from "@/features/learning/learner-routes";

export default function AuthPage({ register = false }: { register?: boolean }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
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
        body: JSON.stringify(Object.fromEntries(fields)),
      });
      const returnTo = learnerReturnPath(location.state?.returnTo);
      if (register) navigate("/onboarding", { replace: true, state: { returnTo } });
      else navigate(returnTo, { replace: true });
    } catch (cause) {
      setError(messageFor(cause));
      setBusy(false);
    }
  }

  return (
    <div className="academy academy-auth">
      <header className="academy-header"><AcademyBrand /></header>
      <main id="main" className="academy-auth-main">
        <section className="academy-panel academy-auth-panel">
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
            <FormInput label="Email" type="email" name="email" autoComplete="username" required maxLength={254} />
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
            {error && <p role="alert" className="academy-error">{error}</p>}
            <Button type="submit" loading={busy}>{title}</Button>
          </form>
          <p className="academy-auth-switch">
            {register ? "Đã có tài khoản? " : "Mới đến Mầm Hán? "}
            <Link to={register ? "/login" : "/register"} state={location.state}>{register ? "Đăng nhập" : "Tạo tài khoản"}</Link>
          </p>
        </section>
        <div
          className={`academy-side-art ${register ? "academy-register-art" : "academy-login-art"}`}
          aria-hidden="true"
        />
      </main>
    </div>
  );
}
