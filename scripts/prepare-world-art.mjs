import { mkdir } from "node:fs/promises";
import sharp from "sharp";

const target = "public/art/world";
await mkdir(target, { recursive: true });

const outputs = { water: 512, bank: 880, gate: 448, school: 512, bridge: 480, shore: 320 };
await Promise.all(Object.entries(outputs).map(async ([name, width]) => {
  const image = sharp(`assets/world-source/${name}.png`);
  const metadata = await image.metadata();
  if (name !== "water") {
    if (!metadata.hasAlpha) throw new Error(`${name} must have a transparent background`);
    image.trim({ background: "#00000000", threshold: 12 });
  }
  await image.resize({ width, withoutEnlargement: true })
    .webp({ quality: 84, alphaQuality: 95 })
    .toFile(`${target}/${name}.webp`);
}));
