# Endless kit file report

Generated with built-in image generation on 2026-12-11. All requested files are in `assets/source/world/`. Sizes below are exact final PNG byte sizes. All fourteen sprites are real transparent RGBA, with zero alpha at all four canvas corners. No magenta backgrounds.

| File | Pixels | Bytes | Background / repeat |
|---|---:|---:|---|
| [ground-meadow.png](ground-meadow.png) | 1024 ? 1024 | 1,383,157 | Opaque; repeats X + Y |
| [river-band.png](river-band.png) | 1536 ? 400 | 746,665 | Opaque; repeats X |
| [deco-gate.png](deco-gate.png) | 1024 ? 1024 | 724,318 | Real alpha |
| [deco-bamboo.png](deco-bamboo.png) | 1024 ? 1024 | 935,749 | Real alpha |
| [deco-lantern.png](deco-lantern.png) | 1024 ? 1024 | 600,954 | Real alpha |
| [deco-cherry.png](deco-cherry.png) | 1024 ? 1024 | 1,171,005 | Real alpha |
| [deco-tree.png](deco-tree.png) | 1024 ? 1024 | 906,567 | Real alpha |
| [deco-maple.png](deco-maple.png) | 1024 ? 1024 | 939,641 | Real alpha |
| [deco-rocks.png](deco-rocks.png) | 1024 ? 1024 | 694,228 | Real alpha |
| [deco-house.png](deco-house.png) | 1024 ? 1024 | 788,612 | Real alpha |
| [deco-teahouse.png](deco-teahouse.png) | 1024 ? 1024 | 818,619 | Real alpha |
| [deco-pagoda.png](deco-pagoda.png) | 1024 ? 1024 | 665,981 | Real alpha |
| [deco-pond.png](deco-pond.png) | 1024 ? 1024 | 488,021 | Real alpha |
| [deco-paddy.png](deco-paddy.png) | 1024 ? 1024 | 800,544 | Real alpha |
| [deco-flowers.png](deco-flowers.png) | 1024 ? 1024 | 738,071 | Real alpha |
| [deco-bridge.png](deco-bridge.png) | 1024 ? 1024 | 679,711 | Real alpha |
| [ground-meadow-tiled-preview.png](ground-meadow-tiled-preview.png) | 2048 ? 2048 | 2,962,000 | Opaque preview |
| [world-kit-contact-sheet.png](world-kit-contact-sheet.png) | 3072 ? 2210 | 6,057,189 | Opaque preview |

Additional verification images are in `endless-kit-checks/`. The sixteen selected raw outputs are preserved in `endless-kit-originals/`. Final prompts and complete verification metadata are in `prompts.json` under `endless_kit`.

Ground X/Y edge RGB differences: 1.767 / 1.724, below ordinary neighbouring-pixel differences of 1.979 / 2.262. River X edge difference: 2.635 (ordinary X neighbours: 2.364). Half-wrap checks and repeat previews passed visual review after seam repair. No source code was changed; browser QA does not apply to this source-art-only delivery.
