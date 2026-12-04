"use client";

import { useEffect, useState } from "react";

/**
 * Light and dark. `.dark` on <html> redefines the design tokens (see
 * globals.css), so the whole app flips. The choice is remembered in
 * localStorage and re-applied before paint by the inline script in the root
 * layout, so there's no flash on reload.
 */

const STORAGE_KEY = "craffe-theme";
// Keeps the browser chrome (PWA status bar, mobile URL bar) in step with the
// page. Mirrors the two ground tones in globals.css.
const THEME_COLOR = { light: "#f6f3ec", dark: "#1b1a17" };

type ViewTransitionDocument = Document & {
  startViewTransition?: (callback: () => void) => { ready: Promise<void>; finished: Promise<void> };
};

export const isDarkNow = () => document.documentElement.classList.contains("dark");

function apply(dark: boolean) {
  document.documentElement.classList.toggle("dark", dark);
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", dark ? THEME_COLOR.dark : THEME_COLOR.light);
  try {
    localStorage.setItem(STORAGE_KEY, dark ? "dark" : "light");
  } catch {
    // Private mode or storage disabled: the switch still works this session.
  }
}

/**
 * Flip the theme, revealing the new one with a circular wipe that grows from
 * `from` (a point on screen) out to the farthest corner. Without View
 * Transitions, or with reduced motion, it just flips.
 */
export function flipTheme(from: { x: number; y: number }) {
  const next = !isDarkNow();
  const doc = document as ViewTransitionDocument;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!doc.startViewTransition || reduce) {
    apply(next);
    return;
  }

  const { x, y } = from;
  const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));

  // Holds the new snapshot for the wipe; see globals.css.
  document.documentElement.classList.add("theme-switching");
  const transition = doc.startViewTransition(() => apply(next));
  transition.finished.finally(() => document.documentElement.classList.remove("theme-switching"));
  transition.ready.then(() => {
    document.documentElement.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
      {
        duration: 640,
        easing: "cubic-bezier(0.23, 1, 0.32, 1)",
        fill: "forwards",
        pseudoElement: "::view-transition-new(root)",
      },
    );
  });
}

/** Whether the app is dark right now, kept in step with every switch on the page. */
export function useIsDark() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    // The inline script set the class before hydration; read it back, then
    // follow it, so two switches on one page always agree.
    setDark(isDarkNow());
    const observer = new MutationObserver(() => setDark(isDarkNow()));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);
  return dark;
}
