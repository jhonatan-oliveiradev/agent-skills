import { expect, it } from "vitest";
import { lensAlpha } from "./lens";

it("reveals within the pointer radius and leaves the surroundings untouched", () => {
  expect(lensAlpha(0, 0, 12, 12, 100)).toBe(255);
  expect(lensAlpha(100, 0, 12, 12, 100)).toBe(0);
  expect(lensAlpha(0, 0, 12, 12, 0)).toBe(0);
});

it("uses a stable screen-aligned ordered dither around the edge", () => {
  const band = Array.from({ length: 16 }, (_, i) => lensAlpha(82, 0, (i % 4) * 2, (i >> 2) * 2, 100));
  expect(new Set(band)).toEqual(new Set([0, 255]));
  expect(band.filter(Boolean)).toHaveLength(8);
  expect(lensAlpha(82, 0, 8, 0, 100)).toEqual(band[0]);
});
