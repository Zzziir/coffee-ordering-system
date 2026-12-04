"use client";

import { useEffect, useRef } from "react";

const SEEN_KEY = "craffe-splash";
const WORD = "CRAFFÉ";

/**
 * Decides, before first paint, whether this load gets the splash: only when
 * Craffé is opened as an installed app, once per launch, and never on the
 * staff or back office screens. `?splash=1` shows it anyway, for a look in a
 * normal browser tab. The overlay is in the HTML from the start and is shown
 * by the `splash-on` class this sets, so the page never flashes first.
 */
export const SPLASH_INIT = `try{var q=new URLSearchParams(location.search).has('splash');var a=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;var w=/^\\/(admin|staff)(\\/|$)/.test(location.pathname);if(!w&&(q||(a&&!sessionStorage.getItem('${SEEN_KEY}')))){document.documentElement.classList.add('splash-on')}}catch(e){}`;

/**
 * The launch screen of the installed app: the Craffé cup fills with coffee,
 * steam curls up and the wordmark sets in, then the screen lifts away. The
 * cup tilts toward the pointer (or a dragging finger) and the steam leans with
 * it. A tap, click or key skips it. Under reduced motion it shows the finished
 * cup and fades. Motion lives in globals.css (.splash).
 */
export function SplashScreen() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    const el = ref.current;
    if (!el || !html.classList.contains("splash-on")) return;
    try {
      sessionStorage.setItem(SEEN_KEY, "1");
    } catch {}

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let left = false;
    const leave = () => {
      if (left) return;
      left = true;
      html.classList.add("splash-leaving");
      window.setTimeout(() => html.classList.remove("splash-on", "splash-leaving"), reduce ? 260 : 680);
    };
    const timer = window.setTimeout(leave, reduce ? 1300 : 2500);

    // The cup eases toward the pointer, a little behind it, like something
    // with weight. Written straight to a CSS variable: no React re-renders.
    let target = 0;
    let current = 0;
    let frame = 0;
    const tick = () => {
      current += (target - current) * 0.12;
      el.style.setProperty("--tilt", current.toFixed(3));
      frame = Math.abs(target - current) > 0.002 ? requestAnimationFrame(tick) : 0;
    };
    const onMove = (event: PointerEvent) => {
      target = Math.max(-1, Math.min(1, (event.clientX - window.innerWidth / 2) / (window.innerWidth / 2)));
      if (!frame && !reduce) frame = requestAnimationFrame(tick);
    };
    // A tap skips; a drag only tilts.
    let downX = 0;
    const onDown = (event: PointerEvent) => {
      downX = event.clientX;
    };
    const onUp = (event: PointerEvent) => {
      if (Math.abs(event.clientX - downX) < 10) leave();
    };

    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointerup", onUp);
    window.addEventListener("keydown", leave);
    return () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(frame);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointerup", onUp);
      window.removeEventListener("keydown", leave);
    };
  }, []);

  return (
    <div ref={ref} aria-hidden className="splash">
      <div className="splash-glow" />
      <div className="splash-stage">
        <div className="splash-cupwrap">
          <svg className="splash-steam" viewBox="0 0 48 22" fill="none">
            <path className="splash-wisp" d="M17 20 c-3 -4 3 -7 0 -12 c-2 -3 1 -5 0 -7" />
            <path className="splash-wisp splash-wisp-b" d="M24 20 c3 -4 -3 -7 0 -12 c2 -3 -1 -5 0 -7" />
            <path className="splash-wisp splash-wisp-c" d="M31 20 c-3 -4 3 -7 0 -12 c-2 -3 1 -5 0 -7" />
          </svg>
          <svg className="splash-cup" viewBox="0 0 48 56">
            <defs>
              <clipPath id="splash-body">
                <path d="M14 21h20l-2.2 27.5c-.15 1.9-1.7 3.5-3.6 3.5h-8.4c-1.9 0-3.45-1.6-3.6-3.5L14 21Z" />
              </clipPath>
              <linearGradient id="splash-coffee" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#d8b089" />
                <stop offset="0.22" stopColor="#9a7350" />
                <stop offset="1" stopColor="#4d3424" />
              </linearGradient>
            </defs>
            <g clipPath="url(#splash-body)">
              <rect className="splash-fill" x="12" y="21" width="24" height="32" fill="url(#splash-coffee)" />
            </g>
            <path
              d="M14 21h20l-2.2 27.5c-.15 1.9-1.7 3.5-3.6 3.5h-8.4c-1.9 0-3.45-1.6-3.6-3.5L14 21Z"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <path className="splash-lid" d="M13 12c0-3.5 4.9-6 11-6s11 2.5 11 6H13Z" fill="currentColor" />
            <rect className="splash-lid" x="21.5" y="2.5" width="5" height="4" rx="1.5" fill="currentColor" />
            <rect className="splash-lid" x="11.5" y="13.5" width="25" height="6" rx="1.5" fill="currentColor" />
          </svg>
        </div>
        <p className="splash-word wordmark">
          {[...WORD].map((letter, i) => (
            <span key={i} className="splash-letter" style={{ "--i": i } as React.CSSProperties}>
              {letter}
            </span>
          ))}
        </p>
        <p className="splash-tag">A whole latte love, in every cup.</p>
      </div>
      <p className="splash-hint">Tap to skip</p>
    </div>
  );
}
