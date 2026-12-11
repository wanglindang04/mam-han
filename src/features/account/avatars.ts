// Danh mục avatar hệ thống: tranh vẽ gốc (Codex image_gen), nguồn và prompt ở assets/source/avatars.
// Id phải trùng với backend/src/identity/avatars.ts.
export type SystemAvatar = { id: string; vi: string; en: string };

export const systemAvatars: SystemAvatar[] = [
  { id: "tiger", vi: "Tiểu Hổ", en: "Little Tiger" },
  { id: "panda", vi: "Gấu trúc", en: "Panda" },
  { id: "red-panda", vi: "Gấu trúc đỏ", en: "Red panda" },
  { id: "rabbit", vi: "Thỏ ngọc", en: "Jade rabbit" },
  { id: "crane", vi: "Sếu đầu đỏ", en: "Crane" },
  { id: "fox", vi: "Cáo nhỏ", en: "Little fox" },
  { id: "dragon", vi: "Rồng con", en: "Baby dragon" },
  { id: "cat", vi: "Mèo thư pháp", en: "Calligraphy cat" },
];

export const avatarSrc = (id: string) => `/art/avatars/${id}.webp`;

export function findAvatar(id: string | null | undefined) {
  return systemAvatars.find((avatar) => avatar.id === id);
}
