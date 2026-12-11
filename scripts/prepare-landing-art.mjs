// Xuất tranh gốc (assets/source/...) thành WebP phục vụ web.
// Chạy: node scripts/prepare-landing-art.mjs
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import sharp from "sharp";

const stickerPoses = ["wave", "read", "cheer", "think", "sleep", "write", "map", "shield", "lantern"];
const scenes = [
  { name: "hero-day", widths: [1600, 900] },
  { name: "cta-banner", widths: [1400] },
];

const iconNames = ["journey", "review", "settings", "account", "village", "xp", "lesson", "lock", "done", "sound", "progress", "time"];
const spotNames = ["lantern", "seal", "cards", "map", "gate", "key", "envelope", "shield", "book", "devices", "globe", "brush", "hourglass", "teacup", "briefcase", "kite", "sprout", "flag", "medal", "compass"];

// Độ "trội" của màu nền chroma tại một điểm ảnh: xanh lá (sticker) hoặc hồng magenta (tranh spot).
function keyDominance(red, green, blue, key) {
  return key === "magenta" ? Math.min(red, blue) - green : green - Math.max(red, blue);
}

// Tách nền chroma thành trong suốt, làm mềm viền để không còn quầng màu.
async function exportChromaKeyed(source, target, size, key = "green") {
  const { data, info } = await sharp(source).ensureAlpha().raw().toBuffer({ resolveWithObject: true });

  for (let i = 0; i < data.length; i += 4) {
    const red = data[i];
    const green = data[i + 1];
    const blue = data[i + 2];
    const dominance = keyDominance(red, green, blue, key);
    if (dominance > 90) {
      data[i + 3] = 0;
    } else if (dominance > 30) {
      data[i + 3] = Math.round(255 * (1 - (dominance - 30) / 60));
      // Khử ánh màu nền ở viền.
      if (key === "magenta") {
        data[i] = Math.min(red, green + 40);
        data[i + 2] = Math.min(blue, green + 40);
      } else {
        data[i + 1] = Math.max(red, blue);
      }
    }
  }

  await sharp(data, { raw: info })
    .trim()
    .resize({ width: size, height: size, fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .webp({ quality: 88, alphaQuality: 90 })
    .toFile(target);
}

async function exportScene(name, widths) {
  const source = `assets/source/scenes/${name}.png`;
  if (!existsSync(source)) return console.warn("Thiếu", source);
  for (const width of widths) {
    const suffix = width === widths[0] ? "" : `-${width}`;
    await sharp(source).resize({ width, withoutEnlargement: true }).webp({ quality: 82 }).toFile(`public/art/scenes/${name}${suffix}.webp`);
  }
}

mkdirSync("public/art/stickers", { recursive: true });
mkdirSync("public/art/scenes", { recursive: true });
mkdirSync("public/art/spots", { recursive: true });

for (const pose of stickerPoses) {
  const source = pose === "wave" ? "assets/source/landing-v2/tiger-wave.png" : `assets/source/stickers/tiger-${pose}.png`;
  if (!existsSync(source)) {
    console.warn("Thiếu", source);
    continue;
  }
  await exportChromaKeyed(source, `public/art/stickers/tiger-${pose}.webp`, 512);
}
for (const name of spotNames) {
  const source = `assets/source/spots/spot-${name}.png`;
  if (!existsSync(source)) {
    console.warn("Thiếu", source);
    continue;
  }
  await exportChromaKeyed(source, `public/art/spots/spot-${name}.webp`, 256, "magenta");
}
for (const scene of scenes) await exportScene(scene.name, scene.widths);

// Icon vẽ tay (nền magenta) cho điều hướng và nhãn.
mkdirSync("public/art/icons", { recursive: true });
for (const name of iconNames) {
  const source = `assets/source/icons/icon-${name}.png`;
  if (!existsSync(source)) {
    console.warn("Thiếu", source);
    continue;
  }
  await exportChromaKeyed(source, `public/art/icons/icon-${name}.webp`, 128, "magenta");
}

// Bản đồ hành trình vẽ liền (1536x1024, khớp tọa độ trạm trong world-map-layout.json).
if (existsSync("assets/source/world/village-map.png")) {
  await sharp("assets/source/world/village-map.png").resize({ width: 1536 }).webp({ quality: 84 }).toFile("public/art/world/village-map.webp");
}

// Bản đồ ghép khúc: các khúc tranh vẽ liền (mép nối khớp) và node bệ đá, biển gỗ, tiền cảnh.
const journeyChunks = ["chunk-start", "chunk-bamboo", "chunk-stream", "chunk-teahouse", "chunk-pagoda", "chunk-mist"];
for (const name of journeyChunks) {
  const source = `assets/source/world/${name}.png`;
  if (!existsSync(source)) {
    console.warn("Thiếu", source);
    continue;
  }
  await sharp(source).webp({ quality: 82 }).toFile(`public/art/world/${name}.webp`);
}
// Ba bệ đá cắt cùng một khung (hợp của phần có hình) để giữ đúng tỉ lệ giữa các trạng thái.
const nodeStates = ["node-open", "node-done", "node-locked"].map((name) => ({ name, source: `assets/source/world/nodes/${name}.png` }));
if (nodeStates.every(({ source }) => existsSync(source))) {
  const boxes = await Promise.all(nodeStates.map(async ({ source }) => {
    const { info } = await sharp(source).trim().toBuffer({ resolveWithObject: true });
    return { left: -info.trimOffsetLeft, top: -info.trimOffsetTop, right: -info.trimOffsetLeft + info.width, bottom: -info.trimOffsetTop + info.height };
  }));
  const box = {
    left: Math.min(...boxes.map((b) => b.left)),
    top: Math.min(...boxes.map((b) => b.top)),
    right: Math.max(...boxes.map((b) => b.right)),
    bottom: Math.max(...boxes.map((b) => b.bottom)),
  };
  for (const { name, source } of nodeStates) {
    await sharp(source)
      .extract({ left: box.left, top: box.top, width: box.right - box.left, height: box.bottom - box.top })
      .resize({ width: 320, withoutEnlargement: true })
      .webp({ quality: 86, alphaQuality: 90 })
      .toFile(`public/art/world/${name}.webp`);
  }
}
const journeyPieces = [
  { name: "node-glow", width: 480, keepPadding: true },
  { name: "sign-plank", width: 480 },
  { name: "fg-branch", width: 640 },
];
for (const { name, width, keepPadding } of journeyPieces) {
  const source = `assets/source/world/nodes/${name}.png`;
  if (!existsSync(source)) {
    console.warn("Thiếu", source);
    continue;
  }
  const input = keepPadding ? source : await sharp(source).trim().toBuffer();
  await sharp(input).resize({ width, withoutEnlargement: true }).webp({ quality: 86, alphaQuality: 90 }).toFile(`public/art/world/${name}.webp`);
}
// #region Tiểu Hổ 2.5D: cắt mọi lớp theo cùng một khung để vẫn chồng khớp, ghi điểm xoay dạng tỉ lệ
const tigerRigFile = "assets/source/tiger-rig/rig.json";
if (existsSync(tigerRigFile)) {
  const rig = JSON.parse(readFileSync(tigerRigFile, "utf8"));
  const [boxLeft, boxTop, boxRight, boxBottom] = rig.bounding_box;
  const padding = 48; // chỗ cho chân/đuôi xoay ra ngoài khung đứng yên
  const crop = {
    left: Math.max(0, boxLeft - padding),
    top: Math.max(0, boxTop - padding),
    width: Math.min(rig.canvas[0], boxRight + padding) - Math.max(0, boxLeft - padding),
    height: Math.min(rig.canvas[1], boxBottom + padding) - Math.max(0, boxTop - padding),
  };
  const exportWidth = 400;
  const order = [...rig.draw_order];
  order.splice(order.indexOf("head") + 1, 0, "head-blink");
  mkdirSync("public/art/tiger", { recursive: true });
  for (const name of order) {
    await sharp(`assets/source/tiger-rig/${rig.layers[name].file}`)
      .extract(crop)
      .resize({ width: exportWidth })
      .webp({ quality: 88, alphaQuality: 92 })
      .toFile(`public/art/tiger/${name}.webp`);
  }
  const round = (value) => Math.round(value * 10000) / 10000;
  const appRig = {
    source: "assets/source/tiger-rig (Codex image_gen, xem prompts.json)",
    width: crop.width,
    height: crop.height,
    ground: round((rig.ground_line_y - crop.top) / crop.height),
    parts: order.map((name) => ({
      name,
      pivot: [round((rig.layers[name].pivot[0] - crop.left) / crop.width), round((rig.layers[name].pivot[1] - crop.top) / crop.height)],
    })),
  };
  writeFileSync("src/features/learning/tiger-rig.json", `${JSON.stringify(appRig, null, 2)}\n`);
}
// #endregion

console.log("Đã xuất sticker và cảnh vào public/art/");
