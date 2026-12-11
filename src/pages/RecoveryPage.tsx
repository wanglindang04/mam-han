import { useEffect, useState, type FormEvent } from "react";
import { Sticker, type StickerPose, type StickerTint } from "@/components/art/Sticker";
import { Link, useNavigate } from "react-router-dom";
import { AcademyBrand } from "@/features/learning/AcademyBrand";
import { api, messageFor } from "@/features/learning/api";
import { FormInput } from "@/components/ui/FormInput";
import { Button } from "@/components/ui/Button";

export default function RecoveryPage({
  mode,
}: {
  mode: "forgot" | "reset" | "verify";
}) {
  const [token] = useState(
    () => new URLSearchParams(window.location.hash.slice(1)).get("token") ?? "",
  );
  const [busy, setBusy] = useState(false),
    [done, setDone] = useState(false),
    [error, setError] = useState("");
  const [available, setAvailable] = useState<boolean>();
  const navigate = useNavigate();
  const title =
    mode === "forgot"
      ? "Quên mật khẩu"
      : mode === "reset"
        ? "Đặt lại mật khẩu"
        : "Xác minh email";
  const idle = { pose: mode === "forgot" ? "think" : "shield", tint: mode === "forgot" ? "sun" : "primary" } as {
    pose: StickerPose;
    tint: StickerTint;
  };
  const invalidLink = mode !== "forgot" && !token && !done;
  const mood = done
    ? { pose: "cheer" as StickerPose, tint: "leaf" as StickerTint }
    : invalidLink
      ? { pose: "sleep" as StickerPose, tint: "coral" as StickerTint }
      : idle;
  useEffect(() => {
    if (window.location.hash)
      navigate(window.location.pathname, { replace: true });
  }, [navigate]);
  useEffect(() => {
    if (mode === "forgot")
      api<{ emailDelivery: boolean }>("/auth/capabilities")
        .then((result) => setAvailable(result.emailDelivery))
        .catch(() => setAvailable(false));
  }, [mode]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    const fields = new FormData(event.currentTarget);
    try {
      await api(
        `/auth/${mode === "forgot" ? "forgot-password" : mode === "reset" ? "reset-password" : "verify-email"}`,
        {
          method: "POST",
          body: JSON.stringify(
            mode === "forgot"
              ? { email: fields.get("email") }
              : mode === "reset"
                ? { token, password: fields.get("password") }
                : { token },
          ),
        },
      );
      setDone(true);
    } catch (cause) {
      setError(messageFor(cause));
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="academy">
      <header className="academy-header">
        <AcademyBrand />
      </header>
      <main id="main" className="account-recovery">
        <section className="academy-panel academy-form recovery-panel">
          <Sticker pose={mood.pose} tint={mood.tint} size="7rem" bob className="recovery-sticker" />
          <h1>{title}</h1>
          {done ? (
            <>
              <p role="status">
                {mode === "forgot"
                  ? "Nếu có tài khoản phù hợp, chúng tôi sẽ gửi liên kết khôi phục. Hãy kiểm tra cả thư rác."
                  : mode === "reset"
                    ? "Đã đổi mật khẩu và đăng xuất các phiên cũ. Hãy đăng nhập bằng mật khẩu mới."
                    : "Email đã được xác minh."}
              </p>
              <Link to="/login">Đăng nhập</Link>
              <Link to="/learn">Về hành trình</Link>
            </>
          ) : (
            <>
              {mode === "forgot" && (
                <p>Nhập email tài khoản để nhận liên kết đặt lại mật khẩu.</p>
              )}
              {mode !== "forgot" && !token ? (
                <>
                  <p role="alert">
                    Liên kết không hợp lệ. Hãy yêu cầu một liên kết mới.
                  </p>
                  <Link to={mode === "reset" ? "/forgot-password" : "/account"}>
                    Yêu cầu liên kết mới
                  </Link>
                </>
              ) : (
                <form className="academy-form" onSubmit={submit}>
                  {mode === "forgot" && (
                    <FormInput
                      label="Email"
                      name="email"
                      type="email"
                      required
                      autoComplete="email"
                      maxLength={254}
                    />
                  )}
                  {mode === "reset" && (
                    <FormInput
                      label="Mật khẩu mới"
                      name="password"
                      type="password"
                      autoComplete="new-password"
                      required
                      minLength={12}
                      maxLength={128}
                      hint="Ít nhất 12 ký tự."
                    />
                  )}
                  {mode === "verify" && (
                    <p>
                      Nhấn xác nhận để hoàn tất xác minh email. Thao tác này
                      không tự đăng nhập tài khoản.
                    </p>
                  )}
                  {error && (
                    <p role="alert" className="academy-error">
                      {error}
                    </p>
                  )}
                  {mode === "forgot" && available === false && (
                    <p role="status">
                      Email khôi phục hiện chưa sẵn sàng. Vui lòng thử lại sau.
                    </p>
                  )}
                  <Button
                    type="submit"
                    loading={busy}
                    disabled={mode === "forgot" && available !== true}
                  >
                    {mode === "forgot"
                      ? "Gửi liên kết khôi phục"
                      : mode === "reset"
                        ? "Lưu mật khẩu mới"
                        : "Xác nhận email"}
                  </Button>
                </form>
              )}
              <Link to="/login">Về đăng nhập</Link>
            </>
          )}
        </section>
      </main>
    </div>
  );
}
