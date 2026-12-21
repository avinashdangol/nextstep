"use client";
import { createElement, useEffect, useRef, useState, type ReactNode } from "react";

/** Fades and lifts its children into view once, when scrolled into the viewport. */
export function Reveal({ children, as = "div", delay = 0, className = "" }: { children: ReactNode; as?: string; delay?: number; className?: string }) {
  const ref = useRef<HTMLElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return createElement(as, { ref, className: `reveal ${shown ? "is-visible" : ""} ${className}`, style: { transitionDelay: `${delay}ms` } }, children);
}
