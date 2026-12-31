import { describe, expect, it, vi } from "vitest";

const created = vi.hoisted(() => ({ isActive: undefined as boolean | undefined, onToggle: (() => {}) as (self: { isActive: boolean }) => void }));

vi.mock("gsap/ScrollTrigger", () => ({
  ScrollTrigger: {
    create: (vars: { onToggle: typeof created.onToggle }) => {
      created.onToggle = vars.onToggle;
      return { isActive: created.isActive };
    },
  },
}));

import { goLive } from "./scenes";

describe("goLive", () => {
  it("keeps the next scene hidden before ScrollTrigger has measured the page", () => {
    created.isActive = undefined;
    const section = document.createElement("section");
    goLive(section);
    expect(section.hasAttribute("data-live")).toBe(false);
    created.onToggle({ isActive: true });
    expect(section.hasAttribute("data-live")).toBe(true);
    created.onToggle({ isActive: false });
    expect(section.hasAttribute("data-live")).toBe(false);
  });

  it("shows the scene at once when the page opens past its start", () => {
    created.isActive = true;
    const section = document.createElement("section");
    goLive(section);
    expect(section.hasAttribute("data-live")).toBe(true);
  });
});
