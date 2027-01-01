import { describe, expect, it } from "vitest";
import { between, fillProgress, flyProgress, stackDepth } from "./scroll-fx";

describe("flyProgress", () => {
  it("goes from 0 at the top to 1 once most of the hero has scrolled", () => {
    expect(flyProgress(0, 800)).toBe(0);
    expect(flyProgress(320, 800)).toBeCloseTo(0.5);
    expect(flyProgress(640, 800)).toBe(1);
    expect(flyProgress(5000, 800)).toBe(1);
  });

  it("stays put if the hero has no height", () => {
    expect(flyProgress(100, 0)).toBe(0);
  });
});

describe("between", () => {
  it("eases from 0 to 1 inside the range only", () => {
    expect(between(0.4, 0.9, 0.2)).toBe(0);
    expect(between(0.4, 0.9, 0.65)).toBeCloseTo(0.5);
    expect(between(0.4, 0.9, 1)).toBe(1);
  });
});

describe("stackDepth", () => {
  const sticky = [90, 102, 114];

  it("is 0 for every card before the stack starts", () => {
    expect(stackDepth([90, 900, 1500], sticky, 800)).toEqual([0, 0, 0]);
  });

  it("counts a card fully once it has reached its sticky spot", () => {
    expect(stackDepth([90, 102, 900], sticky, 800)).toEqual([1, 0, 0]);
    expect(stackDepth([90, 102, 114], sticky, 800)).toEqual([2, 1, 0]);
  });

  it("counts a card partly while it slides in", () => {
    const [first] = stackDepth([90, 102 + 280, 1500], sticky, 800);
    expect(first).toBeCloseTo(0.5);
  });
});

describe("fillProgress", () => {
  it("fills as the heading rises up the screen", () => {
    expect(fillProgress(800, 800)).toBe(0);
    expect(fillProgress(540, 800)).toBeCloseTo(0.5);
    expect(fillProgress(280, 800)).toBe(1);
    expect(fillProgress(-50, 800)).toBe(1);
  });
});
