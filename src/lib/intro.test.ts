import { describe, expect, it } from "vitest";
import {
  COIN,
  INTRO_CLASSES,
  INTRO_FAILSAFE_MS,
  INTRO_KEY,
  INTRO_STARTED_ATTR,
  TEXT_DELAYS,
  coinFrames,
  introScript,
  visibleFor,
} from "./intro";

interface Visit {
  hash?: string;
  seen?: boolean;
  wide?: boolean;
}

function visit(
  pathname: string,
  { hash = "", seen = false, wide = true }: Visit = {},
) {
  const classes = new Set<string>();
  const attrs = new Set<string>();
  const store = new Map<string, string>(seen ? [[INTRO_KEY, "1"]] : []);
  const timers: { fn: () => void; ms: number }[] = [];
  const classList = {
    add: (...c: string[]) => c.forEach((x) => classes.add(x)),
    remove: (...c: string[]) => c.forEach((x) => classes.delete(x)),
  };
  const document = {
    documentElement: {
      classList,
      hasAttribute: (a: string) => attrs.has(a),
    },
  };
  const sessionStorage = {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => store.set(key, value),
  };
  const matchMedia = () => ({ matches: wide });
  const setTimeout = (fn: () => void, ms: number) => timers.push({ fn, ms });

  new Function(
    "document",
    "sessionStorage",
    "location",
    "matchMedia",
    "setTimeout",
    introScript,
  )(document, sessionStorage, { pathname, hash }, matchMedia, setTimeout);

  return {
    playing: INTRO_CLASSES.every((c) => classes.has(c)),
    stored: store.has(INTRO_KEY),
    timers,
    start: () => attrs.add(INTRO_STARTED_ATTR),
    classes,
  };
}

describe("introScript", () => {
  it("plays on the first visit to the home page", () => {
    expect(visit("/").playing).toBe(true);
    expect(visit("/index.html").playing).toBe(true);
  });

  it("leaves marking the visit as seen to the intro itself", () => {
    expect(visit("/").stored).toBe(false);
  });

  it("plays once per visit", () => {
    expect(visit("/", { seen: true }).playing).toBe(false);
  });

  it("does not play on other pages, links to a section or small screens", () => {
    expect(visit("/work/gaze/").playing).toBe(false);
    expect(visit("/", { hash: "#works" }).playing).toBe(false);
    const phone = visit("/", { wide: false });
    expect(phone.playing).toBe(false);
    expect(phone.stored).toBe(false);
  });

  it("shows the page as normal if the intro never starts", () => {
    const home = visit("/");
    expect(home.timers).toHaveLength(1);
    expect(home.timers[0].ms).toBe(INTRO_FAILSAFE_MS);
    home.timers[0].fn();
    expect(home.classes.size).toBe(0);
  });

  it("keeps the intro classes once the intro has started", () => {
    const home = visit("/");
    home.start();
    home.timers[0].fn();
    expect(home.playing).toBe(true);
  });
});

describe("visibleFor", () => {
  it("counts from when the page last came on screen", () => {
    const shownLate = [
      { name: "hidden", startTime: 0 },
      { name: "visible", startTime: 1800 },
    ];
    expect(visibleFor(shownLate, 2000)).toBe(200);
    expect(visibleFor([{ name: "visible", startTime: 0 }], 900)).toBe(900);
  });

  it("counts from page load where the browser keeps no entries", () => {
    expect(visibleFor([], 1200)).toBe(1200);
  });
});

describe("coinFrames", () => {
  const geo = { fromX: 700, fromY: 400, toX: 1100, toY: 330, size: 300 };
  const f = coinFrames(geo);
  const tracks = [f.x, f.y, f.spin, f.shadow];

  it("runs every track from start to end in order", () => {
    for (const track of tracks) {
      const offsets = track.map((k) => k.offset);
      expect(offsets[0]).toBe(0);
      expect(offsets.at(-1)).toBe(1);
      offsets.slice(1).forEach((o, i) => expect(o).toBeGreaterThan(offsets[i]));
    }
  });

  it("starts as a dot in the middle of the screen", () => {
    expect(f.x[0].transform).toBe("translateX(700.0px)");
    expect(f.y[0].transform).toBe("translateY(400.0px) scale(0)");
  });

  it("lands on the photo at full size", () => {
    expect(f.x.at(-1)?.transform).toBe("translateX(1100.0px)");
    expect(f.y.at(-1)?.transform).toBe("translateY(330.0px) scale(1)");
  });

  it("ends with the photo side facing the viewer", () => {
    const last = f.spin.at(-1)?.transform ?? "";
    const turn = Number(/rotateY\((-?\d+)deg\)/.exec(last)?.[1]);
    expect(((turn % 360) + 360) % 360).toBe(180);
    expect(last).toContain(`translateZ(${-COIN.thickness / 2}px)`);
  });

  it("leaps upwards between the start and the photo", () => {
    const tops = f.y.map((k) =>
      Number(/translateY\((-?[\d.]+)px\)/.exec(k.transform)?.[1]),
    );
    expect(Math.min(...tops)).toBeLessThan(Math.min(geo.fromY, geo.toY) - 100);
  });

  it("flips before the hero text comes in", () => {
    expect(COIN.flash).toBeLessThan(COIN.release);
    expect(COIN.release).toBeLessThan(COIN.total);
    expect(TEXT_DELAYS.letter(0)).toBeLessThan(TEXT_DELAYS.rise(0));
  });
});
