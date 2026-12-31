import { describe, expect, it } from "vitest";
import { offsetForStep, stepAt } from "./scroll-steps";

describe("scroll steps", () => {
  it("splits a held scene evenly and stays inside the available steps", () => {
    expect([-0.2, 0, 0.34, 0.67, 1, 1.4].map((progress) => stepAt(progress, 3))).toEqual([0, 0, 1, 2, 2, 2]);
  });

  it("sends every step to an offset that reads back as the same step", () => {
    for (const index of [0, 1, 2]) {
      const offset = offsetForStep(index, 3, 1200, 3300);
      expect(stepAt((offset - 1200) / 2100, 3)).toBe(index);
    }
  });
});
