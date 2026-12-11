import type { CSSProperties } from "react";

export type StickerPose =
  | "wave"
  | "read"
  | "cheer"
  | "think"
  | "sleep"
  | "write"
  | "map"
  | "shield"
  | "lantern";

export type StickerTint = "primary" | "sun" | "leaf" | "sea" | "plum" | "coral" | "rose";

type StickerProps = {
  pose: StickerPose;
  /** Kích thước cạnh, ví dụ "6rem". */
  size?: string;
  tint?: StickerTint;
  /** Để trống khi sticker chỉ trang trí. */
  alt?: string;
  bob?: boolean;
  className?: string;
};

// Tiểu Hổ dạng sticker trên nền hình thoi nhạt (Design System V2).
export function Sticker({ pose, size = "8rem", tint = "primary", alt = "", bob = false, className = "" }: StickerProps) {
  const style = {
    "--sticker-size": size,
    "--sticker-tint": `var(--color-${tint}-soft)`,
  } as CSSProperties;

  return (
    <span className={`sticker ${bob ? "sticker-bob" : ""} ${className}`} style={style} aria-hidden={alt ? undefined : true}>
      <img src={`/art/stickers/tiger-${pose}.webp`} width="512" height="512" alt={alt} loading="lazy" draggable="false" />
    </span>
  );
}
