# Classical pack engravings (3D)

Original procedural geometry in one module per pack. No stock imagery, external models, or browser rendering at runtime.

## Reproduce an artwork
1. Install the isolated art-only dependencies: `npm ci --prefix docs/art/pack-engraving --ignore-scripts` (Three.js 0.181.2). Do not install them in the application workspace.
2. Provide Blender 4.3+ and Python 3 with Pillow, NumPy and SciPy on an isolated rendering machine. Set BLENDER/PYTHON to explicit executable paths if needed.
3. Run `node docs/art/pack-engraving/render-pack.mjs <pack-slug>`.
4. Inspect the three plates together before publishing; update manifest.json hashes for intentionally regenerated output. Geometry and dither thresholds are seeded; exact Blender raster bytes can differ by renderer/platform, which is why the committed output is hash-pinned.

Pipeline: Three geometry/camera/light and vertex colors are exported as neutral scene data; Blender CPU renders the grayscale beauty and three object-index masks. Python uses ordered Bayer dithering and seeded blue-noise to convert the lit scene to a 2-bit transparent PNG palette derived from the footer. The site simply layers the three still images and applies optional small CSS movement; no 3D runtime or continuous loops.

The original approved pilot was a Greek amphitheatre (art/performance) and an agora (shared ideas). The catalog now has 16 unique scenes: a fortified hill gate, aqueduct, cistern, amphitheatre, excavated labyrinth, sculpture atelier, mountain path, masonry construction site, hillside marketplace, mythic cliff ruins, dancer, departing trireme, astronomical measurement court, agora, open-air library, and a fictional classical printing workshop. The archive uses the same artwork as the detail hero. The art is decorative and must not interfere with text or motion accessibility.
