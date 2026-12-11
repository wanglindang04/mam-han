import type { CSSProperties } from "react";
import type { WorldLayout } from "./world-layout";

// Nền bản đồ: tranh vẽ liền một khối; bố cục cũ (ghép mảnh) vẫn hiển thị được trong admin.
export function WorldScenery({ layout }: { layout: WorldLayout }) {
  if (layout.background) {
    return (
      <img
        className="world-backdrop"
        src={`/art/world/${layout.background}.webp`}
        width={layout.size.width}
        height={layout.size.height}
        alt=""
        draggable={false}
        decoding="async"
      />
    );
  }

  return layout.scenery.map(({ id, asset, layer, x, y, width, rotation, flip }) => (
    <img
      key={id}
      className="world-scenery"
      data-layer={layer}
      style={
        {
          left: `${x * 100}%`,
          top: `${y * 100}%`,
          width: `${width * 100}%`,
          "--scenery-rotation": `${rotation}deg`,
          "--scenery-flip": flip ? -1 : 1,
        } as CSSProperties
      }
      src={`/art/world/${asset}.webp`}
      alt=""
      draggable={false}
      decoding="async"
    />
  ));
}
