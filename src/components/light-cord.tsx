"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { animate, motion, useMotionValue, useReducedMotion } from "motion/react";
import { clsx } from "@/lib/clsx";
import { haptic } from "@/lib/haptics";
import { playSwitchClick } from "@/lib/switch-click";
import { flipTheme, useIsDark } from "@/lib/theme";

/** How far past its resting place the bead must go before letting go flips the lights. */
const PULL_TO_SWITCH = 26;
/** Past this the cord stretches less and less, like a real one near its end. */
const FULL_PULL = 64;
/** Steepest lean the cord takes when tugged sideways. */
const MAX_SWING = 28;
/** The bead's own size: an egg, a little longer than it is wide. */
const BEAD = { width: 16, height: 22 };
/** The button around the bead, big enough for a thumb. */
const HIT = 44;
/** A short cord rests its bead this far below the top of the switch's slot. */
const SHORT_DROP = 9;
/** A long cord rests its bead this far above the bottom of its header, so at
    rest it never covers anything on the page (the menu's chips, say). */
const LONG_GAP = 6;
/** Holding the bead this long without pulling, or hovering it with a mouse, brings up "Pull me!". */
const HINT_AFTER_HOLD = 600;
const HINT_AFTER_HOVER = 800;
/** Once a visit, the cord sways a little on its own, to say it can be pulled. */
const HINT_KEY = "craffe-cord-hint";

/**
 * The light switch: a cord that hangs from the top edge of the screen with a
 * bead on the end. Pull the bead down and let go, and the lights flip, the new
 * theme spreading out from the bead. The cord follows the finger one to one,
 * leans when tugged sideways, springs back and swings to rest.
 *
 * It takes the slot the old theme button had in each header; the cord itself
 * reaches up from there to the top of the header it sits in (or the nearest
 * [data-cord-ceiling]). `long` lets the bead hang below the header, where
 * there's room; `short` keeps it inside the header row, for work screens where
 * nothing may be covered. A tap, Enter or Space gives the cord a tug for you.
 */
export function LightCord({
  length = "long",
  onPhoto = false,
  className,
}: {
  length?: "long" | "short";
  /** Over a photo: a light cord, so it shows against the dark shade. */
  onPhoto?: boolean;
  className?: string;
}) {
  const slotRef = useRef<HTMLSpanElement>(null);
  const lineRef = useRef<HTMLSpanElement>(null);
  const beadRef = useRef<HTMLButtonElement>(null);
  const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const hintTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [hint, setHint] = useState(false);
  const isDark = useIsDark();
  const reduce = useReducedMotion();

  // From the top of the header down to the top of this slot.
  const [rise, setRise] = useState(12);
  const [ceilingHeight, setCeilingHeight] = useState(64);
  const base =
    length === "long"
      ? Math.max(rise + SHORT_DROP, ceilingHeight - BEAD.height - LONG_GAP)
      : rise + SHORT_DROP;
  const pull = useMotionValue(0);
  const swing = useMotionValue(0);

  useLayoutEffect(() => {
    const slot = slotRef.current;
    const ceiling = slot?.closest<HTMLElement>("[data-cord-ceiling], header");
    if (!slot || !ceiling) return;
    const measure = () => {
      const offset = slot.getBoundingClientRect().top - ceiling.getBoundingClientRect().top;
      // A hidden copy (the other layout) measures nothing; keep the default.
      if (!slot.offsetParent) return;
      setRise(Math.max(0, Math.round(offset)));
      setCeilingHeight(Math.round(ceiling.getBoundingClientRect().height));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(ceiling);
    return () => observer.disconnect();
  }, []);

  // The cord stretches with the pull. Written straight to the element, so a
  // drag never re-renders React.
  useEffect(() => {
    const paint = (extra: number) => {
      if (lineRef.current) lineRef.current.style.height = `${base + extra}px`;
    };
    paint(pull.get());
    return pull.on("change", paint);
  }, [base, pull]);

  useEffect(() => {
    if (reduce || length !== "long") return;
    try {
      if (sessionStorage.getItem(HINT_KEY)) return;
      sessionStorage.setItem(HINT_KEY, "1");
    } catch {
      return;
    }
    const timer = setTimeout(() => {
      animate(swing, 0, { type: "spring", velocity: 70, stiffness: 60, damping: 3.5 });
    }, 900);
    return () => clearTimeout(timer);
  }, [length, reduce, swing]);

  // "Pull me!" for anyone who presses and waits, or hovers and wonders.
  const hintLater = (delay: number) => {
    clearTimeout(hintTimer.current);
    hintTimer.current = setTimeout(() => setHint(true), delay);
  };
  const hideHint = () => {
    clearTimeout(hintTimer.current);
    setHint(false);
  };
  useEffect(() => () => clearTimeout(hintTimer.current), []);

  const settle = (flipped: boolean) => {
    if (reduce) {
      pull.set(0);
      swing.set(0);
      return;
    }
    // Back up with a little recoil, then a sway that dies away. A straight
    // pull still swings a touch, as a real cord does once let go.
    animate(pull, 0, { type: "spring", stiffness: 520, damping: 17 });
    const leaning = Math.abs(swing.get()) > 2;
    animate(swing, 0, {
      type: "spring",
      stiffness: 70,
      damping: 4,
      velocity: leaning || !flipped ? 0 : 55,
    });
  };

  const release = (flip: boolean) => {
    if (flip && beadRef.current) {
      const rect = beadRef.current.getBoundingClientRect();
      flipTheme({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
      playSwitchClick();
      haptic("confirm");
    }
    settle(flip);
  };

  // A tap or a key does the pulling: down past the click, then let go.
  const tug = () => {
    if (reduce) {
      release(true);
      return;
    }
    animate(pull, PULL_TO_SWITCH + 8, { duration: 0.14, ease: [0.23, 1, 0.32, 1] }).then(() => release(true));
  };

  const onPointerDown = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    pull.stop();
    swing.stop();
    drag.current = { x: event.clientX, y: event.clientY, moved: false };
    hintLater(HINT_AFTER_HOLD);
  };

  const onPointerMove = (event: React.PointerEvent<HTMLButtonElement>) => {
    const start = drag.current;
    if (!start) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.hypot(dx, dy) > 4) start.moved = true;
    const stretch =
      dy < 0 ? Math.max(-10, dy * 0.2) : dy <= FULL_PULL ? dy : FULL_PULL + (dy - FULL_PULL) * 0.3;
    pull.set(stretch);
    // Far enough to click: they've got it.
    if (stretch >= PULL_TO_SWITCH) hideHint();
    const lean = (Math.atan2(dx, base + stretch) * 180) / Math.PI;
    swing.set(Math.max(-MAX_SWING, Math.min(MAX_SWING, -lean)));
  };

  const onPointerUp = () => {
    hideHint();
    const start = drag.current;
    drag.current = null;
    if (!start) return;
    if (!start.moved) tug();
    else release(pull.get() >= PULL_TO_SWITCH);
  };

  const onPointerCancel = () => {
    hideHint();
    drag.current = null;
    settle(false);
  };

  return (
    <span ref={slotRef} className={clsx("relative block size-10 shrink-0", className)}>
      <motion.span
        className="pointer-events-none absolute left-1/2 z-10 w-0 origin-top"
        style={{ top: -rise, rotate: swing }}
      >
        <span
          ref={lineRef}
          className={clsx(
            "absolute -left-px top-0 block w-[1.5px] rounded-full",
            onPhoto ? "bg-white/75" : "bg-ink/45",
          )}
          style={{ height: base }}
        />
        <motion.button
          ref={beadRef}
          type="button"
          role="switch"
          aria-checked={isDark}
          aria-label="Dark mode"
          onPointerEnter={(event) => event.pointerType === "mouse" && !drag.current && hintLater(HINT_AFTER_HOVER)}
          onPointerLeave={() => !drag.current && hideHint()}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerCancel}
          // Keyboard presses arrive as clicks with no pointer behind them.
          onClick={(event) => event.detail === 0 && tug()}
          className="group pointer-events-auto absolute grid cursor-grab touch-none select-none place-items-center rounded-full outline-none active:cursor-grabbing"
          style={{
            width: HIT,
            height: HIT,
            left: -HIT / 2,
            top: base - (HIT - BEAD.height) / 2,
            y: pull,
          }}
        >
          {/* In the light a soft disc sits behind the bead, so it reads as
              something to hold; in the dark the bead glows warm instead. */}
          <span
            aria-hidden
            className={clsx(
              "cord-halo absolute size-[34px] rounded-full transition-opacity duration-300",
              onPhoto ? "bg-white/25 backdrop-blur-sm" : "bg-paper-raised shadow-[0_2px_10px_rgb(0_0_0/0.12)] ring-1 ring-line",
            )}
          />
          <span
            aria-hidden
            className="cord-bead relative rounded-[50%_50%_48%_48%/58%_58%_42%_42%] group-focus-visible:outline-2 group-focus-visible:outline-offset-4 group-focus-visible:outline-coffee"
            style={{ width: BEAD.width, height: BEAD.height }}
          />
          <span aria-hidden data-show={hint || undefined} className="cord-hint">
            Pull me!
          </span>
        </motion.button>
      </motion.span>
    </span>
  );
}
