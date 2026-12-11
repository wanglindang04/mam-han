// Avatar hệ thống: tranh gốc 1024px (assets/source/avatars, Codex image_gen) → WebP 192px (hiển thị tối đa 96px, màn hình 2x).
// Chạy: node scripts/prepare-avatar-art.mjs
import sharp from "sharp";
import { mkdirSync } from "node:fs";

const ids = ["tiger", "panda", "red-panda", "rabbit", "crane", "fox", "dragon", "cat"];
mkdirSync("public/art/avatars", { recursive: true });
for (const id of ids) {
  const output = `public/art/avatars/${id}.webp`;
  const info = await sharp(`assets/source/avatars/avatar-${id}.png`)
    .resize(192, 192, { fit: "cover" })
    .webp({ quality: 82 })
    .toFile(output);
  console.log(`${output} ${info.width}x${info.height} ${info.size} B`);
}
