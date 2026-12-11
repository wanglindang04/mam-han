export type PaintedIconName =
  | "journey"
  | "review"
  | "settings"
  | "account"
  | "village"
  | "xp"
  | "lesson"
  | "lock"
  | "done"
  | "sound"
  | "progress"
  | "time";

// Icon vẽ tay (Codex image_gen) cho điều hướng và nhãn; ký hiệu thao tác (×, +, −, menu) vẫn dùng <Icon> SVG.
export function PaintedIcon({ name, size = 24, className = "" }: { name: PaintedIconName; size?: number; className?: string }) {
  return (
    <img
      className={`painted-icon ${className}`}
      src={`/art/icons/icon-${name}.webp`}
      width={size}
      height={size}
      alt=""
      aria-hidden="true"
      draggable={false}
    />
  );
}
