# Starting Village painted journey chunks

Created 2026-12-11 with built-in image_gen, using the project's original `public/art/world/village-map.webp` and `deco-house.webp` as art-direction references. All six final PNGs are 1536 x 1024. No application source or runtime integration was changed.

Use `chunk-start.png` first, arrange bamboo/stream/teahouse/pagoda in any order (including repeats), and finish with `chunk-mist.png`. Stack the images without CSS gaps. Place lesson markers at the coordinates in `chunks.json`; scale coordinates by the rendered image width / 1536. The empty centres and their surrounding stone rims remain painted into each image. The mist chunk has no stops.

| Chunk | Stop 1 (x, y) | Stop 2 (x, y) | Stop 3 (x, y) |
|---|---|---|---|
| chunk-start | 759, 398 | 905, 555 | 727, 747 |
| chunk-bamboo | 696, 257 | 884, 504 | 654, 750 |
| chunk-stream | 713, 246 | 907, 566 | 659, 769 |
| chunk-teahouse | 705, 227 | 875, 487 | 612, 740 |
| chunk-pagoda | 716, 318 | 835, 516 | 675, 737 |
| chunk-mist | none | none | none |

Coordinates use the top-left pixel origin and top-to-bottom trail order. They are visual measurements from full-resolution 220 x 180 crops, approximately within 3 pixels. The painted clearings have perspective and worn irregular rims, with approximate outer widths around 105–145 px. Keep marker content inside the blank sand.

## Seam processing and verification

`chunks-seam-strip.png` is the shared 1536 x 260 painted seam. Python 3.14, Pillow and NumPy resampled the clean bottom meadow/trail rows of `chunk-originals/chunk-start-draft.png`, aligned the path to x=768 and normalized its width to about 110 px including worn shoulders. Reflected repetitions retain the original painted grass texture. No vector or programmatically drawn art was used.

Every standard entry's first 130 rows equals the strip's second half; every standard exit's last 130 rows equals its first half. A 110-row cosine crossfade joins these bands to each painted interior. Feathered protection mattes keep clearing sand and rims unchanged. The start's plain-grass top and the mist's cloudy bottom remain as generated.

Verified all 25 valid exit/entry combinations by exact shared-band pixel comparison. Visually inspected the six preview joins, the seam contact sheet, a full-resolution seam crop, the final stack, and all 15 clearing crops. Clearing-centre regions also compare exactly against the selected raw generations after seam processing. No people, tiger, lettering or logos were found during visual review. Browser QA is not applicable to this asset-only change.

- `chunks-stack-preview.png`: requested start, bamboo, stream, teahouse, pagoda, bamboo, mist stack at 768 x 3584.
- `chunk-checks/`: six full-resolution seam crops, seam contact sheet, clearing crops and pair-validation JSON.
- `chunk-originals/`: selected unprocessed generations and retained drafts.
- `prompts.json` → `endless_chunks`: final prompts, prompt history, references, date, processing details, sizes and SHA-256 hashes. Prior manifest sections are preserved.

The source-art request is complete. These assets do not imply that the endless-map runtime has been integrated or verified.
