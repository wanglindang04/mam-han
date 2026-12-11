import type { ReactNode } from "react";
import { Spot, type SpotName } from "@/components/art/Spot";

// Một mục trong trang tài khoản: tranh spot bên trái, nội dung bên phải, ngăn cách bằng đường kẻ trung tính.
export function AccountSection({ spot, title, children }: { spot: SpotName; title: string; children: ReactNode }) {
  return (
    <section className="account-section academy-panel">
      <Spot name={spot} size="4.5rem" className="account-section__spot" />
      <div className="account-section__body">
        <h2>{title}</h2>
        {children}
      </div>
    </section>
  );
}
