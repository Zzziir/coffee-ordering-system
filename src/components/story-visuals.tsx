"use client";

import { useEffect, useRef } from "react";

/**
 * Small moving pictures for the Our Story values: an espresso being pulled,
 * latte art being poured, and the shop on its street. Drawn in SVG with the
 * page's own colours (currentColor and the coffee token), so they sit on the
 * dark band in either theme. Each starts once it scrolls into view, then
 * keeps a calm loop; under reduced motion they show their finished picture.
 * The motion lives in globals.css (.story-visual).
 */

export type StoryVisualKind = "pulled" | "poured" | "neighbourhood";

export function StoryVisual({ kind }: { kind: StoryVisualKind }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        el.setAttribute("data-inview", "");
        observer.disconnect();
      },
      { threshold: 0.35 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} aria-hidden className="story-visual">
      {kind === "pulled" ? <Pulled /> : kind === "poured" ? <Poured /> : <Neighbourhood />}
    </div>
  );
}

/** An espresso pulled into a cup: two thin streams, the cup filling, steam. */
function Pulled() {
  return (
    <svg viewBox="0 0 160 120" className="size-full">
      <defs>
        <clipPath id="sv-cup-inside">
          <path d="M58 72 h44 v16 a14 14 0 0 1 -14 14 h-16 a14 14 0 0 1 -14 -14 z" />
        </clipPath>
        <linearGradient id="sv-espresso" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d9b48a" />
          <stop offset="0.18" stopColor="var(--color-coffee)" />
          <stop offset="1" stopColor="#4a3423" />
        </linearGradient>
      </defs>
      {/* group head and spout */}
      <rect x="46" y="4" width="68" height="14" rx="5" fill="currentColor" opacity="0.22" />
      <rect x="72" y="18" width="16" height="9" rx="3" fill="currentColor" opacity="0.32" />
      {/* the two streams */}
      <line className="sv-stream" x1="77" y1="27" x2="77" y2="86" stroke="var(--color-coffee)" strokeWidth="2.6" strokeLinecap="round" />
      <line className="sv-stream sv-stream-b" x1="83" y1="27" x2="83" y2="86" stroke="var(--color-coffee)" strokeWidth="2.6" strokeLinecap="round" />
      {/* the cup filling */}
      <g clipPath="url(#sv-cup-inside)">
        <rect className="sv-fill" x="56" y="72" width="48" height="32" fill="url(#sv-espresso)" />
      </g>
      <path d="M56 70 h48 v18 a16 16 0 0 1 -16 16 h-16 a16 16 0 0 1 -16 -16 z" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M104 76 h5 a7 7 0 0 1 0 14 h-5" fill="none" stroke="currentColor" strokeWidth="2.5" />
      <ellipse cx="80" cy="108" rx="34" ry="4" fill="currentColor" opacity="0.14" />
      {/* steam */}
      <path className="sv-steam" d="M64 64 c-4 -5 4 -9 0 -15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path className="sv-steam sv-steam-b" d="M96 64 c4 -5 -4 -9 0 -15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/** Latte art, seen from above: a pitcher tips and a heart is poured. */
function Poured() {
  return (
    <svg viewBox="0 0 160 120" className="size-full">
      <circle cx="80" cy="66" r="46" fill="currentColor" opacity="0.08" />
      <rect x="112" y="59" width="16" height="13" rx="6.5" fill="none" stroke="currentColor" strokeWidth="2.5" />
      <circle cx="80" cy="66" r="36" fill="none" stroke="currentColor" strokeWidth="2.5" />
      <circle cx="80" cy="66" r="31" fill="var(--color-coffee)" />
      {/* the heart, drawn then filled */}
      <path
        className="sv-heart"
        pathLength={1}
        d="M80 86 C 61 73, 62 54, 72 53 C 77 52.5, 80 56, 80 60 C 80 56, 83 52.5, 88 53 C 98 54, 99 73, 80 86 Z"
        fill="#f3e6d3"
        stroke="#f3e6d3"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {/* milk pitcher, tipping in from the top left */}
      <g className="sv-pitcher">
        <path d="M30 10 h22 l-3 24 h-16 z" fill="currentColor" opacity="0.3" />
        <path d="M52 12 l9 5 l-9 2 z" fill="currentColor" opacity="0.3" />
        <line className="sv-pour" x1="60" y1="19" x2="76" y2="56" stroke="#f3e6d3" strokeWidth="2.4" strokeLinecap="round" />
      </g>
    </svg>
  );
}

/** The shop on its street: windows light up, warmth rings out, a heart floats. */
function Neighbourhood() {
  return (
    <svg viewBox="0 0 160 120" className="size-full">
      {/* warmth from the shop */}
      <circle className="sv-ring" cx="80" cy="82" r="18" fill="none" stroke="var(--color-coffee)" strokeWidth="2" />
      <circle className="sv-ring sv-ring-b" cx="80" cy="82" r="18" fill="none" stroke="var(--color-coffee)" strokeWidth="2" />
      <line x1="8" y1="102" x2="152" y2="102" stroke="currentColor" strokeWidth="2" opacity="0.3" strokeLinecap="round" />
      {/* neighbours */}
      <path d="M14 102 V76 l15 -13 l15 13 V102 Z" fill="currentColor" opacity="0.12" />
      <rect className="sv-window" x="24" y="80" width="10" height="9" rx="1.5" />
      <path d="M116 102 V72 l16 -14 l16 14 V102 Z" fill="currentColor" opacity="0.12" />
      <rect className="sv-window sv-window-b" x="127" y="77" width="10" height="9" rx="1.5" />
      {/* the shop */}
      <rect x="56" y="64" width="48" height="38" rx="3" fill="currentColor" opacity="0.18" />
      <path d="M52 56 h56 v8 a4 4 0 0 1 -7 2.6 a4 4 0 0 1 -7 0 a4 4 0 0 1 -7 0 a4 4 0 0 1 -7 0 a4 4 0 0 1 -7 0 a4 4 0 0 1 -7 0 a4 4 0 0 1 -7 0 a4 4 0 0 1 -7 -2.6 z" fill="var(--color-coffee)" />
      <rect className="sv-window sv-window-c" x="62" y="72" width="16" height="12" rx="2" />
      <rect x="84" y="74" width="14" height="28" rx="2" fill="currentColor" opacity="0.3" />
      <text x="80" y="52" textAnchor="middle" fontSize="7.5" fontWeight="700" letterSpacing="1.6" fill="currentColor" opacity="0.7">
        CRAFFÉ
      </text>
      {/* a heart floating up */}
      <path className="sv-float" d="M80 36 C 73 31, 74 24, 77.5 24 C 79 24, 80 25.5, 80 27 C 80 25.5, 81 24, 82.5 24 C 86 24, 87 31, 80 36 Z" fill="var(--color-coffee)" />
    </svg>
  );
}
