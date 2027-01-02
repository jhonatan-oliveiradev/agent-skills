import { fireEvent, render, screen, within } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { NuqsTestingAdapter } from "nuqs/adapters/testing";

const navigation = vi.hoisted(() => ({ pathname: "/en/skills/example" }));

vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("not found");
  },
  usePathname: () => navigation.pathname,
}));

import AboutPage from "@/app/[locale]/about/page";
import ChangelogPage from "@/app/[locale]/changelog/page";
import ContributePage from "@/app/[locale]/contribute/page";
import BuiltWithSkillsPage from "@/app/[locale]/built-with-skills/page";
import BuiltWithSkillsDetailPage from "@/app/[locale]/built-with-skills/[slug]/page";
import GettingStartedPage from "@/app/[locale]/getting-started/page";
import LocaleLayout from "@/app/[locale]/layout";
import HomePage, { generateMetadata } from "@/app/[locale]/page";
import PacksPage from "@/app/[locale]/packs/page";
import RoadmapPage from "@/app/[locale]/roadmap/page";
import SkillsPage from "@/app/[locale]/skills/page";
import { ThemeProvider } from "./theme-provider";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";

function renderHeader(locale: "en" | "pt-BR") {
  return render(
    <ThemeProvider attribute="class">
      <SiteHeader locale={locale} />
    </ThemeProvider>,
  );
}

describe("SiteHeader", () => {
  beforeEach(() => {
    window.localStorage.clear();
    navigation.pathname = "/en/skills/example";
  });

  it.each([
    ["en", "Explore skills", "/en/skills", "Primary navigation"],
    ["pt-BR", "Explorar skills", "/pt-BR/skills", "Navegação principal"],
  ] as const)("renders localized primary navigation for %s", (locale, label, href, navLabel) => {
    renderHeader(locale);

    fireEvent.click(
      screen.getByRole("button", {
        name: locale === "en" ? "Open navigation" : "Abrir navegação",
      }),
    );
    const navigationRegion = screen.getByRole("navigation", { name: navLabel });
    expect(within(navigationRegion).getByRole("link", { name: label })).toHaveAttribute(
      "href",
      href,
    );
    expect(screen.getByRole("link", { name: /Agent Skills Studio/i })).toHaveAttribute(
      "href",
      `/${locale}`,
    );

    const header = screen.getByRole("banner");
    const hrefs = within(header)
      .getAllByRole("link")
      .map((link) => link.getAttribute("href"));
    expect(hrefs.filter((linkHref) => linkHref === href)).toHaveLength(2);
    const primaryDestinations = within(navigationRegion).getAllByRole("link").map((link) => link.getAttribute("href"));
    expect(new Set(primaryDestinations).size).toBe(primaryDestinations.length);
  });

  it.each([
    ["en", "Switch to dark theme", "Switch language to Português (Brasil)", "/pt-BR/skills/example", "pt-BR"],
    ["pt-BR", "Mudar para tema escuro", "Mudar idioma para English", "/en/skills/example", "en"],
  ] as const)(
    "keeps the current path and persists the alternate locale from %s",
    (locale, themeLabel, switchLabel, href, storedLocale) => {
      navigation.pathname = `/${locale}/skills/example`;
      const { container } = renderHeader(locale);

      fireEvent.click(screen.getByRole("button", { name: locale === "en" ? "Open navigation" : "Abrir navegação" }));
      expect(screen.getByRole("button", { name: themeLabel })).toBeInTheDocument();
      const localeLink = screen.getByRole("link", { name: switchLabel });
      expect(localeLink).toHaveTextContent(storedLocale === "en" ? "EN" : "PT-BR");
      expect(localeLink).toHaveAttribute("href", href);

      localeLink.addEventListener("click", (event) => event.preventDefault());
      fireEvent.click(localeLink);
      expect(window.localStorage.getItem("agent-skills-locale")).toBe(storedLocale);
      expect(
        container.querySelector("a button, a select, button a, select a"),
      ).not.toBeInTheDocument();
    },
  );

  it("opens the NX-like navigation panel and closes it with Escape", () => {
    renderHeader("en");

    const trigger = screen.getByRole("button", { name: "Open navigation" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("dialog", { name: "Primary navigation" })).not.toBeInTheDocument();

    fireEvent.click(trigger);
    expect(screen.getByRole("button", { name: "Close navigation" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    const dialog = screen.getByRole("dialog", { name: "Primary navigation" });
    const skillLinks = within(dialog).getAllByRole("link", { name: "Explore skills" });
    expect(skillLinks).toHaveLength(2);
    skillLinks.forEach((link) => expect(link).toHaveAttribute("href", "/en/skills"));

    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.getByRole("button", { name: "Open navigation" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    expect(screen.queryByRole("dialog", { name: "Primary navigation" })).not.toBeInTheDocument();
  });
});

describe("SiteFooter", () => {
  it.each([
    ["en", "Source on GitHub", "Contribute on GitHub", "1.1.0"],
    ["pt-BR", "Código-fonte no GitHub", "Contribuir no GitHub", "1.1.0"],
  ] as const)("renders equivalent project links and catalog version for %s", (locale, source, contribute, version) => {
    render(<SiteFooter locale={locale} />);

    expect(screen.getByRole("link", { name: source })).toHaveAttribute(
      "href",
      "https://github.com/jhonatan-oliveiradev/agent-skills",
    );
    expect(screen.getByRole("link", { name: contribute })).toHaveAttribute(
      "rel",
      "noreferrer noopener",
    );
    expect(screen.getByText(version)).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: locale === "en" ? "Footer navigation" : "Navegação do rodapé" })).toBeInTheDocument();
    expect(
      screen.getByRole("link", {
        name: locale === "en" ? "Designed and built by Jhonatan Oliveira" : "Criado por Jhonatan Oliveira",
      }),
    ).toHaveAttribute("href", "https://jhonatanoliveira.com");
  });
});

describe("localized layout", () => {
  it("places the localized skip link before the shared shell and main target", async () => {
    const markup = renderToStaticMarkup(
      await LocaleLayout({
        children: <p>Page content</p>,
        params: Promise.resolve({ locale: "pt-BR" }),
      }),
    );

    expect(markup).toContain('<html lang="pt-BR"');
    expect(markup).toContain('href="#main-content"');
    expect(markup).toContain('<main id="main-content"');
    expect(markup.indexOf('href="#main-content"')).toBeLessThan(markup.indexOf("<header"));
    expect(markup.indexOf("<header")).toBeLessThan(markup.indexOf('<main id="main-content"'));
  });
});

describe("product home", () => {
  it.each([
    ["en", "Your agent has tools. Give it a method.", "Real work. Traceable decisions."],
    ["pt-BR", "Seu agente tem ferramentas. Dê a ele um método.", "Trabalho real. Decisões rastreáveis."],
  ] as const)("shows a product narrative and real evidence for %s", async (locale, title, proof) => {
    const { container } = render(await HomePage({ params: Promise.resolve({ locale }) }));
    expect(screen.getByRole("heading", { level: 1, name: (name) => name.replace(/\s+/g, " ").trim() === title })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: proof })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: locale === "en" ? "Anatomy of a skill" : "Anatomia de uma skill" })).toBeInTheDocument();
    expect(container.querySelectorAll("[data-case]")).toHaveLength(3);
    expect(screen.getByRole("region", { name: locale === "en" ? "Skill index" : "Índice de skills" }).querySelectorAll("ol button")).toHaveLength(3);
    expect(container.querySelectorAll("[data-pack]")).toHaveLength(3);
    expect(container.querySelector(".sg-statue canvas")).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByRole("link", { name: locale === "en" ? /See the installation guide/ : /Ver guia de instalação/ })).toHaveAttribute("href", `/${locale}/getting-started`);
  });

  it.each([
    ["en", "Agent Skills Studio — Better ways to build", "Installable skills for AI agents. Explore methods, real outcomes, and bring a new capability into your workflow.", "/en"],
    ["pt-BR", "Agent Skills Studio — Métodos para criar melhor", "Skills instaláveis para agentes de IA. Explore métodos, resultados reais e leve uma nova capacidade para seu workflow.", "/pt-BR"],
  ] as const)("publishes localized metadata for %s", async (locale, title, description, canonical) => {
    await expect(generateMetadata({ params: Promise.resolve({ locale }) })).resolves.toMatchObject({
      title, description, alternates: { canonical, languages: { en: "/en", "pt-BR": "/pt-BR", "x-default": "/en" } },
    });
  });
});

describe("foundation navigation targets", () => {
  it("shows an animated terminal demonstration in the installation guide", async () => {
    const { container } = render(
      await GettingStartedPage({ params: Promise.resolve({ locale: "pt-BR" }) }),
    );

    expect(screen.getByRole("region", { name: "Demonstração da instalação" })).toBeInTheDocument();
    expect(container.querySelector("[data-terminal-demo]")).toHaveTextContent("bash install.sh");
    expect(screen.getByText("85 skills prontas para usar.")).toBeInTheDocument();
  });

  it("renders full installation commands in aligned editorial rows", async () => {
    const { container } = render(
      await GettingStartedPage({ params: Promise.resolve({ locale: "pt-BR" }) }),
    );

    const installRows = container.querySelectorAll(".install-command-matrix > .installation-command-row");
    expect(installRows).toHaveLength(3);
    installRows.forEach((row) => expect(row.querySelectorAll("code")).toHaveLength(2));
    expect(installRows[1]).toHaveTextContent("./install.sh --skill craft-premium-motion");
    expect(installRows[1]).toHaveTextContent("./install.ps1 --skill craft-premium-motion");

    const verifyRow = container.querySelector(".getting-started__verify .installation-command-row");
    expect(verifyRow).toBeInTheDocument();
    expect(verifyRow?.querySelectorAll("code")).toHaveLength(2);
  });

  it.each([
    ["en", "Inspect the work behind the claims.", "Removing a deprecated Cosmic SDK through evidence-led codebase analysis", "Shipping a recoverable Rocket error state through real Studio consumption", "Hardening Space voice credential authorization", "Hardening a translation provider after a production incident", "Moving project details to runtime ISR through a bounded engineering workflow", "Tightening Contracts boundaries without distributing the architecture", "Hardening a cinematic WebGL experience for motion, accessibility, and reference fidelity", "Catalog experience", "Pack experience"],
    ["pt-BR", "Inspecione o trabalho por trás das afirmações.", "Remoção de um SDK Cosmic obsoleto com análise de codebase orientada por evidências", "Entrega de um estado de erro recuperável no Rocket com consumo real do Studio", "Hardening da autorização de credenciais de voz em Spaces", "Hardening de um provider de tradução após um incidente em produção", "Migração dos detalhes de projeto para ISR runtime com um fluxo de engenharia delimitado", "Ajuste das fronteiras de Contracts sem distribuir a arquitetura", "Hardening de uma experiência WebGL cinematográfica para motion, acessibilidade e fidelidade à referência", "Experiência do catálogo", "Experiência dos pacotes"],
  ] as const)("renders the evidence archive for %s", async (locale, heading, codebase, rocket, ping, portfolio, engineeringWorkflow, architectureEngineering, motion, catalog, packs) => {
    const { container } = render(
      await BuiltWithSkillsPage({ params: Promise.resolve({ locale }) }),
    );

    expect(screen.getByRole("heading", { level: 1, name: heading })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: codebase })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: rocket })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: ping })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: portfolio })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: engineeringWorkflow })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: architectureEngineering })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: motion })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: catalog })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: packs })).toBeInTheDocument();
    expect(container.querySelectorAll("[data-evidence-feature]")).toHaveLength(9);
    expect(container.querySelector(".built-case-card")).not.toBeInTheDocument();
  });

  it("links a case study to its explicit source evidence and applied skills", async () => {
    render(
      await BuiltWithSkillsDetailPage({
        params: Promise.resolve({ locale: "en", slug: "catalog-experience" }),
      }),
    );

    expect(screen.getByRole("link", { name: "Source record" })).toHaveAttribute(
      "href",
      "https://github.com/jhonatan-oliveiradev/agent-skills/blob/main/docs/built-with-skills/2026-08-28-catalog-experience.md",
    );
    expect(screen.getByRole("link", { name: "Designing UI Systems" })).toHaveAttribute(
      "href",
      "/en/skills/designing-ui-systems",
    );
  });

  it.each([
    ["about", AboutPage, "About the studio", "Sobre o studio"],
    ["contribute", ContributePage, "Contribute a focused improvement.", "Contribua com uma melhoria focada."],
    ["changelog", ChangelogPage, "Changelog", "Histórico de mudanças"],
  ] as const)("renders real localized content for /%s", async (_section, Page, enHeading, ptHeading) => {
    const { unmount } = render(await Page({ params: Promise.resolve({ locale: "en" }) }));
    expect(screen.getByRole("heading", { level: 1, name: enHeading })).toBeInTheDocument();
    unmount();

    render(await Page({ params: Promise.resolve({ locale: "pt-BR" }) }));
    expect(screen.getByRole("heading", { level: 1, name: ptHeading })).toBeInTheDocument();
  });

  it("publishes real contribution paths and readable release notes", async () => {
    const { unmount } = render(await ContributePage({ params: Promise.resolve({ locale: "en" }) }));
    expect(screen.getByRole("link", { name: /open a focused issue/i })).toHaveAttribute(
      "href",
      "https://github.com/jhonatan-oliveiradev/agent-skills/issues/new",
    );
    expect(screen.getByRole("link", { name: /prepare a pull request/i })).toHaveAttribute(
      "href",
      "https://github.com/jhonatan-oliveiradev/agent-skills/blob/main/CONTRIBUTING.md",
    );
    unmount();

    render(await ChangelogPage({ params: Promise.resolve({ locale: "en" }) }));
    const currentReleaseHeading = screen.getByRole("heading", { name: "1.0.0" });
    expect(currentReleaseHeading).toBeInTheDocument();
    const currentRelease = currentReleaseHeading.closest("article");
    expect(currentRelease).not.toBeNull();
    expect(currentRelease).toHaveTextContent(/evidence-qualified.*Stable 1.0.0/i);
    expect(screen.getByRole("link", { name: /source changelog/i })).toHaveAttribute(
      "href",
      expect.stringContaining("CHANGELOG.md"),
    );
  });

  it.each([
    ["en", "Roadmap", "Proposal", "Stable", "No initiatives in this stage."],
    ["pt-BR", "Roteiro", "Proposta", "Estável", "Nenhuma iniciativa nesta etapa."],
  ] as const)("renders the evidence-backed roadmap for %s", async (locale, heading, proposal, stable, empty) => {
    const { container } = render(await RoadmapPage({ params: Promise.resolve({ locale }) }));

    expect(screen.getByRole("heading", { level: 1, name: heading })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: proposal })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: stable })).toBeInTheDocument();
    expect(screen.getAllByText(empty)).toHaveLength(6);
    expect(container.querySelectorAll("[data-program-record]")).toHaveLength(5);
  });

  it.each([
    ["en", "Use a pack when one method is not enough.", "/en/packs/frontend-product"],
    ["pt-BR", "Use um pack quando um único método não for suficiente.", "/pt-BR/packs/frontend-product"],
  ] as const)("renders the curated systems archive for %s", async (locale, heading, packHref) => {
    const { container } = render(await PacksPage({ params: Promise.resolve({ locale }) }));

    expect(screen.getByRole("heading", { level: 1, name: heading })).toBeInTheDocument();
    expect(container.querySelectorAll("[data-pack-dossier]")).toHaveLength(16);
    expect(container.querySelectorAll('[data-pack-dossier][data-status="active"]')).toHaveLength(16);
    expect(container.querySelectorAll('[data-pack-dossier][data-status="planned"]')).toHaveLength(0);
    expect(container.querySelector(`[data-pack-dossier] a[href="${packHref}"]`)).toBeInTheDocument();
    expect(container.querySelector(".pack-card")).not.toBeInTheDocument();
    expect(container.querySelectorAll("[data-pack-art]")).toHaveLength(16);
    expect(container.querySelector('[data-pack-art="social-content-studio"]')).toBeInTheDocument();
    expect(container.querySelector('[data-pack-art="cinematic-video-studio"]')).toBeInTheDocument();
    expect(container.querySelector('[data-pack-art="strata-editorial-engine"]')).toBeInTheDocument();
  });

  it.each([
    ["en", "Getting started", "Install the complete collection", "Verify the installation"],
    ["pt-BR", "Primeiros passos", "Instale a coleção completa", "Verifique a instalação"],
  ] as const)("renders the localized installation guide for %s", async (locale, heading, fullInstall, verify) => {
    render(await GettingStartedPage({ params: Promise.resolve({ locale }) }));

    expect(screen.getByRole("heading", { level: 1, name: heading })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: fullInstall })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: verify })).toBeInTheDocument();
    expect(screen.getAllByText("bash install.sh")).toHaveLength(2);
    expect(screen.getByText("./install.ps1")).toBeInTheDocument();
    expect(screen.getByText("./install.sh --skill craft-premium-motion")).toBeInTheDocument();
    expect(screen.getByText("./install.sh --pack motion")).toBeInTheDocument();
  });

  it.each([
    [
      "en",
      "Find a method for the work in front of you.",
      "Describe the work",
      "/en/skills/designing-ui-systems",
    ],
    [
      "pt-BR",
      "Encontre um método para o trabalho que você precisa resolver.",
      "Descreva o trabalho",
      "/pt-BR/skills/designing-ui-systems",
    ],
  ] as const)("renders the localized method archive for %s", async (locale, heading, searchLabel, methodHref) => {
    const { container } = render(
      <NuqsTestingAdapter>
        {await SkillsPage({ params: Promise.resolve({ locale }) })}
      </NuqsTestingAdapter>,
    );

    expect(screen.getByRole("heading", { level: 1, name: heading })).toBeInTheDocument();
    expect(screen.getByRole("searchbox", { name: searchLabel })).toBeInTheDocument();
    expect(container.querySelectorAll("[data-method-row]")).toHaveLength(85);
    expect(container.querySelector(`[data-method-row] a[href="${methodHref}"]`)).toBeInTheDocument();
    expect(container.querySelector(".skill-card")).not.toBeInTheDocument();
  });
});
