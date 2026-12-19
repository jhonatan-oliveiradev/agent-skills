import { describe, expect, it } from "vitest";
import { oceanBands, oceanPath, waveHeight } from "./ocean-waves";

describe("ocean relief", () => {
  it("starts deterministically and covers the full width and base", () => {
    const d = oceanPath(0, 0);
    expect(oceanPath(0, 0)).toBe(d);
    expect(d).toMatch(/^M0 /);
    expect(d).toMatch(/L1400 400L0 400Z$/);
    expect(d).not.toMatch(/NaN|Infinity/);
  });
  it.each([480, 1240, 4300])("draws an unclipped first crest on stage width %s", (width) => {
    for (const t of [0, 1, 9, 31]) {
      const d = oceanPath(0, t, width);
      expect(d).toMatch(new RegExp(`L${width} 400L0 400Z$`));
      const samples = Array.from({ length: 24 }, (_, i) => waveHeight(0, width * i / 23, t, width));
      expect(Math.min(...samples)).toBeGreaterThan(12);
      expect(Math.max(...samples) - Math.min(...samples)).toBeGreaterThan(30);
    }
  });
  it("evolves in time without layers crossing or leaving the stage", () => {
    for (let t = 0; t <= 60; t += .5) {
      for (let x = 0; x <= 1400; x += 20) {
        const levels = oceanBands.map((_, i) => waveHeight(i, x, t));
        expect(levels[0]).toBeGreaterThan(0);
        expect(levels.at(-1)).toBeLessThan(400);
        expect(levels.every((level, i) => i === 0 || level > levels[i - 1])).toBe(true);
      }
    }
    for (let i = 0; i < oceanBands.length; i++) expect(oceanPath(i, 3)).not.toBe(oceanPath(i, 0));
  });
});
