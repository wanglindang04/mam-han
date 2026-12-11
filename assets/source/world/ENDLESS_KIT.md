# Endless journey map art kit

Original raster artwork generated with the built-in image generation tool on 2026-12-11. Style reference: `public/art/world/village-map.webp`. The existing `village-map.png` and its original manifest content are preserved.

- Repeat `ground-meadow.png` (1024 × 1024) in both directions beneath the runtime trail.
- Repeat `river-band.png` (1536 × 400) horizontally. Its outer 100 pixels at top and bottom are meadow grass; only the middle contains water and banks. Match the grass texture scale when placing it over the ground.
- All fourteen `deco-*.png` sprites use a 1024 × 1024 transparent RGBA canvas. Their visible silhouettes are centred, retain their aspect ratios, and occupy approximately 80% of the longest canvas dimension. Scale each object appropriately in the map: a lantern should be smaller than a house. No magenta keying is needed.
- `deco-bridge.png` has its walkway aligned vertically on screen to cross the horizontal river.
- `ground-meadow-tiled-preview.png` shows a plain 2 × 2 repeat. `world-kit-contact-sheet.png` shows the same ground repeat with assembled decorations and an inventory of every sprite.

Generation prompts, references, background modes, dimensions, byte sizes, processing notes, and verification results are recorded in the `endless_kit` section of `prompts.json`. Offset checks and the river repeat preview are supplied as additional inspection images. These are source assets; no frontend integration is included.

The ground was checked with a half-width/half-height wrap offset using Python/Pillow. A faint initial join was repaired with a smooth cyclic overlap, and the meadow colour was brought close to RGB(143, 207, 90). The river received the same horizontal overlap repair and grass-only colour matching, with its outer quarters composited from the finished meadow. Neither operation draws new artwork. Sprite preparation only crops transparent margins, resizes while preserving aspect ratio, and centres the generated raster on its final transparent canvas.
