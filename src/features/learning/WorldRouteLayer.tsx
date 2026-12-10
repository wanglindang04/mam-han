import { useEffect, useRef } from "react";
import type { MapPoint } from "./useMapViewport";

export interface WorldRoute {
  from: MapPoint;
  to: MapPoint;
  control1: MapPoint;
  control2: MapPoint;
  locked: boolean;
}

export function WorldRouteLayer({ routes, width, height }: { routes: WorldRoute[]; width: number; height: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const context = canvas.current?.getContext("2d");
    if (!context) return;

    context.clearRect(0, 0, width, height);
    context.lineCap = "round";
    for (const { from, to, control1, control2, locked } of routes) {
      context.beginPath();
      context.moveTo(from.x * width, from.y * height);
      context.bezierCurveTo(
        control1.x * width, control1.y * height,
        control2.x * width, control2.y * height,
        to.x * width, to.y * height,
      );
      context.lineWidth = 9;
      context.setLineDash([10, 15]);
      context.strokeStyle = locked ? "#55776e" : "#3e5a4c";
      context.stroke();
      context.lineWidth = 4;
      context.strokeStyle = locked ? "#e5dfc6" : "#fff0c4";
      context.stroke();
    }
  }, [height, routes, width]);

  return <canvas className="world-route-layer" ref={canvas} width={width} height={height} aria-hidden="true" />;
}
