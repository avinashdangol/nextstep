"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { hit, trackPageView } from "@/lib/analytics";

/** Counts page views and clicks on elements with data-track, plus links that leave the site. */
export function Analytics() {
  const path = usePathname();
  useEffect(() => {
    if (path && !path.startsWith("/stats")) trackPageView(path);
  }, [path]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest?.("[data-track], a[href^='http']");
      if (!el) return;
      const key = el.getAttribute("data-track");
      if (key) return hit(`click-${key}`);
      const href = (el as HTMLAnchorElement).href;
      if (href && new URL(href).hostname !== location.hostname) hit("click-outbound");
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  return null;
}
