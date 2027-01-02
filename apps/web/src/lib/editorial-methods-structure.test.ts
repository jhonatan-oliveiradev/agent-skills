import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { editorialMethodsCopy } from "./editorial-methods-copy";
import { messages } from "./messages";

const appRoot = resolve(process.cwd(), "src");

async function read(relativePath: string) {
  return readFile(resolve(appRoot, relativePath), "utf8");
}

function getRule(css: string, selector: string) {
  const escapedSelector = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = css.match(new RegExp(`${escapedSelector}\\s*\\{([^}]*)\\}`));
  if (!match) throw new Error(`Missing CSS rule: ${selector}`);
  return match[1];
}

describe("editorial methods system", () => {
  it("turns the Skills index into the Method Archive without forking Studio chrome", async () => {
    const [layout, page] = await Promise.all([
      read("app/[locale]/(studio)/layout.tsx"),
      read("app/[locale]/(studio)/skills/page.tsx"),
    ]);

    expect(layout).toContain('import "../../editorial-methods.css"');
    expect(page).toContain("MethodArchive");
    expect(page).toContain("EditorialPageHero");
    expect(page).toContain("editorialMethodsCopy");
    expect(page).not.toContain("SkillsCatalog");
    expect(page).not.toContain("SiteHeader");
    expect(page).not.toContain("SiteFooter");
  });

  it("uses a themed portal for the three Method Archive filter controls", async () => {
    const [archive, select, css] = await Promise.all([
      read("components/skills/method-archive.tsx"),
      read("components/skills/catalog-filter-select.tsx"),
      read("app/editorial-methods.css"),
    ]);

    expect(archive).toContain("CatalogFilterSelect");
    expect(archive).not.toContain("<select");
    expect(archive).toContain('selectFilter(copy.pack, "pack", options.packs)');
    expect(archive).toContain('selectFilter(copy.difficulty, "difficulty", options.difficulties)');
    expect(archive).toContain('selectFilter(copy.maturity, "maturity", options.maturities)');
    expect(select).toContain("<Select.Portal>");
    expect(select).toContain('position="popper"');
    const triggerRule = getRule(css, ".catalog-filter__trigger");
    const menuRule = getRule(css, ".catalog-filter__menu");
    expect(triggerRule).toContain("background: var(--surface);");
    expect(triggerRule).toContain("min-height: 44px;");
    expect(menuRule).toContain("background: var(--surface-elevated);");
    expect(menuRule).toContain("color: var(--text);");
    expect(menuRule).toContain("--radix-select-content-available-height");
  });

  it("localizes every current difficulty and maturity option", () => {
    expect(messages.en.skillsCatalog.values.beginner).toBe("Beginner");
    expect(messages["pt-BR"].skillsCatalog.values.beginner).toBe("Iniciante");
    expect(messages.en.skillsCatalog.values.beta).toBe("Beta");
    expect(messages["pt-BR"].skillsCatalog.values.beta).toBe("Beta");
  });

  it("frames discovery around the task instead of catalog taxonomy", async () => {
    const page = await read("app/[locale]/(studio)/skills/page.tsx");
    const en = editorialMethodsCopy.en;
    const pt = editorialMethodsCopy["pt-BR"];

    expect(en.archiveTitle).toBe("Find a method for the work in front of you.");
    expect(en.filterLabel).toBe("Find a method by task");
    expect(en.searchLabel).toBe("Describe the work");
    expect(en.searchPlaceholder).toContain("audit");
    expect(en.archiveSummary).toContain("Open a skill to inspect its trigger");

    expect(pt.archiveTitle).toBe("Encontre um método para o trabalho que você precisa resolver.");
    expect(pt.filterLabel).toBe("Encontre um método pela tarefa");
    expect(pt.searchLabel).toBe("Descreva o trabalho");
    expect(pt.searchPlaceholder).toContain("auditar");
    expect(pt.archiveSummary).toContain("Abra uma skill para inspecionar seu gatilho");

    expect(page).toContain("searchLabel: editorialCopy.searchLabel");
    expect(page).toContain("searchPlaceholder: editorialCopy.searchPlaceholder");
  });

  it("explains an empty archive result and gives a concrete recovery action", async () => {
    const page = await read("app/[locale]/(studio)/skills/page.tsx");

    expect(editorialMethodsCopy.en.noResultsTitle).toBe("No method matches this selection.");
    expect(editorialMethodsCopy.en.noResultsSummary).toContain("Broaden the task");
    expect(editorialMethodsCopy.en.clearFilters).toBe("Show all methods");

    expect(editorialMethodsCopy["pt-BR"].noResultsTitle).toBe(
      "Nenhum método corresponde a esta seleção.",
    );
    expect(editorialMethodsCopy["pt-BR"].noResultsSummary).toContain("Amplie a descrição");
    expect(editorialMethodsCopy["pt-BR"].clearFilters).toBe("Ver todos os métodos");

    expect(page).toContain("noResultsTitle: editorialCopy.noResultsTitle");
    expect(page).toContain("noResultsSummary: editorialCopy.noResultsSummary");
    expect(page).toContain("clear: editorialCopy.clearFilters");
  });
});