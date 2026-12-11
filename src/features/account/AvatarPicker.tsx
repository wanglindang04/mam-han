// Chọn avatar hệ thống: nhóm radio (dùng phím mũi tên được), lưu ngay khi chọn.
import { useRef, useState } from "react";
import { api, messageFor } from "@/features/learning/api";
import type { LearnerPreferences } from "@/features/learning/learner-settings";
import { AccountSection } from "./AccountSection";
import { avatarSrc, systemAvatars } from "./avatars";

const copy = {
  "vi-VN": {
    title: "Ảnh đại diện",
    help: "Chọn một người bạn đồng hành. Ảnh hiện ở góc trên và trong trang tài khoản.",
    none: "Chữ cái đầu",
    saved: "Đã đổi ảnh đại diện.",
  },
  "en-US": {
    title: "Profile picture",
    help: "Pick a companion. It appears in the top bar and on your account page.",
    none: "Initial",
    saved: "Profile picture updated.",
  },
};

export function AvatarPicker({ avatarId, initial, locale, onSaved }: {
  avatarId: string | null;
  initial: string;
  locale: LearnerPreferences["uiLocale"];
  onSaved: (avatarId: string | null) => void;
}) {
  const text = copy[locale] ?? copy["vi-VN"];
  const english = locale === "en-US";
  // Chọn lạc quan: radio đổi ngay, lỗi thì quay về avatar đang lưu; chỉ phản hồi của lần chọn cuối được áp dụng.
  const [pending, setPending] = useState<string | null | undefined>(undefined);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const latestRequest = useRef(0);
  const selected = pending !== undefined ? pending : avatarId;

  async function choose(next: string | null) {
    if (next === selected) return;
    const request = ++latestRequest.current;
    setPending(next);
    setStatus("");
    setError("");
    try {
      const saved = await api<{ avatarId: string | null }>("/me/avatar", {
        method: "PUT",
        body: JSON.stringify({ avatarId: next }),
      });
      if (request !== latestRequest.current) return;
      onSaved(saved.avatarId);
      setStatus(text.saved);
    } catch (cause) {
      if (request !== latestRequest.current) return;
      setError(messageFor(cause, locale));
    }
    setPending(undefined);
  }

  const options = [
    ...systemAvatars.map((avatar) => ({ id: avatar.id as string | null, label: english ? avatar.en : avatar.vi })),
    { id: null, label: text.none },
  ];
  return (
    <AccountSection spot="cards" title={text.title}>
      <p id="avatar-help">{text.help}</p>
      <fieldset className="avatar-picker" aria-describedby="avatar-help" aria-busy={pending !== undefined}>
        <legend className="sr-only">{text.title}</legend>
        {options.map((option) => (
          <label key={option.id ?? "initial"} className="avatar-option">
            <input
              type="radio"
              name="avatar"
              className="sr-only"
              checked={selected === option.id}
              onChange={() => choose(option.id)}
            />
            <span className="avatar-option__picture" aria-hidden="true">
              {option.id ? <img src={avatarSrc(option.id)} alt="" width={96} height={96} decoding="async" /> : initial}
            </span>
            <span className="avatar-option__check" aria-hidden="true">✓</span>
            <span className="avatar-option__name">{option.label}</span>
          </label>
        ))}
      </fieldset>
      {status && <p role="status" className="avatar-picker__status">{status}</p>}
      {error && <p role="alert" className="academy-error">{error}</p>}
    </AccountSection>
  );
}
