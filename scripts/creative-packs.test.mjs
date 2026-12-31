import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { mkdtemp, readFile, readdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const readJson = async (file) => JSON.parse(await readFile(path.join(root,file),"utf8"));
const packs = {
  "social-content-studio": ["planning-social-content-series","writing-social-narratives","writing-social-captions","directing-social-visuals","designing-social-formats","preparing-social-publication"],
  "cinematic-video-studio": ["scripting-cinematic-videos","storyboarding-cinematic-videos","producing-video-assets","implementing-programmatic-video","designing-video-sound","reviewing-video-deliverables"],
};
test("creative packs have independent first-class categories", async () => {
  const schema=await readJson("catalog/schemas/skill.schema.json");
  for(const slug of Object.keys(packs)) assert.ok(schema.properties.category.enum.includes(slug), slug);
});
for (const [pack, slugs] of Object.entries(packs)) {
  test(pack+" is active with six ordered methods and bilingual metadata", async () => {
    const metadata = await readJson("catalog/packs/"+pack+".json");
    assert.equal(metadata.status,"active");
    assert.deepEqual(metadata.skills,slugs);
    for(const slug of slugs) {
      const skill = await readJson("catalog/skills/"+slug+".json");
      assert.equal(skill.category,pack);
      assert.deepEqual(skill.packs,[pack]);
      assert.equal(skill.maturity,"beta");
      for(const locale of ["en","pt-BR"]) {
        assert.ok(skill.locales[locale].displayName);
        assert.ok(skill.locales[locale].examplePrompts.length);
      }
      const source=await readFile(path.join(root,"skills",slug,"SKILL.md"),"utf8");
      assert.ok(source.startsWith("---\nname: "+slug+"\n"));
      assert.match(source,/^description: Use when /m);
      assert.ok(source.length < 6500,slug);
    }
  });
  test(pack+" installs exactly its six canonical skills", async () => {
    const destination=await mkdtemp(path.join(tmpdir(),"agent-skills-creative-"));
    await promisify(execFile)(process.execPath,[path.join(root,"scripts","install-skills.mjs"),"--destination",destination,"--pack",pack]);
    assert.deepEqual((await readdir(destination)).sort(),[...slugs].sort());
  });
}
test("routing scenarios exercise each new skill independently",async()=>{
  const { scenarios }=await readJson("catalog/routing-scenarios.json");
  for(const slug of Object.values(packs).flat())
    assert.ok(scenarios.some(s=>s.primary===slug),slug);
});
