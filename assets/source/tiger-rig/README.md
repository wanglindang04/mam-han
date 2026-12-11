# Tiểu Hổ journey-map cutout rig

Original paintings generated with built-in image_gen on 2026-12-11. The four project reference images supply map style and mascot identity. Raw generations are preserved in `originals/`; exact prompts and processing notes are in `prompts.json`.

Use every layer's entire 1024 × 1024 RGBA canvas at the same origin and scale. Never trim individual layers. Read canvas-pixel pivots and the back-to-front layer list from `rig.json`. Replace `head.png` with `head-blink.png` when blinking; do not draw both. Ground is y=900; the bounding box includes the last antialiased edge pixel.

The near limbs have rounded, feathered upper caps. Far limbs extend under the torso. Tail and scarf roots include rounded overlap. The head includes a hidden attachment made from the original painted neck/collar pixels; the body also retains the stationary wrapped scarf. This wider collar attachment was necessary to close the gap revealed by a ±6° head rotation. All pixels come from imagegen paintings; Pillow/NumPy only cut, align, blend, rotate, check and export them.

`tiger-rig-composite.png` is intentionally 3072 × 1024 to show three full-size 1024 frames: original full painting, neutral layer stack, and legs rotated ±20° with tail +12°. Other checks are `layers-check.png`, `blink-check.png`, and `stress-check.png` (both walk directions, tail ±12°, head ±6° and scarf ∓6°). These check sheets use an opaque meadow-green background; the ten character exports have real alpha.

Run `export_rig.py` with Python plus Pillow and NumPy to reproduce exports and validation. It verifies dimensions, RGBA, transparent corners, no visible exact magenta pixels, identical blink/head alpha and continued body overlap at both stress poses. `validation.json` records file hashes and the measured comparison. The neutral stack is closely registered but not pixel-identical to the original full painting: reconstructed torso paint and antialiasing differ (mean absolute error about 1.7 of 255 per RGBA channel over visible pixels). Visual review found no open gaps in the required leg/tail pose or the additional head/scarf stress poses. The full painting is preserved as the independent comparison, rather than replaced with the flattened stack.

This is a source-art delivery. No frontend/backend integration is included, and browser QA does not apply until integration.
