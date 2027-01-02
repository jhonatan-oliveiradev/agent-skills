import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { hasPackEngraving, illustratedPackSlugs, PackEngraving } from "./pack-engraving";

describe("Procedural pack engravings", () => {
  it("registers the illustrated catalog without accepting arbitrary input", () => {
    expect(hasPackEngraving("social-content-studio")).toBe(true);
    expect(hasPackEngraving("cinematic-video-studio")).toBe(true);
    expect(hasPackEngraving("strata-editorial-engine")).toBe(true);
    expect(illustratedPackSlugs).toHaveLength(16);
    expect(hasPackEngraving("frontend-product")).toBe(true);
    expect(hasPackEngraving("unknown-pack")).toBe(false);
    expect(hasPackEngraving("toString")).toBe(false);
  });
  it.each(illustratedPackSlugs)("renders distinct decorative depth plates for %s", (slug) => {
    const { container } = render(<PackEngraving slug={slug} placement="catalog" />);
    const artwork = container.querySelector("[data-pack-art]");
    expect(artwork).toHaveAttribute("aria-hidden", "true");
    expect(artwork).toHaveAttribute("data-pack-art", slug);
    const plates = artwork!.querySelectorAll("img");
    expect(plates).toHaveLength(3);
    for (const plate of plates) {
      expect(plate).toHaveAttribute("alt", "");
      expect(plate.getAttribute("src")).toContain(`/pack-engraving/${slug}/`);
      expect(plate).toHaveAttribute("loading", "lazy");
    }
  });
  it("maintains the route-art ground for hero placement", () => {
    const { container } = render(<PackEngraving slug="social-content-studio" placement="hero" />);
    expect(container.querySelector(".route-art")).toHaveAttribute("data-ground", "black");
    expect(container.querySelector(".pack-engraving--hero")).toBeInTheDocument();
  });
  it("returns no art for non-pilot packs", () => {
    const { container } = render(<PackEngraving slug="unknown-pack" placement="catalog" />);
    expect(container.firstChild).toBeNull();
  });
});
