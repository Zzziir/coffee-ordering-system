"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";

/**
 * The path a nav should show as current. A tap moves it at once, while the
 * next page is still loading, so the nav answers the finger rather than the
 * network; the real URL takes over as soon as it changes.
 */
export function useOptimisticPath() {
  const pathname = usePathname();
  const [pending, setPending] = useState<{ href: string; from: string } | null>(null);
  const path = pending?.from === pathname ? pending.href : pathname;

  const light = (href: string) => setPending({ href, from: pathname });
  const onNavigate = (href: string) => (event: React.MouseEvent) => {
    // A new tab or window leaves this page where it is.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    light(href);
  };

  return { path, light, onNavigate };
}
