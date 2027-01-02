import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { mkdtemp, readFile, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");
const pack="strata-editorial-engine";
const slugs=["planning-editorial-briefs","researching-editorial-evidence","writing-long-form-editorial","optimizing-editorial-discoverability","reviewing-editorial-quality","adapting-editorial-content","structuring-editorial-ebooks"];
const json=async p=>JSON.parse(await readFile(path.join(root,p),"utf8"));
test("STRATA owns seven distinct original modular editorial methods",async()=>{
 const m=await json("catalog/packs/"+pack+".json");
 assert.equal(m.status,"active");assert.deepEqual(m.skills,slugs);
 const schema=await json("catalog/schemas/skill.schema.json");assert.ok(schema.properties.category.enum.includes(pack));
 for(const slug of slugs){const skill=await json("catalog/skills/"+slug+".json");assert.equal(skill.category,pack);assert.deepEqual(skill.packs,[pack]);assert.deepEqual(skill.dependencies,[]);
  assert.equal(skill.maturity,"beta");for(const locale of ["en","pt-BR"])assert.ok(skill.locales[locale].examplePrompts.length);
  const txt=await readFile(path.join(root,"skills",slug,"SKILL.md"),"utf8");assert.match(txt,new RegExp("^---\\nname: "+slug+"\\ndescription: Use when "));assert.ok(txt.length<6500);
 }
});
test("STRATA pack installer selects exactly the seven canonical methods",async t=>{
 const dir=await mkdtemp(path.join(tmpdir(),"strata-skill-test-"));t.after(()=>rm(dir,{recursive:true,force:true}));
 await promisify(execFile)(process.execPath,[path.join(root,"scripts","install-skills.mjs"),"--destination",dir,"--pack",pack]);
 assert.deepEqual((await readdir(dir)).sort(),[...slugs].sort());
});
test("STRATA routing assigns each production responsibility separately",async()=>{
 const {scenarios}=await json("catalog/routing-scenarios.json");
 for(const slug of slugs)assert.ok(scenarios.some(s=>s.primary===slug),slug);
});
