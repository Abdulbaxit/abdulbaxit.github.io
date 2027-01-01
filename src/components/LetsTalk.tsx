"use client";

import { useEffect, useRef } from "react";
import { frameThrottle, prefersReducedMotion } from "@/lib/motion";
import { fillProgress } from "@/lib/scroll-fx";

/**
 * A big "Let's talk." that fills with red, left to right, as it scrolls up
 * the screen. Without JavaScript or with reduced motion it is simply red.
 */
export function LetsTalk() {
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const title = ref.current;
    if (!title || prefersReducedMotion()) return;

    const update = () => {
      const p = fillProgress(
        title.getBoundingClientRect().top,
        window.innerHeight,
      );
      title.style.backgroundPosition = `${(100 - p * 100).toFixed(2)}% 0`;
    };
    const { schedule, cancel } = frameThrottle(update);

    title.classList.add("is-filling");
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    return () => {
      cancel();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      title.classList.remove("is-filling");
      title.style.backgroundPosition = "";
    };
  }, []);

  return (
    <div className="lets">
      <h2 ref={ref} className="lets__title">
        Let&rsquo;s talk.
      </h2>
      <p className="lets__sub">Have a role or a project in mind?</p>
    </div>
  );
}
