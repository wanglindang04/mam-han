# Mầm Hán default profile avatars

Created 2026-12-11 with built-in `image_gen`. Original painted artwork; local app illustrations supplied style guidance and Tiểu Hổ identity. No code, SVG or canvas drawing was used.

| File | Pixel size | Background brief |
| --- | --- | --- |
| `avatar-tiger.png` | 1024 × 1024 | Sky blue `#CFE6FB` |
| `avatar-panda.png` | 1024 × 1024 | Mint `#CFF1DE` |
| `avatar-red-panda.png` | 1024 × 1024 | Peach `#FFE1CC` |
| `avatar-rabbit.png` | 1024 × 1024 | Lavender `#E4DCFB` |
| `avatar-crane.png` | 1024 × 1024 | Butter yellow `#FFF0C2` |
| `avatar-fox.png` | 1024 × 1024 | Rose `#FBD9E4` |
| `avatar-dragon.png` | 1024 × 1024 | Aqua `#D2F2EF` |
| `avatar-cat.png` | 1024 × 1024 | Pale blue-grey `#DCE6F2` |

Visual check: opened every final PNG and checked filename, square format, one centered character, face and ears/horns within the central circular crop, readable shapes, requested props, no text or symbols, and a single pastel background with only subtle tonal glow. Regenerated the fox for shorter ears, crane for a pointed beak and smaller crown patch, and rabbit/kitten to remove decorative motifs. Background hex values describe the brief; generated colors have subtle tonal variation.

Use the complete square with a centered circular UI crop; avoid additional zoom. These are source assets only; avatar selection and public asset integration are outside this artwork task.

`prompts.json` records full final prompts and original generated paths. The tool returned 1254 × 1254 originals; Sharp Lanczos3 resizing produced the final 1024 × 1024 PNGs without cropping or repainting. Original generations, including rejected drafts, remain under `~/.codex/generated_images/01a2646c-b39b-79f1-a5be-fc6dd458762f/`.

Reference note: the requested `public/art/landing/tiger-wave.webp` was absent; inspected `public/art/stickers/tiger-wave.webp`, `public/art/painted/hero-tiger.webp`, and `public/art/stickers/tiger-read.webp` instead.
