import sharp from "sharp";
import { mkdirSync } from "node:fs";
mkdirSync("public/art/painted", { recursive: true });
for (const name of ["hero", "valley", "river", "mountain"]) {
  await sharp(`assets/painted-source/${name}-tiger-source.png`)
    .resize({ width: name === "hero" ? 1536 : 1024, withoutEnlargement: true })
    .webp({ quality: 86 })
    .toFile(`public/art/painted/${name}-tiger.webp`);
}
