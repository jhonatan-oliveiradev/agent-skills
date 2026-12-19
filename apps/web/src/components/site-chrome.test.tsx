import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const navigation = vi.hoisted(() => ({ pathname: "/en" }));

vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({
  usePathname: () => navigation.pathname,
}));

import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";
import { ThemeProvider } from "./theme-provider";

function renderHeader(locale: "en" | "pt-BR", pathname = `/${locale}`) {
  navigation.pathname = pathname;
  return render(
    <ThemeProvider attribute="class">
      <SiteHeader locale={locale} />
    </ThemeProvider>,
  );
}

describe("editorial site chrome", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it.each([
    [
      "en",
      "Open navigation",
      "Built with skills",
      "Inspect real projects, the skills used, and the evidence left after the work shipped.",
      "Roadmap",
      "Release status and individual skill maturity are tracked separately and advance only with evidence.",
      "Career Lab",
      "Build an evidence-aware developer baseline, roadmap, portfolio ledger, and market view without requiring an account or cloud sync.",
    ],
    [
      "pt-BR",
      "Abrir navegação",
      "Feito com habilidades",
      "Inspecione projetos reais, as skills usadas e as evidências que ficaram depois da entrega.",
      "Roteiro",
      "O status da release e a maturidade das skills são acompanhados separadamente e só avançam com evidência.",
      "Career Lab",
      "Construa baseline, roadmap, ledger de portfólio e visão de mercado orientados por evidências, sem exigir conta ou sincronização em nuvem.",
    ],
  ] as const)(
    "turns the %s header into a contextual studio index",
    async (
      locale,
      openLabel,
      proofLabel,
      proofContext,
      roadmapLabel,
      roadmapContext,
      careerLabLabel,
      careerLabContext,
    ) => {
      const { container } = renderHeader(locale);

      expect(container.querySelector('[data-site-chrome="publication-bar"]')).toBeInTheDocument();
      expect(screen.getByText("INDEX")).toBeInTheDocument();

      fireEvent.click(screen.getByRole("button", { name: openLabel }));
      const dialog = screen.getByRole("dialog");
      expect(dialog).toHaveAttribute("data-navigation-mode", "studio-index");
      expect(dialog).toHaveAttribute("data-viewport-contract", "desktop-100dvh");
      expect(container.querySelector('[data-navigation-transition="header-reveal"]')).toBeInTheDocument();
      expect(within(dialog).getByText("66 SKILLS")).toBeInTheDocument();
      expect(within(dialog).getByText("13 PACKS")).toBeInTheDocument();
      expect(within(dialog).getByText("1.1.0")).toBeInTheDocument();
      expect(dialog.querySelectorAll(".primary-navigation__mobile-context")).toHaveLength(7);
      expect(dialog.querySelector(".primary-navigation__eyebrow")).toHaveTextContent("INDEX / 01—07");

      const proofLink = within(dialog).getByRole("link", { name: proofLabel });
      fireEvent.mouseEnter(proofLink);
      expect(await within(dialog).findByText(proofContext)).toBeInTheDocument();

      const roadmapLink = within(dialog).getByRole("link", { name: roadmapLabel });
      fireEvent.focus(roadmapLink);
      expect(await within(dialog).findByText(roadmapContext)).toBeInTheDocument();

      const careerLabLink = within(dialog).getByRole("link", { name: careerLabLabel });
      expect(careerLabLink).toHaveAttribute("href", `/${locale}/career-lab`);
      fireEvent.focus(careerLabLink);
      expect(await within(dialog).findByText(careerLabContext)).toBeInTheDocument();
    },
  );

  it.each([
    ["en", "/en/roadmap", "Open navigation", "Roadmap", "Release status and individual skill maturity are tracked separately and advance only with evidence."],
    ["pt-BR", "/pt-BR/roadmap", "Abrir navegação", "Roteiro", "O status da release e a maturidade das skills são acompanhados separadamente e só avançam com evidência."],
    ["en", "/en/career-lab", "Open navigation", "Career Lab", "Build an evidence-aware developer baseline, roadmap, portfolio ledger, and market view without requiring an account or cloud sync."],
    ["pt-BR", "/pt-BR/career-lab", "Abrir navegação", "Career Lab", "Construa baseline, roadmap, ledger de portfólio e visão de mercado orientados por evidências, sem exigir conta ou sincronização em nuvem."],
  ] as const)("marks the current %s navigation destination without requiring hover", (locale, pathname, openLabel, currentLabel, context) => {
    renderHeader(locale, pathname);

    fireEvent.click(screen.getByRole("button", { name: openLabel }));
    const dialog = screen.getByRole("dialog");
    const currentLink = within(dialog).getByRole("link", { name: currentLabel });
    const contextualAside = dialog.querySelector<HTMLElement>(".primary-navigation__context");

    expect(currentLink).toHaveAttribute("aria-current", "page");
    expect(contextualAside).not.toBeNull();
    expect(within(contextualAside!).getByText(context)).toBeInTheDocument();
  });

  it.each([
    ["en", "Explore", "Project", "Source", "Methods"],
    ["pt-BR", "Explorar", "Projeto", "Origem", "Métodos"],
  ] as const)("keeps the %s shoreline footer navigable", (locale, explore, project, source, methodsLabel) => {
    const { container } = render(<SiteFooter locale={locale} />);

    const footer = screen.getByRole("contentinfo");
    expect(footer).toHaveAttribute("data-footer-mode", "ocean");
    expect(within(footer).getByRole("link", { name: "Agent Skills" })).toHaveAttribute("href", `/${locale}`);
    expect(within(footer).getByRole("heading", { name: explore })).toBeInTheDocument();
    expect(within(footer).getByRole("heading", { name: project })).toBeInTheDocument();
    expect(within(footer).getByRole("heading", { name: source })).toBeInTheDocument();
    expect(footer.querySelector(`a[href="/${locale}/skills"]`)).toBeInTheDocument();
    expect(footer.querySelector(`a[href="/${locale}/getting-started"]`)).toBeInTheDocument();
    expect(within(footer).getByRole("link", { name: "GitHub" })).toHaveAttribute(
      "href", "https://github.com/jhonatan-oliveiradev/agent-skills",
    );

    const collection = footer.querySelector<HTMLElement>(".ocean-footer__collection");
    expect(collection).toBeInTheDocument();
    expect(within(collection!).getByText(methodsLabel)).toBeInTheDocument();
    expect(within(collection!).getByText("66")).toBeInTheDocument();
    expect(within(collection!).getByText("13")).toBeInTheDocument();
    expect(footer).toHaveTextContent(/© \d{4} Agent Skills Studio/);
    const water = container.querySelector(".ocean-footer__water");
    expect(water).toHaveAttribute("aria-hidden", "true");
    expect(water?.querySelectorAll("defs path")).toHaveLength(5);
  });
});
