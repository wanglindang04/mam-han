import { Link } from "react-router-dom";
import { Sticker } from "../art/Sticker";
import { ButtonLink } from "../ui/ButtonLink";
import { Icon } from "../ui/Icon";

export function CTA() {
  return (
    <section className="final-cta container" aria-labelledby="cta-title">
      <Sticker pose="map" tint="sun" size="11rem" bob className="final-cta-sticker" />
      <p className="eyebrow">MỖI NGÀY MỘT CHÚT LỚN LÊN</p>
      <h2 id="cta-title">Hành trình của bạn bắt đầu từ đây.</h2>
      <p className="final-cta-note">Ba câu đầu tiên chỉ mất chưa tới ba phút.</p>
      <div className="hero-actions">
        <ButtonLink to="/learn">
          Vào lớp <Icon name="play" size={14} />
        </ButtonLink>
        <Link to="/trial" className="hero-explore">
          Thử trước, chưa cần tài khoản
        </Link>
      </div>
    </section>
  );
}
