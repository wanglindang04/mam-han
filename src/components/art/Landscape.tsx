import type { LandscapeVariant } from "@/data/curriculum";
export function Landscape({
  variant = "valley",
  className = "",
  alt = "",
}: {
  variant?: LandscapeVariant;
  className?: string;
  alt?: string;
}) {
  // Original local SVG assets. Empty alt when adjacent content already describes the scene.
  return (
    <img
      className={`landscape ${className}`}
      src={`/art/${variant}.svg`}
      width="720"
      height="600"
      alt={alt}
      draggable="false"
    />
  );
}
