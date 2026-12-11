import { ButtonLink } from "../ui/ButtonLink";
import { Icon } from "../ui/Icon";

type StartBannerProps = {
  image: string;
  title: string;
  highlight: string;
  note: string;
  to?: string;
  action?: string;
};

// Thẻ kêu gọi bắt đầu học: chữ bên trái, tranh tràn từ phải với mép cong.
export function StartBanner({ image, title, highlight, note, to = "/trial", action = "Bắt đầu ngay" }: StartBannerProps) {
  return (
    <aside className="start-banner container" aria-label={`${title} ${highlight}`}>
      <div className="start-banner-copy">
        <p className="start-banner-title">
          {title}
          <span>{highlight}</span>
        </p>
        <p className="start-banner-note">{note}</p>
        <ButtonLink to={to} size="sm">
          {action} <Icon name="play" size={13} />
        </ButtonLink>
      </div>
      <img className="start-banner-art" src={image} width="1536" height="768" alt="" loading="lazy" />
    </aside>
  );
}
