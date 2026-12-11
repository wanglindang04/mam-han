import defaultLayout from "./world-map-layout.json";

// #region Kiểu dữ liệu bố cục bản đồ
export interface WorldPoint {
  x: number;
  y: number;
}

export interface WorldSceneryItem extends WorldPoint {
  id: string;
  asset: string;
  layer: string;
  width: number;
  rotation: number;
  flip?: boolean;
}

export interface WorldLayout {
  size: { width: number; height: number };
  overview: WorldPoint;
  /** Tranh bản đồ vẽ liền một khối (public/art/world/<background>.webp). */
  background?: string;
  scenery: WorldSceneryItem[];
  pins: ({ lessonId: string } & WorldPoint)[];
  routes: { from: string; to: string; control1: WorldPoint; control2: WorldPoint }[];
}
// #endregion

export const paintedWorldLayout = defaultLayout as WorldLayout;

/**
 * Bố cục cũ ghép từng mảnh đảo/cầu (không có background) không khớp tranh mới,
 * nên quay về bố cục mặc định gắn với tranh bản đồ vẽ liền.
 */
export function resolveWorldLayout(layout: WorldLayout | undefined): WorldLayout {
  return layout?.background ? layout : paintedWorldLayout;
}
