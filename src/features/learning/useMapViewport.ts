import { useLayoutEffect, useRef, useState, type PointerEvent } from "react";

export type MapPoint = { x: number; y: number };

const zoomLevels = [1, 1.25, 1.5, 1.8];
const overview = zoomLevels[0];

export function useMapViewport(initialCenter: MapPoint) {
  const viewport = useRef<HTMLDivElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const nextCenter = useRef<MapPoint | null>(initialCenter);
  const drag = useRef<{ id: number; x: number; y: number; left: number; top: number } | null>(null);
  const [zoom, setZoom] = useState(overview);
  const [isDragging, setIsDragging] = useState(false);

  function centerOn(point: MapPoint) {
    const box = viewport.current;
    const stage = scene.current;
    if (!box || !stage) return;
    box.scrollLeft = stage.offsetWidth * point.x - box.clientWidth / 2;
    box.scrollTop = stage.offsetHeight * point.y - box.clientHeight / 2;
  }

  useLayoutEffect(() => {
    if (nextCenter.current) {
      centerOn(nextCenter.current);
      nextCenter.current = null;
    }
  }, [zoom]);

  function zoomBy(step: number) {
    const box = viewport.current;
    const stage = scene.current;
    if (!box || !stage) return;
    const next = zoomLevels[zoomLevels.indexOf(zoom) + step];
    if (!next) return;
    nextCenter.current = {
      x: (box.scrollLeft + box.clientWidth / 2) / stage.offsetWidth,
      y: (box.scrollTop + box.clientHeight / 2) / stage.offsetHeight,
    };
    setZoom(next);
  }

  function recenter(point: MapPoint) {
    if (zoom === overview) centerOn(point);
    else {
      nextCenter.current = point;
      setZoom(overview);
    }
  }

  function beginDrag(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || event.pointerType !== "mouse" || (event.target as Element).closest("button")) return;
    const box = event.currentTarget;
    box.setPointerCapture(event.pointerId);
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, left: box.scrollLeft, top: box.scrollTop };
    setIsDragging(true);
  }

  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    const start = drag.current;
    if (start?.id !== event.pointerId) return;
    event.currentTarget.scrollLeft = start.left + start.x - event.clientX;
    event.currentTarget.scrollTop = start.top + start.y - event.clientY;
  }

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    if (drag.current?.id !== event.pointerId) return;
    drag.current = null;
    setIsDragging(false);
  }

  return {
    viewport, scene, zoom, isDragging, zoomBy, recenter, beginDrag, moveDrag, endDrag,
    canZoomIn: zoom < zoomLevels[zoomLevels.length - 1],
    canZoomOut: zoom > overview,
  };
}
