import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const packs = ["social-content-studio", "cinematic-video-studio"];
const layers = ["back", "mid", "front"];

test("procedural pack engravings are deterministic, safe and compact", () => {
  const output = mkdtempSync(join(tmpdir(), "pack-engraving-test-"));
  try {
    execFileSync(process.execPath, [join(root, "docs/art/pack-engraving/export.mjs"), output]);
    for (const pack of packs) {
      let bytes = 0;
      for (const layer of layers) {
        const name = `${layer}.svg`;
        const artifact = readFileSync(join(root, "apps/web/public/pack-engraving", pack, name));
        const regenerated = readFileSync(join(output, pack, name));
        assert.deepEqual(regenerated, artifact, `${pack}/${name} does not match its generator`);
        const svg = artifact.toString("utf8");
        assert.match(svg, /viewBox=(?:"0 0 900 600"|'0 0 900 600')/);
        assert.doesNotMatch(svg, /<(?:script|foreignObject|image|iframe|text)\b|\b(?:href|on\w+)=|url\((?!#)/i);
        bytes += artifact.length;
      }
      assert.ok(bytes > 5000 && bytes <= 150_000, `${pack} uses ${bytes} bytes`);
    }
  } finally {
    rmSync(output, { recursive: true, force: true });
  }
});
