"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { frameThrottle, prefersReducedMotion } from "@/lib/motion";
import { stackDepth } from "@/lib/scroll-fx";

const SHRINK_PER_CARD = 0.045;
const DIM_PER_CARD = 0.035;

/**
 * The project cards stick near the top one after another, so each new card
 * slides up over the last. Cards underneath shrink and dim a little for each
 * card on top of them.
 */
export function StackList({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const list = ref.current;
    if (!list || prefersReducedMotion()) return;
    const cards = Array.from(
      list.querySelectorAll<HTMLElement>(":scope > .stack-card"),
    );
    if (cards.length < 2) return;

    let sticky: number[] = [];
    const measure = () => {
      sticky = cards.map((c) => parseFloat(getComputedStyle(c).top) || 0);
    };
    const reset = () =>
      cards.forEach((c) => {
        c.style.transform = "";
        c.style.filter = "";
      });

    const update = () => {
      if (getComputedStyle(cards[0]).position !== "sticky") {
        reset();
        return;
      }
      const tops = cards.map((c) => c.getBoundingClientRect().top);
      stackDepth(tops, sticky, window.innerHeight).forEach((depth, i) => {
        const card = cards[i];
        card.style.transform = depth
          ? `scale(${(1 - SHRINK_PER_CARD * depth).toFixed(4)})`
          : "";
        card.style.filter = depth
          ? `brightness(${(1 - DIM_PER_CARD * depth).toFixed(3)})`
          : "";
      });
    };

    const { schedule, cancel } = frameThrottle(update);
    const onResize = () => {
      measure();
      schedule();
    };
    measure();
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      cancel();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", onResize);
      reset();
    };
  }, []);

  return (
    <div ref={ref} className="stack">
      {children}
    </div>
  );
}
