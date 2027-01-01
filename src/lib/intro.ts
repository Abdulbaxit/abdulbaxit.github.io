import { site } from "@/content/site";

/** The coin intro plays only here: wide screens with motion allowed. */
export const INTRO_MEDIA =
  "(min-width: 768px) and (prefers-reduced-motion: no-preference)";

/** sessionStorage key, so the intro plays once per visit. Intro sets it when
 * the coin actually starts, so a skipped intro can still play on a reload. */
export const INTRO_KEY = "ab-intro";

/**
 * Classes the head script puts on <html> while the intro plays:
 * - intro-hold keeps the hero text, dock and tools strip waiting,
 * - intro-pic hides the real photo until the coin lands on its spot,
 * - intro-3d swaps the hero text entrances for 3D ones.
 */
export const INTRO_CLASSES = ["intro-hold", "intro-pic", "intro-3d"] as const;

/** Set on <html> once the Intro component has taken over. */
export const INTRO_STARTED_ATTR = "data-intro";

/** Fired when the Email me button appears, so its text ring can whirl. */
export const INTRO_CTA_EVENT = "ab:intro-cta";

/** If the Intro component has not started by then, show the page as normal. */
export const INTRO_FAILSAFE_MS = 3000;

/** Starting later than this after the page came on screen (a slow load)
 * skips the intro. A tab opened in the background waits until it is shown. */
export const INTRO_LATE_MS = 2500;

/** Timings of the coin intro, in ms from its start. */
export const COIN = {
  /** The coin lands and flips to the photo; the real photo takes over. */
  total: 3950,
  /** The ring around the photo flashes while the coin flips. */
  flash: 3500,
  /** The hero text starts its 3D entrance. */
  release: 3650,
  /** After release: the Email me button has risen in. */
  cta: 1650,
  /** Coin thickness in px (one edge layer per px). */
  thickness: 14,
} as const;

/** After release: when each part of the hero text starts, in seconds. */
export const TEXT_DELAYS = {
  letter: (i: number) => 0.3 + i * 0.075,
  rise: (i: number) => 1.05 + i * 0.13,
};

const HOME = `${site.basePath}/`;

/**
 * Runs in <head> before the page paints. On the first visit to the home page
 * (no #section in the URL, wide screen, motion allowed) it adds the intro
 * classes. If the Intro component never starts, a failsafe removes them.
 */
export const introScript = `(function(){try{var h=document.documentElement,p=location.pathname,c=${JSON.stringify(INTRO_CLASSES)};if((p===${JSON.stringify(HOME)}||p===${JSON.stringify(`${HOME}index.html`)})&&!location.hash&&matchMedia(${JSON.stringify(INTRO_MEDIA)}).matches&&!sessionStorage.getItem(${JSON.stringify(INTRO_KEY)})){h.classList.add.apply(h.classList,c);setTimeout(function(){if(!h.hasAttribute(${JSON.stringify(INTRO_STARTED_ATTR)}))h.classList.remove.apply(h.classList,c)},${INTRO_FAILSAFE_MS})}}catch(e){}})()`;

/**
 * How long the page has been on screen, in ms: since its last "visible"
 * visibility-state entry, or since it loaded where the browser has none.
 */
export function visibleFor(
  entries: readonly { name: string; startTime: number }[],
  now: number,
): number {
  let since = 0;
  for (const entry of entries) {
    if (entry.name === "visible") since = entry.startTime;
  }
  return now - since;
}

export interface CoinGeometry {
  /** Where the coin pops in: the middle of the screen. */
  fromX: number;
  fromY: number;
  /** Where it lands: the centre of the photo. */
  toX: number;
  toY: number;
  /** The photo's diameter; the coin grows to it. */
  size: number;
}

/** A Web Animations keyframe (a type alias, so it fits Keyframe). */
type Frame = {
  transform: string;
  offset: number;
  easing?: string;
  opacity?: number;
};

const at = (ms: number) => Number((ms / COIN.total).toFixed(4));
const px = (n: number) => `${n.toFixed(1)}px`;

function frame(ms: number, transform: string, easing?: string): Frame {
  return { transform, offset: at(ms), ...(easing && { easing }) };
}

/** Coin turns: [ms, rotateX, rotateY, rotateZ, easing to the next]. */
const SPIN: [number, number, number, number, string?][] = [
  [0, 0, 0, 0],
  [350, 0, 0, 0, "ease-in-out"],
  [800, 14, -32, 0, "ease-in-out"],
  [1250, 14, 26, 0, "ease-in-out"],
  [1450, 30, 12, -6, "cubic-bezier(.35,.1,.3,1)"],
  [2850, 0, 720, 0, "ease-out"],
  [3000, -8, 720, 0, "ease-in-out"],
  [3250, 0, 720, 0, "cubic-bezier(.34,1.56,.64,1)"],
  [COIN.total, 0, 900, 0],
];

/**
 * Keyframes for the coin intro. The coin pops in as a dot, grows and tilts,
 * crouches, leaps in an arc to the photo spinning twice, lands with a hop
 * and flips over to the photo side. A soft shadow follows it on the floor.
 */
export function coinFrames({ fromX, fromY, toX, toY, size }: CoinGeometry) {
  const peak = Math.min(fromY, toY) - 170;
  const half = COIN.thickness / 2;

  const x = [
    frame(0, `translateX(${px(fromX)})`),
    frame(1450, `translateX(${px(fromX)})`, "cubic-bezier(.45,0,.35,1)"),
    frame(2850, `translateX(${px(toX)})`),
    frame(COIN.total, `translateX(${px(toX)})`),
  ];

  const ys: [number, number, number, string?][] = [
    [0, fromY, 0, "cubic-bezier(.22,1.5,.36,1)"],
    [350, fromY, 0.07, "cubic-bezier(.45,0,.3,1)"],
    [1250, fromY - 10, 0.42, "ease-in-out"],
    [1450, fromY + 14, 0.39, "cubic-bezier(.2,.7,.4,1)"],
    [2150, peak, 0.72, "cubic-bezier(.6,0,.85,.45)"],
    [2850, toY, 1, "cubic-bezier(.2,.7,.4,1)"],
    [2990, toY - 18, 1, "cubic-bezier(.6,0,.85,.45)"],
    [3120, toY, 1],
    [COIN.total, toY, 1],
  ];
  const y = ys.map(([ms, top, scale, easing]) =>
    frame(ms, `translateY(${px(top)}) scale(${scale})`, easing),
  );

  const spin = SPIN.map(([ms, rx, ry, rz, easing]) =>
    frame(
      ms,
      `translateZ(${-half}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg)`,
      easing,
    ),
  );

  const shadowWidth = size * 0.9;
  const shadowHeight = size * 0.12;
  const ground0 = fromY + 0.21 * size + 46;
  const ground1 = toY + size / 2 + 22;
  const spot = (
    ms: number,
    cx: number,
    cy: number,
    scale: number,
    opacity: number,
    easing?: string,
  ): Frame => ({
    ...frame(
      ms,
      `translate(${px(cx - shadowWidth / 2)}, ${px(cy - shadowHeight / 2)}) scale(${scale})`,
      easing,
    ),
    opacity,
  });
  const shadow = [
    spot(0, fromX, ground0, 0.05, 0),
    spot(350, fromX, ground0, 0.08, 0.2),
    spot(1250, fromX, ground0, 0.42, 0.35),
    spot(1450, fromX, ground0, 0.46, 0.5, "cubic-bezier(.45,0,.35,1)"),
    spot(
      2150,
      (fromX + toX) / 2,
      (ground0 + ground1) / 2,
      0.42,
      0.1,
      "cubic-bezier(.45,0,.35,1)",
    ),
    spot(2850, toX, ground1, 1, 0.55),
    spot(2990, toX, ground1, 0.86, 0.32),
    spot(3120, toX, ground1, 1, 0.55),
    spot(COIN.total, toX, ground1, 1, 0.45),
  ];

  return { x, y, spin, shadow, shadowWidth, shadowHeight };
}
