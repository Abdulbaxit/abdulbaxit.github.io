import { describe, expect, it } from "vitest";
import {
  between,
  fillProgress,
  flyKeyframes,
  flyProgress,
  flyTransform,
  stackDepth,
  type FlyGeometry,
} from "./scroll-fx";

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

describe("flyTransform", () => {
  const geo: FlyGeometry = {
    photoX: 1100,
    photoY: 380,
    size: 300,
    inset: 16,
    slotX: 280,
    slotY: 22,
    slotSize: 38,
    heroHeight: 760,
  };
  const read = (t: string) => {
    const [x, y, scale] = t.match(/-?[\d.]+/g)!.map(Number);
    return { x, y, scale };
  };
  /** Where the photo itself (not its stage) ends up on the screen. */
  const photo = (t: string) => {
    const { x, y, scale } = read(t);
    return {
      x: x + geo.inset * scale,
      y: y + geo.inset * scale,
      size: geo.size * scale,
    };
  };

  it("keeps the photo on its spot in the page at the top", () => {
    expect(photo(flyTransform(geo, 0))).toEqual({ x: 1100, y: 380, size: 300 });
  });

  it("moves the photo up with the page as the flight starts", () => {
    const p = photo(flyTransform(geo, 10));
    expect(p.y).toBeLessThan(380);
    expect(p.y).toBeGreaterThan(369);
  });

  it("lands the photo in the slot and keeps it still after that", () => {
    const landed = flyTransform(geo, 608);
    const p = photo(landed);
    expect(p.x).toBeCloseTo(280, 1);
    expect(p.y).toBeCloseTo(22, 1);
    expect(p.size).toBeCloseTo(38, 1);
    expect(flyTransform(geo, 900)).toBe(landed);
    expect(flyTransform(geo, 5000)).toBe(landed);
  });
});

describe("flyKeyframes", () => {
  const geo: FlyGeometry = {
    photoX: 1100,
    photoY: 380,
    size: 300,
    inset: 16,
    slotX: 280,
    slotY: 22,
    slotSize: 38,
    heroHeight: 760,
  };

  it("samples the flight from the top of the page to the bottom", () => {
    const frames = flyKeyframes(geo, 6000, 8);
    const offsets = frames.map((f) => f.offset as number);
    expect(offsets[0]).toBe(0);
    expect(offsets.at(-1)).toBe(1);
    offsets.slice(1).forEach((o, i) => expect(o).toBeGreaterThan(offsets[i]));
    expect(frames).toHaveLength(10);
    expect(frames[4].transform).toBe(flyTransform(geo, 304));
    expect(frames.at(-1)!.transform).toBe(frames.at(-2)!.transform);
  });

  it("stops where a short page stops", () => {
    const frames = flyKeyframes(geo, 400, 8);
    expect(frames).toHaveLength(9);
    expect(frames.at(-1)).toEqual({
      offset: 1,
      transform: flyTransform(geo, 400),
    });
  });

  it("holds still on a page that cannot scroll", () => {
    const frames = flyKeyframes(geo, 0);
    expect(frames.map((f) => f.transform)).toEqual([
      flyTransform(geo, 0),
      flyTransform(geo, 0),
    ]);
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
