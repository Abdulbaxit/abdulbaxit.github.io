"use client";

import { useEffect, useRef } from "react";
import { profile } from "@/content/profile";
import { frameThrottle } from "@/lib/motion";
import {
  between,
  flyKeyframes,
  flyProgress,
  flyTransform,
  type FlyGeometry,
} from "@/lib/scroll-fx";

const FLY_MEDIA =
  "(min-width: 768px) and (prefers-reduced-motion: no-preference)";
/** The shell card's inner padding, so the bar lines up with the "ab." mark. */
const SHELL_PAD_PX = 32;

type ScrollTimelineCtor = new (options: {
  source: Element;
  axis?: "block" | "inline";
}) => AnimationTimeline;

/**
 * As the hero scrolls away, the photo shrinks and flies into a small bar at
 * the top left ("ab. | photo Abdul Basit"), and flies back on the way up.
 * Wide screens with motion allowed only.
 *
 * The photo's stage is fixed to the screen while this runs, and where the
 * browser supports it a ScrollTimeline moves it in step with the scroll, so
 * it never trails a frame behind the page. Once landed it stays still.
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

    const root = document.documentElement;
    const media = window.matchMedia(FLY_MEDIA);
    const Timeline = (window as { ScrollTimeline?: ScrollTimelineCtor })
      .ScrollTimeline;
    let geo: FlyGeometry | null = null;
    let anim: Animation | null = null;

    const measure = (): FlyGeometry => {
      if (shell) {
        const left = shell.getBoundingClientRect().left + SHELL_PAD_PX;
        bar.style.left = `${Math.max(12, Math.round(left))}px`;
      }
      // The figure keeps the stage's height and the stage sits centred at its
      // top, so the photo's spot in the page is known while the stage is fixed.
      figure.style.height = `${stage.offsetHeight}px`;
      const fig = figure.getBoundingClientRect();
      const inset = (stage.offsetWidth - medallion.offsetWidth) / 2;
      const lift = bar.style.transform;
      bar.style.transform = "none";
      const to = slot.getBoundingClientRect();
      bar.style.transform = lift;
      return {
        photoX: fig.left + (fig.width - stage.offsetWidth) / 2 + inset,
        photoY: fig.top + window.scrollY + inset,
        size: medallion.offsetWidth,
        inset,
        slotX: to.left,
        slotY: to.top,
        slotSize: to.width,
        heroHeight: hero.offsetHeight,
      };
    };

    const update = () => {
      if (!geo) return;
      if (!anim) stage.style.transform = flyTransform(geo, window.scrollY);
      const show = between(0.4, 1, flyProgress(window.scrollY, geo.heroHeight));
      bar.style.opacity = show.toFixed(3);
      bar.style.transform = `translateY(${((1 - show) * -14).toFixed(1)}px)`;
    };

    const stop = () => {
      anim?.cancel();
      anim = null;
      geo = null;
      stage.classList.remove("is-flying");
      stage.style.transform = "";
      figure.style.height = "";
      bar.style.opacity = "";
      bar.style.transform = "";
    };

    const start = () => {
      if (!media.matches) {
        stop();
        return;
      }
      geo = measure();
      anim?.cancel();
      anim = null;
      stage.classList.add("is-flying");
      // Placed at once: the timeline animation only takes over a frame later,
      // and the intro measures the photo right after this runs.
      stage.style.transform = flyTransform(geo, window.scrollY);
      if (Timeline) {
        anim = stage.animate(
          flyKeyframes(geo, root.scrollHeight - window.innerHeight),
          {
            timeline: new Timeline({ source: root, axis: "block" }),
            fill: "both",
          },
        );
      }
      update();
    };

    const scroll = frameThrottle(update);
    const rebuild = frameThrottle(start);
    const sizes = new ResizeObserver(rebuild.schedule);
    sizes.observe(root);
    sizes.observe(hero);
    window.addEventListener("scroll", scroll.schedule, { passive: true });
    window.addEventListener("resize", rebuild.schedule, { passive: true });
    media.addEventListener("change", rebuild.schedule);
    start();
    return () => {
      scroll.cancel();
      rebuild.cancel();
      sizes.disconnect();
      window.removeEventListener("scroll", scroll.schedule);
      window.removeEventListener("resize", rebuild.schedule);
      media.removeEventListener("change", rebuild.schedule);
      stop();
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
