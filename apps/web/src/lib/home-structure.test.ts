import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const appRoot = resolve(process.cwd(), "src");
const catalogPath = resolve(appRoot, "../../..", "catalog/generated/catalog.json");

async function readHome() {
  return readFile(resolve(appRoot, "app/[locale]/(studio)/page.tsx"), "utf8");
}

describe("Product home composition", () => {
  it("moves from promise to method, evidence, skills, packs and installation", async () => {
    const source = await readHome();
    const sections = [
      'id="product-title"', "<AgentThesis ", 'id="product-demo"', 'aria-labelledby="work-title"',
      'aria-labelledby="skills-title"', 'aria-labelledby="packs-title"',
      'aria-labelledby="install-title"', 'aria-labelledby="close-title"',
    ];
    const locations = sections.map((marker) => source.indexOf(marker));
    expect(locations.every((index) => index >= 0)).toBe(true);
    expect(locations).toEqual([...locations].sort((a, b) => a - b));
    expect(source).toContain('href={href("/getting-started")}');
  });

  it("uses real skill and active pack slugs from the catalog", async () => {
    const source = await readHome();
    const catalog = JSON.parse(await readFile(catalogPath, "utf8")) as {
      skills: { slug: string }[];
      packs: { slug: string; status: string }[];
    };
    for (const slug of ["designing-ui-systems", "building-premium-nextjs-interfaces", "craft-premium-motion"]) {
      expect(source).toContain(slug);
      expect(catalog.skills.some((item) => item.slug === slug)).toBe(true);
    }
    for (const slug of ["frontend-product", "motion", "application-security"]) {
      expect(source).toContain(slug);
      expect(catalog.packs.some((item) => item.slug === slug && item.status === "active")).toBe(true);
    }
  });

  it("holds scenes only when the motion layer turns them on", async () => {
    const css = await readFile(resolve(appRoot, "components/home/cinema/cinema.css"), "utf8");
    const held = css.split("\n").filter((line) => /position: sticky|opacity: 0; pointer-events: none; \}$/.test(line) && !line.includes("__cloth"));
    expect(held.length).toBeGreaterThan(0);
    for (const line of held) expect(line).toContain('[data-cinema="on"]');

    const scroller = await readFile(resolve(appRoot, "components/home/cinema/scroller.ts"), "utf8");
    expect(scroller).toMatch(/CINEMA_QUERY = .*prefers-reduced-motion: no-preference/);
  });
});
