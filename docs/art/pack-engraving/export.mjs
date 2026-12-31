import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const output = resolve(process.argv[2] ?? join(here, "../../../apps/web/public/pack-engraving"));
const scenes = [
  ["social-content-studio", "social", "social.mjs"],
  ["cinematic-video-studio", "cinematic", "cinematic.mjs"],
];
const temporary = mkdtempSync(join(tmpdir(), "agent-skills-engraving-"));

try {
  for (const [slug, prefix, generator] of scenes) {
    const generated = join(temporary, slug);
    execFileSync(process.execPath, [join(here, generator), generated], { stdio: "ignore" });
    const destination = join(output, slug);
    mkdirSync(destination, { recursive: true });
    for (const plate of ["back", "mid", "front"]) {
      writeFileSync(join(destination, `${plate}.svg`), readFileSync(join(generated, `${prefix}-${plate}.svg`)));
    }
  }
} finally {
  rmSync(temporary, { recursive: true, force: true });
}
