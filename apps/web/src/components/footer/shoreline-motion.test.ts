import { describe, expect, it } from "vitest";
import { inkRipple, stepParallax } from "./shoreline-motion";

describe("shoreline motion", () => {
  it("moves plates against the pointer in whole pixels, nearer plates further", () => {
    expect(stepParallax(.5, 14)).toBe(-7);
    expect(stepParallax(-.33, 46)).toBe(15);
    expect(Object.is(stepParallax(0, 46), 0)).toBe(true);
  });

  it("draws whole-pixel strokes and ends with its life", () => {
    const ripple = { x: 100.4, y: 60.7, born: 1000 };
    const strokes = inkRipple(ripple, 1500);
    expect(strokes.length).toBeGreaterThan(4);
    expect(strokes.flat().every(Number.isInteger)).toBe(true);
    expect(inkRipple(ripple, 2900)).toEqual([]);
    expect(inkRipple(ripple, 900)).toEqual([]);
  });
});

import { clipWaterStrokes, isWaterPoint } from "./shoreline-motion";

describe("water occlusion", () => {
  const cliff = { x: 10, y: 2, rows: [[0, 5], [0, 5], [2, 4]] as const };
  const layers = [cliff];
  it("rejects land and points outside the sea", () => {
    expect(isWaterPoint(11, 2, 40, 20, layers)).toBe(false);
    expect(isWaterPoint(11, 4, 40, 20, layers)).toBe(true);
    expect(isWaterPoint(9, -1, 40, 20, layers)).toBe(false);
    expect(isWaterPoint(40, 9, 40, 20, layers)).toBe(false);
  });
  it("subtracts land from both sides of a ripple, and clips canvas edges", () => {
    expect(clipWaterStrokes([[8, 2, 10], [-2, 8, 4], [21, -1, 4], [38, 8, 6]], 40, 20, layers))
      .toEqual([[8, 2, 2],[15, 2, 3],[0, 8, 2],[38, 8, 2]]);
  });
});
