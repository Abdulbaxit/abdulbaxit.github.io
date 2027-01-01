import { clamp, smoothstep } from "./motion";

/** How far the photo has flown to the top bar: 0 at the top, 1 once the hero is 80% scrolled. */
export function flyProgress(scrollY: number, heroHeight: number): number {
  if (heroHeight <= 0) return 0;
  return clamp(scrollY / (heroHeight * 0.8), 0, 1);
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
