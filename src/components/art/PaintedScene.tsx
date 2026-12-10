import type { LandscapeVariant } from "@/data/curriculum";
export function PaintedScene({
  variant = "valley",
  alt = "",
  className = "",
  eager = false,
}: {
  variant?: LandscapeVariant | "hero";
  alt?: string;
  className?: string;
  eager?: boolean;
}) {
  return (
    <div className={`painted-scene painted-${variant} ${className}`}>
      {/* Local illustration. Layout and movement belong to the React wrapper. */}
      <img
        src={`/art/painted/${variant}-tiger.webp`}
        width={variant === "hero" ? 1536 : 1024}
        height="1024"
        alt={alt}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : "auto"}
        draggable="false"
      />
    </div>
  );
}
