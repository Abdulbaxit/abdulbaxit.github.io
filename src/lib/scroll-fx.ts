import { clamp, smoothstep } from "./motion";

/** The photo lands in the top bar once this share of the hero has scrolled. */
const FLY_SHARE = 0.8;

/** How far the photo has flown to the top bar: 0 at the top, 1 once the hero is 80% scrolled. */
export function flyProgress(scrollY: number, heroHeight: number): number {
  if (heroHeight <= 0) return 0;
  return clamp(scrollY / (heroHeight * FLY_SHARE), 0, 1);
}

/** Where the photo starts and lands when it flies to the top bar. */
export interface FlyGeometry {
  /** The photo's top-left on the page (document coordinates) and its diameter. */
  photoX: number;
  photoY: number;
  size: number;
  /** The gap between the photo's stage box and the photo itself. */
  inset: number;
  /** The slot in the top bar: top-left on the screen and diameter. */
  slotX: number;
  slotY: number;
  slotSize: number;
  heroHeight: number;
}

/**
 * The photo stage's transform at a scroll position. The stage is fixed to the
 * screen (transform origin top left), so once the photo has landed this no
 * longer changes with the scroll and the photo stays still in the bar.
 */
export function flyTransform(g: FlyGeometry, scrollY: number): string {
  const e = smoothstep(flyProgress(scrollY, g.heroHeight));
  const scale = 1 + (g.slotSize / g.size - 1) * e;
  const fromY = g.photoY - scrollY;
  const x = g.photoX + (g.slotX - g.photoX) * e - g.inset * scale;
  const y = fromY + (g.slotY - fromY) * e - g.inset * scale;
  return `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) scale(${scale.toFixed(4)})`;
}

/**
 * flyTransform sampled along the flight as keyframes over the whole page
 * scroll (0 to maxScroll), for a ScrollTimeline: the browser then moves the
 * photo in step with the scroll itself instead of a frame behind it.
 */
export function flyKeyframes(
  g: FlyGeometry,
  maxScroll: number,
  samples = 48,
): Keyframe[] {
  const end = Math.min(g.heroHeight * FLY_SHARE, maxScroll);
  if (end <= 0) {
    const still = flyTransform(g, 0);
    return [
      { offset: 0, transform: still },
      { offset: 1, transform: still },
    ];
  }
  const frames: Keyframe[] = Array.from({ length: samples + 1 }, (_, i) => {
    const y = (end * i) / samples;
    return { offset: y / maxScroll, transform: flyTransform(g, y) };
  });
  if (end < maxScroll) {
    frames.push({ offset: 1, transform: flyTransform(g, maxScroll) });
  }
  return frames;
}

/** Eases from 0 to 1 while `t` goes from `from` to `to`. */
export function between(from: number, to: number, t: number): number {
  return smoothstep(clamp((t - from) / (to - from), 0, 1));
}

/**
 * How many cards lie on top of each card in the stack (fractions while one
 * slides in). A card counts fully once its top reaches its sticky spot, and
 * starts counting when it is 70% of the screen below that spot.
 */
export function stackDepth(
  tops: number[],
  stickyTops: number[],
  viewport: number,
): number[] {
  const reach = viewport * 0.7;
  const covering = tops.map((top, j) =>
    clamp(1 - (top - (stickyTops[j] ?? 0)) / reach, 0, 1),
  );
  return tops.map((_, i) =>
    covering.slice(i + 1).reduce((sum, c) => sum + c, 0),
  );
}

/** How much of the heading is filled: 0 as it enters the screen, 1 at 35% from the top. */
export function fillProgress(top: number, viewport: number): number {
  if (viewport <= 0) return 1;
  return clamp((viewport - top) / (viewport * 0.65), 0, 1);
}
