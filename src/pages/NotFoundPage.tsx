import { ButtonLink } from "@/components/ui/ButtonLink";
import { EmptyState } from "@/components/ui/EmptyState";

// Trang 404: Tiểu Hổ ngủ gật + lối về trang chủ.
export default function NotFoundPage() {
  return (
    <main id="main" className="container not-found-page">
      <EmptyState
        pose="sleep"
        tint="plum"
        title="Không tìm thấy trang"
        description="Tiểu Hổ tìm khắp nơi mà chưa thấy trang này. Có thể đường dẫn đã đổi hoặc bị gõ nhầm."
        action={<ButtonLink to="/">Về trang chủ</ButtonLink>}
      />
    </main>
  );
}
