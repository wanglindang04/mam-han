import sharp from "sharp";
import { mkdirSync } from "node:fs";
mkdirSync("public/art/painted", { recursive: true });
for (const name of ["hero", "valley", "river", "mountain"]) {
  await sharp(`assets/painted-source/${name}-tiger-source.png`)
    .resize({ width: name === "hero" ? 1536 : 1024, withoutEnlargement: true })
    .webp({ quality: 86 })
    .toFile(`public/art/painted/${name}-tiger.webp`);
}

const academyScenes = {
  "login-study": [896, 896],
  "register-welcome": [896, 896],
  "learn-journey": [960, 540],
  "onboarding-goals": [960, 720],
};

for (const [name, [width, height]] of Object.entries(academyScenes)) {
  await sharp(`assets/painted-source/${name}-source.png`)
    .resize({ width, height, fit: "cover", withoutEnlargement: true })
    .webp({ quality: 82 })
    .toFile(`public/art/painted/${name}.webp`);
}

const worldValley = "assets/painted-source/world-valley-print-source.png";
await Promise.all([
  sharp(worldValley).webp({ quality: 81 }).toFile("public/art/painted/world-valley-print.webp"),
  sharp(worldValley).resize({ width: 960 }).webp({ quality: 78 }).toFile("public/art/painted/world-valley-print-960.webp"),
]);
