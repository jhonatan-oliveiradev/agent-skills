# Studio art sources

Generators for the pictures the Studio site serves. Everything here is original and drawn by code; the site only loads the exported files.

## `shoreline/` → `apps/web/public/shoreline/`

The footer: an imagined Athens at dusk, in 1-bit ordered dither.

1. Serve the folder over HTTP and open `index.html`. It needs `three@0.180` (see the import map).
2. `node shoot.js` renders each depth plate with Playwright.
3. `python3 dither.py` turns the renders into the day and night PNG plates (needs numpy, Pillow, scipy).

`shoreline.tsx` stacks the plates; `shoreline-footer.css` sizes and colors them.

## `eclipse/` → `apps/web/public/eclipse/`

The kintsugi moon of the Tsukihara case.

`python3 render.py <output dir>` writes `moon.webp`, `corona.webp`, `phases.webp`, and `shards.json`. Copy the pictures to `public/eclipse/` and the JSON to `src/components/home/eclipse/`. The fractures in the picture and the shard polygons come from the same Voronoi cells, so always replace all four files together.

## `pack-engraving/` -> `apps/web/public/pack-engraving/`

Two original code-drawn editorial engravings: a printing atelier and an optical theatre. Each scene uses three transparent 900 x 600 SVG depth plates with ordered dither and hand-built perspective geometry. Rebuild with `node docs/art/pack-engraving/export.mjs` (Node only). The generated SVGs are static and self-contained; the website adds only CSS hover, no live 3D or continuous animation. The Node test checks reproducibility, asset size and active-content exclusions.
