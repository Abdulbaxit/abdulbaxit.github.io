"use client";

import { useEffect, useId, useRef, useState } from "react";
import { profile } from "@/content/profile";
import { INTRO_CTA_EVENT } from "@/lib/intro";
import { prefersReducedMotion } from "@/lib/motion";

const COPIED_MS = 2000;

/** Turning speeds of the text ring, in degrees per second. */
const RING_IDLE = 14;
const RING_HOVER = 75;
const RING_WHIRL = 540;
const RING_EASE = 0.06;
const RING_TEXT = "EMAIL ME · SAY HI · EMAIL ME · SAY HI · ";

export function ContactDisc() {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const discRef = useRef<HTMLButtonElement>(null);
  const ringRef = useRef<SVGSVGElement>(null);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const ringPath = `ring-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;

  useEffect(() => {
    const ring = ringRef.current;
    const wrap = ring?.parentElement;
    if (!ring || !wrap || prefersReducedMotion()) return;

    let angle = 0;
    let speed = RING_IDLE;
    let target = RING_IDLE;
    let last = 0;
    let frame = 0;

    const tick = (now: number) => {
      const dt = last ? Math.min(50, now - last) : 16;
      last = now;
      speed += (target - speed) * RING_EASE;
      angle = (angle + (speed * dt) / 1000) % 360;
      ring.style.transform = `rotate(${angle.toFixed(2)}deg)`;
      frame = requestAnimationFrame(tick);
    };
    const start = () => {
      if (frame) return;
      last = 0;
      frame = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };

    const onEnter = () => (target = RING_HOVER);
    const onLeave = () => (target = RING_IDLE);
    const onIntro = () => (speed = RING_WHIRL);
    const seen = new IntersectionObserver(([entry]) =>
      entry?.isIntersecting ? start() : stop(),
    );

    seen.observe(wrap);
    wrap.addEventListener("pointerenter", onEnter);
    wrap.addEventListener("pointerleave", onLeave);
    window.addEventListener(INTRO_CTA_EVENT, onIntro);
    return () => {
      stop();
      seen.disconnect();
      wrap.removeEventListener("pointerenter", onEnter);
      wrap.removeEventListener("pointerleave", onLeave);
      window.removeEventListener(INTRO_CTA_EVENT, onIntro);
      ring.style.transform = "";
    };
  }, []);

  function mailto(subject: string, body: string) {
    const q = `subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    return `mailto:${profile.email}?${q}`;
  }

  function gmail(subject: string, body: string) {
    const q = new URLSearchParams({
      view: "cm",
      fs: "1",
      to: profile.email,
      su: subject,
      body,
    });
    return `https://mail.google.com/mail/?${q.toString()}`;
  }

  useEffect(() => {
    if (!open) return;
    const disc = discRef.current;

    const focusFrame = requestAnimationFrame(() => {
      panelRef.current?.querySelector<HTMLElement>("a, button")?.focus();
    });

    function onPointerDown(e: PointerEvent) {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        disc?.focus();
      }
    }

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      cancelAnimationFrame(focusFrame);
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  useEffect(() => {
    return () => {
      if (copyTimer.current) clearTimeout(copyTimer.current);
    };
  }, []);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(profile.email);
    } catch {
      const range = document.createRange();
      const node = panelRef.current?.querySelector(".contact__address");
      if (node) {
        range.selectNodeContents(node);
        const sel = window.getSelection();
        sel?.removeAllRanges();
        sel?.addRange(range);
      }
      return;
    }
    setCopied(true);
    if (copyTimer.current) clearTimeout(copyTimer.current);
    copyTimer.current = setTimeout(() => setCopied(false), COPIED_MS);
  }

  return (
    <div className="contact" ref={wrapRef}>
      <div className="talk-wrapper" data-magnetic="0.45">
        <svg
          ref={ringRef}
          className="talk-ring"
          viewBox="0 0 204 204"
          aria-hidden="true"
          focusable="false"
        >
          <defs>
            <path
              id={ringPath}
              d="M102,102 m-88,0 a88,88 0 1,1 176,0 a88,88 0 1,1 -176,0"
            />
          </defs>
          <text>
            <textPath
              href={`#${ringPath}`}
              textLength="548"
              lengthAdjust="spacing"
            >
              {RING_TEXT}
            </textPath>
          </text>
        </svg>
        <button
          ref={discRef}
          type="button"
          className="talk"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="contact-panel"
        >
          <span className="talk__text">
            <span>Email</span> <span className="talk__l2">me</span>
          </span>
        </button>
        <div className="talk-pulse" aria-hidden="true" />
      </div>

      <div
        id="contact-panel"
        ref={panelRef}
        className={open ? "contact__panel is-open" : "contact__panel"}
        inert={!open}
      >
        <p className="contact__prompt">What&rsquo;s this about?</p>

        <ul className="contact__reasons">
          {profile.contactReasons.map((reason) => (
            <li key={reason.label}>
              <a
                className="contact__reason"
                href={gmail(reason.subject, reason.body)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOpen(false)}
              >
                {reason.label}
                <span aria-hidden="true">→</span>
              </a>
            </li>
          ))}
        </ul>

        <div className="contact__alt">
          <a
            className="contact__alt-link"
            href={mailto(
              profile.contactReasons[0]?.subject ?? "Hello",
              profile.contactReasons[0]?.body ?? "",
            )}
            onClick={() => setOpen(false)}
          >
            use my own mail app
          </a>

          <button type="button" className="contact__copy" onClick={copyEmail}>
            <span className="contact__address">{profile.email}</span>
            <span className="contact__copy-state">
              {copied ? "copied ✓" : "copy"}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
