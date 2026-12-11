// Avatar tròn: tranh hệ thống đã chọn, nếu chưa chọn thì chữ cái đầu của tên hiển thị.
import { avatarSrc, findAvatar } from "./avatars";

export function UserAvatar({ avatarId, displayName, className }: {
  avatarId: string | null | undefined;
  displayName: string;
  className: string;
}) {
  const avatar = findAvatar(avatarId);
  return (
    <span className={className} data-picture={avatar ? true : undefined} aria-hidden="true">
      {avatar ? (
        <img src={avatarSrc(avatar.id)} alt="" width={96} height={96} decoding="async" />
      ) : (
        Array.from(displayName.trim())[0]?.toUpperCase() ?? "?"
      )}
    </span>
  );
}
