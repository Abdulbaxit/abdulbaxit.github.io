"use client";

import { useEffect, useRef } from "react";
import { profile } from "@/content/profile";
import { frameThrottle, prefersReducedMotion, smoothstep } from "@/lib/motion";
import { between, flyProgress } from "@/lib/scroll-fx";

const WIDE = "(min-width: 768px)";
/** The shell card's inner padding, so the bar lines up with the "ab." mark. */
const SHELL_PAD_PX = 32;

/**
 * As the hero scrolls away, the photo shrinks and flies into a small bar at
 * the top left ("ab. | photo Abdul Basit"), and flies back on the way up.
 * Wide screens with motion allowed only.
 */
export function HeroFly() {
  const barRef = useRef<HTMLDivElement>(null);
  const slotRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const bar = barRef.current;
    const slot = slotRef.current;
    const hero = bar?.closest<HTMLElement>(".hero");
    const figure = hero?.querySelector<HTMLElement>(".hero__figure");
    const stage = figure?.querySelector<HTMLElement>(".medallion-stage");
    const medallion = stage?.querySelector<HTMLElement>(".medallion");
    const shell = document
      .getElementById("main")
      ?.closest<HTMLElement>(".max-w-shell");
    if (!bar || !slot || !hero || !figure || !stage || !medallion) return;

    const wide = window.matchMedia(WIDE);

    const reset = () => {
      stage.style.transform = "";
      stage.classList.remove("is-flying");
      bar.style.opacity = "";
      bar.style.transform = "";
    };

    const update = () => {
      const p = flyProgress(window.scrollY, hero.offsetHeight);
      if (!wide.matches || prefersReducedMotion() || p <= 0) {
        reset();
        return;
      }
      const ease = smoothstep(p);
      const from = figure.getBoundingClientRect();
      const to = slot.getBoundingClientRect();
      const dx = (to.left + to.width / 2 - (from.left + from.width / 2)) * ease;
      const dy = (to.top + to.height / 2 - (from.top + from.height / 2)) * ease;
      const scale = 1 + (to.width / medallion.offsetWidth - 1) * ease;
      stage.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(${scale.toFixed(4)})`;
      stage.classList.add("is-flying");
      const show = between(0.4, 1, p);
      bar.style.opacity = show.toFixed(3);
      bar.style.transform = `translateY(${((1 - show) * -14).toFixed(1)}px)`;
    };

    const place = () => {
      if (!shell) return;
      const left = shell.getBoundingClientRect().left + SHELL_PAD_PX;
      bar.style.left = `${Math.max(12, Math.round(left))}px`;
    };

    const { schedule, cancel } = frameThrottle(update);
    const onResize = () => {
      place();
      schedule();
    };
    place();
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    wide.addEventListener("change", onResize);
    return () => {
      cancel();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", onResize);
      wide.removeEventListener("change", onResize);
      reset();
    };
  }, []);

  return (
    <div ref={barRef} className="minibar" aria-hidden="true">
      <span className="mark">
        {profile.initials}
        <span>.</span>
      </span>
      <span className="minibar__sep" />
      <span ref={slotRef} className="minibar__slot" />
      <b className="minibar__name">{profile.name}</b>
    </div>
  );
}
