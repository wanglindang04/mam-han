import type { CSSProperties } from "react";

export type SpotName =
  | "lantern"
  | "seal"
  | "cards"
  | "map"
  | "gate"
  | "key"
  | "envelope"
  | "shield"
  | "book"
  | "devices"
  | "globe"
  | "brush"
  | "hourglass"
  | "teacup"
  | "briefcase"
  | "kite"
  | "sprout"
  | "flag"
  | "medal"
  | "compass";

// Đồ vật minh họa nhỏ dùng trong thẻ thay cho icon (Design System V2.1).
export function Spot({ name, size = "4rem", alt = "", className = "" }: { name: SpotName; size?: string; alt?: string; className?: string }) {
  const style = { "--spot-size": size } as CSSProperties;
  return (
    <span className={`spot ${className}`} style={style} aria-hidden={alt ? undefined : true}>
      <img src={`/art/spots/spot-${name}.webp`} width="256" height="256" alt={alt} loading="lazy" draggable="false" />
    </span>
  );
}
