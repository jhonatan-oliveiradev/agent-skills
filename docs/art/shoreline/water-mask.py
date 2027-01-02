"""Build conservative row silhouettes from the original indexed shoreline plates.
Run from repository root with Pillow. Index 3 is a water reflection, never land.
"""
import json
from pathlib import Path
from PIL import Image

root = Path("apps/web/public/shoreline")
masks = {}
for name in ("acropolis", "cape", "trireme", "branch", "grass-left", "grass-right"):
    image = Image.open(root / f"{name}.png")
    assert image.mode == "P", name
    rows = []
    for y in range(image.height):
        occupied = [x for x in range(image.width) if image.getpixel((x, y)) in (1, 2)]
        rows.append([occupied[0], occupied[-1] + 1] if occupied else [])
    masks[name] = rows
Path("apps/web/src/components/footer/shoreline-water-masks.json").write_text(json.dumps(masks, separators=(",", ":"))+"\n")
