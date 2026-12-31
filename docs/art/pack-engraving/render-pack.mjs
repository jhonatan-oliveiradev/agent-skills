import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const here = dirname(fileURLToPath(import.meta.url));
const slug = process.argv[2] ?? "";
if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || !existsSync(join(here, slug + ".mjs"))) {
  throw new Error("Choose a pack with a scene module in this directory.");
}
const temp = mkdtempSync(join(tmpdir(), "pack-engraving-3d-"));
try {
  const json = join(temp, "scene.json");
  const rendered = join(temp, "rendered");
  execFileSync(process.execPath, [join(here, "export-scene.mjs"), join(here, slug + ".mjs"), json], { stdio: "inherit" });
  execFileSync(process.env.BLENDER ?? "blender", ["--background", "--factory-startup", "-noaudio", "--python-exit-code", "1", "--python", join(here, "render-scene.py"), "--", json, rendered], { stdio: "inherit" });
  execFileSync(process.env.PYTHON ?? "python", [join(here, "dither-scene.py"), rendered], { stdio: "inherit" });
  const target = join(here, "../../../apps/web/public/pack-engraving", slug);
  mkdirSync(target, { recursive: true });
  for (const plate of ["back", "mid", "front"]) copyFileSync(join(rendered, plate + ".png"), join(target, plate + ".png"));
} finally { rmSync(temp, { recursive: true, force: true }); }
