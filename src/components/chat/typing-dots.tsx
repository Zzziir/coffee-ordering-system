"use client";

import { motion } from "motion/react";

/** Three pulsing dots while a chat reply is on its way. */
export function TypingDots() {
  return (
    <span className="inline-flex gap-1 py-1" aria-label="Thinking">
      <Dot /> <Dot delay={0.15} /> <Dot delay={0.3} />
    </span>
  );
}

function Dot({ delay = 0 }: { delay?: number }) {
  return (
    <motion.span
      aria-hidden
      className="inline-block size-2 rounded-full bg-ink-faint"
      animate={{ opacity: [0.3, 1, 0.3] }}
      transition={{ duration: 1, repeat: Infinity, delay, ease: "easeInOut" }}
    />
  );
}
