import type { ReactNode } from "react";
import { Sticker, type StickerPose, type StickerTint } from "../art/Sticker";

type EmptyStateProps = {
  title: string;
  description?: string;
  pose?: StickerPose;
  tint?: StickerTint;
  /** Nút hoặc link hành động tiếp theo. */
  action?: ReactNode;
};

// Trạng thái trống/hoàn thành có Tiểu Hổ: dùng thay cho một dòng chữ trơn.
export function EmptyState({ title, description, pose = "sleep", tint = "primary", action }: EmptyStateProps) {
  return (
    <div className="state-notice state-empty">
      <Sticker pose={pose} tint={tint} size="8rem" />
      <h2 className="state-title">{title}</h2>
      {description && <p>{description}</p>}
      {action}
    </div>
  );
}
