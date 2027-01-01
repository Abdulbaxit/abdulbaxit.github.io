"use client";

import { useEffect, useRef } from "react";
import { profile } from "@/content/profile";
import { asset } from "@/content/site";
import {
  COIN,
  INTRO_CLASSES,
  INTRO_CTA_EVENT,
  INTRO_KEY,
  INTRO_LATE_MS,
  INTRO_STARTED_ATTR,
  TEXT_DELAYS,
  coinFrames,
  visibleFor,
} from "@/lib/intro";

const EDGES = Array.from(
  { length: COIN.thickness },
  (_, i) => i - COIN.thickness / 2 + 0.5,
);
const SCROLL_KEYS = new Set([
  " ",
  "ArrowDown",
  "ArrowUp",
  "PageDown",
  "PageUp",
  "Home",
  "End",
]);
const FLASH_MS = 1500;

/** Pending cleanup from an unmount; a remount (React dev mode) cancels it. */
let pendingClear = 0;

function edgeColor(z: number) {
  const light = 34 + (10 * Math.abs(z)) / (COIN.thickness / 2);
  return `hsl(5 58% ${light.toFixed(1)}%)`;
}

/**
 * First visit to the home page: a red "ab." coin pops in, leaps to the photo
 * spot spinning in 3D, lands and flips over to the photo. Then the hero text
 * comes in with 3D entrances. The head script (introScript) decides whether
 * it plays; without it this renders nothing visible.
 */
export function Intro() {
  const stageRef = useRef<HTMLDivElement>(null);
  const xRef = useRef<HTMLDivElement>(null);
  const yRef = useRef<HTMLDivElement>(null);
  const coinRef = useRef<HTMLDivElement>(null);
  const shadowRef = useRef<HTMLDivElement>(null);
  const skipRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    window.clearTimeout(pendingClear);
    if (!root.classList.contains("intro-hold")) return;
    root.setAttribute(INTRO_STARTED_ATTR, "");

    const clearAll = () => root.classList.remove(...INTRO_CLASSES);
    const stage = stageRef.current;
    const xEl = xRef.current;
    const yEl = yRef.current;
    const coin = coinRef.current;
    const shadow = shadowRef.current;
    const skip = skipRef.current;
    const hero = stage?.closest(".hero");
    const medallion = hero?.querySelector<HTMLElement>(".medallion");
    const tilt = hero?.querySelector<HTMLElement>(".medallion-tilt");
    if (
      !stage ||
      !xEl ||
      !yEl ||
      !coin ||
      !shadow ||
      !skip ||
      !hero ||
      !medallion
    ) {
      clearAll();
      return;
    }

    const shown = () =>
      visibleFor(
        performance.getEntriesByType("visibility-state"),
        performance.now(),
      );
    const hidden = document.visibilityState === "hidden";
    if (!hidden && shown() > INTRO_LATE_MS) {
      clearAll();
      return;
    }

    const timers: number[] = [];
    const anims: Animation[] = [];
    let released = false;
    let done = false;

    const block = (e: Event) => e.preventDefault();
    const blockKeys = (e: KeyboardEvent) => {
      if (SCROLL_KEYS.has(e.key)) e.preventDefault();
    };
    let locked = false;
    const unlock = () => {
      if (!locked) return;
      locked = false;
      window.removeEventListener("wheel", block);
      window.removeEventListener("touchmove", block);
      window.removeEventListener("keydown", blockKeys);
    };

    const release = () => {
      released = true;
      hero
        .querySelector<HTMLElement>(".callout")
        ?.style.setProperty("animation-delay", "0s");
      hero.querySelectorAll<HTMLElement>(".letter").forEach((el, i) => {
        el.style.animationDelay = `${TEXT_DELAYS.letter(i).toFixed(3)}s`;
      });
      hero.querySelectorAll<HTMLElement>(".rise").forEach((el, i) => {
        el.style.animationDelay = `${TEXT_DELAYS.rise(i).toFixed(2)}s`;
      });
      root.classList.remove("intro-hold");
      unlock();
      timers.push(
        window.setTimeout(
          () => window.dispatchEvent(new Event(INTRO_CTA_EVENT)),
          COIN.cta,
        ),
      );
    };

    const finish = () => {
      if (done) return;
      done = true;
      root.classList.remove("intro-pic");
      stage.hidden = true;
      skip.hidden = true;
      anims.forEach((a) => a.cancel());
      timers.push(
        window.setTimeout(() => tilt?.classList.remove("is-flash"), FLASH_MS),
      );
    };

    const skipNow = () => {
      if (done) return;
      timers.forEach((t) => window.clearTimeout(t));
      if (!released) {
        clearAll();
        unlock();
      }
      finish();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") skipNow();
    };

    const play = () => {
      try {
        sessionStorage.setItem(INTRO_KEY, "1");
      } catch {
        // Private mode without storage: the intro may play again, that is all.
      }

      locked = true;
      window.addEventListener("wheel", block, { passive: false });
      window.addEventListener("touchmove", block, { passive: false });
      window.addEventListener("keydown", blockKeys);
      window.scrollTo(0, 0);

      const box = medallion.getBoundingClientRect();
      const size = box.width;
      const frames = coinFrames({
        fromX: window.innerWidth / 2,
        fromY: window.innerHeight / 2,
        toX: box.left + size / 2,
        toY: box.top + size / 2,
        size,
      });
      coin.style.setProperty("--size", `${size}px`);
      shadow.style.width = `${frames.shadowWidth}px`;
      shadow.style.height = `${frames.shadowHeight}px`;
      stage.hidden = false;
      skip.hidden = false;

      const timing = { duration: COIN.total, fill: "forwards" as const };
      const spin = coin.animate(frames.spin, timing);
      anims.push(
        xEl.animate(frames.x, timing),
        yEl.animate(frames.y, timing),
        shadow.animate(frames.shadow, timing),
        spin,
      );
      timers.push(
        window.setTimeout(() => tilt?.classList.add("is-flash"), COIN.flash),
        window.setTimeout(release, COIN.release),
      );
      spin.finished.then(finish, () => {});
      skip.addEventListener("click", skipNow);
      window.addEventListener("keydown", onKey);
    };

    // Opened in a background tab: wait until it is on screen, so the coin
    // plays when someone is looking.
    const onShow = () => {
      if (document.visibilityState !== "visible") return;
      document.removeEventListener("visibilitychange", onShow);
      play();
    };
    if (hidden) document.addEventListener("visibilitychange", onShow);
    else play();

    return () => {
      document.removeEventListener("visibilitychange", onShow);
      timers.forEach((t) => window.clearTimeout(t));
      anims.forEach((a) => a.cancel());
      unlock();
      skip.removeEventListener("click", skipNow);
      window.removeEventListener("keydown", onKey);
      stage.hidden = true;
      skip.hidden = true;
      tilt?.classList.remove("is-flash");
      // Leaving the page after the intro: later visits use the plain entrances.
      if (done) root.classList.remove("intro-3d");
      else pendingClear = window.setTimeout(clearAll, 0);
    };
  }, []);

  return (
    <>
      <div ref={stageRef} className="intro-stage" hidden aria-hidden="true">
        <div ref={shadowRef} className="intro-shadow" />
        <div ref={xRef} className="intro-x">
          <div ref={yRef} className="intro-y">
            <div ref={coinRef} className="coin">
              {EDGES.map((z) => (
                <i
                  key={z}
                  className="coin__edge"
                  style={
                    {
                      "--z": z,
                      background: edgeColor(z),
                    } as React.CSSProperties
                  }
                />
              ))}
              <div className="coin__face coin__face--front">
                <span>
                  {profile.initials}
                  <em>.</em>
                </span>
              </div>
              <div className="coin__face coin__face--back">
                {profile.portrait && (
                  // eslint-disable-next-line @next/next/no-img-element -- static export, no optimizer
                  <img
                    src={asset(profile.portrait)}
                    alt=""
                    width={760}
                    height={760}
                    decoding="async"
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      <button ref={skipRef} type="button" className="intro-skip" hidden>
        Skip intro <kbd>Esc</kbd>
      </button>
    </>
  );
}
