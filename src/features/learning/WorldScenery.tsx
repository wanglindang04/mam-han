import type { CSSProperties } from "react";
import layout from "./world-map-layout.json";

export function WorldScenery() {
  return layout.scenery.map(({ id, asset, layer, x, y, width, rotation, flip }) => (
    <img
      key={id}
      className="world-scenery"
      data-layer={layer}
      style={{
        left: `${x * 100}%`,
        top: `${y * 100}%`,
        width: `${width * 100}%`,
        "--scenery-rotation": `${rotation}deg`,
        "--scenery-flip": flip ? -1 : 1,
      } as CSSProperties}
      src={`/art/world/${asset}.webp`}
      alt=""
      draggable={false}
      decoding="async"
    />
  ));
}
