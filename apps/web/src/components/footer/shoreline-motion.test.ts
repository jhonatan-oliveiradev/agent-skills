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
