import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const source = join(root, "docs/art/pack-engraving");
const art = join(root, "apps/web/public/pack-engraving");
const registry = readFileSync(join(root, "apps/web/src/components/packs/pack-engraving.tsx"), "utf8");
const packs = readdirSync(art, { withFileTypes: true }).filter(entry => entry.isDirectory()).map(entry => entry.name);
const layers = ["back", "mid", "front"];

test("procedural 3D pack engravings have complete sources and compact paletted depth plates", () => {
  const manifest = JSON.parse(readFileSync(join(source, "manifest.json"), "utf8"));
  assert.deepEqual(Object.keys(manifest).sort(), packs.sort());
  assert.equal(packs.length, 15);
  for (const pack of packs) {
    assert.ok(registry.includes(`"${pack}"`), `${pack} is not registered`);
    execFileSync(process.execPath, ["--check", join(source, pack + ".mjs")]);
    let bytes = 0;
    for (const layer of layers) {
      const name = layer + ".png";
      const artifact = readFileSync(join(art, pack, name));
      assert.equal(artifact.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
      assert.equal(artifact.readUInt32BE(16), 900);
      assert.equal(artifact.readUInt32BE(20), 600);
      assert.equal(artifact[24], 2, "expected 2-bit palette");
      assert.equal(artifact[25], 3, "expected indexed PNG");
      assert.ok(artifact.includes(Buffer.from("tRNS")), "transparent plate required");
      assert.equal(createHash("sha256").update(artifact).digest("hex"), manifest[pack][name]);
      bytes += artifact.length;
    }
    assert.ok(bytes > 5000 && bytes <= 150_000, `${pack} uses ${bytes} bytes`);
  }
});
