/** Decorative floating glass tiles behind the hero. Hidden from assistive tech and on small screens. */
const ICONS: Record<string, React.ReactNode> = {
  compass: <><circle cx="12" cy="12" r="9" /><path d="m15.5 8.5-2 5-5 2 2-5z" /></>,
  cap: <><path d="m2 9 10-5 10 5-10 5z" /><path d="M6 11v5c0 1.5 3 3 6 3s6-1.5 6-3v-5" /></>,
  globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 3 2.5 15 0 18M12 3c-2.5 3-2.5 15 0 18" /></>,
  briefcase: <><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M9 7V5h6v2M3 13h18" /></>,
  chart: <><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></>,
  spark: <><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18" /></>,
};

const TILES = [
  { icon: "compass", cls: "left-[26%] top-[9%] h-14 w-14", delay: "0s", dur: "7s" },
  { icon: "cap", cls: "left-[44%] top-[12%] h-14 w-14", delay: "-2s", dur: "8s" },
  { icon: "globe", cls: "right-[3%] top-[14%] h-20 w-20", delay: "-4s", dur: "9s" },
  { icon: "briefcase", cls: "left-[53%] bottom-[4%] h-16 w-16", delay: "-1s", dur: "7.5s" },
  { icon: "chart", cls: "right-[6%] bottom-[6%] h-14 w-14", delay: "-3s", dur: "8.5s" },
  { icon: "spark", cls: "left-[36%] bottom-[2%] h-11 w-11", delay: "-5s", dur: "6.5s" },
];

export function HeroTiles() {
  return (
    <div className="pointer-events-none absolute inset-0 hidden xl:block" aria-hidden="true">
      {TILES.map((t) => (
        <div key={t.icon} className={`glass-tile absolute ${t.cls}`} style={{ animationDelay: t.delay, animationDuration: t.dur }}>
          <svg viewBox="0 0 24 24" className="h-1/2 w-1/2" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{ICONS[t.icon]}</svg>
        </div>
      ))}
    </div>
  );
}
