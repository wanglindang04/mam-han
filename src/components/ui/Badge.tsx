import type { ReactNode } from "react";
export function Badge({
  children,
  tone = "jade",
}: {
  children: ReactNode;
  tone?: "jade" | "peach" | "neutral";
}) {
  return <span className={`badge badge-${tone}`}>{children}</span>;
}
