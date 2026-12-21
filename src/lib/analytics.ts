// Anonymous visit and click counting for a static site, using the free Abacus counter API
// (https://abacus.jasoncameron.dev). No cookies, no personal data: we only bump named counters.
// Counts are approximate: ad blockers stop some hits, and anyone can call a public counter.

export const COUNTER_API = "https://abacus.jasoncameron.dev";
export const COUNTER_NS = "avinashdangol-nextstep";
const OPT_OUT_KEY = "nextstep.notrack";

/** Pages and clicks the stats page reports on. Keys are 3–64 chars: letters, digits, - _ . */
export const PAGE_KEYS: [string, string][] = [
  ["/", "Home"],
  ["/assessment/", "Assessment"],
  ["/report/", "Report"],
  ["/where-to-study/", "Where can I study"],
  ["/bachelors/", "Bachelor's guide"],
  ["/careers/", "Careers"],
  ["/masters/", "Master's finder"],
  ["/study-abroad/", "Study abroad guides"],
  ["/ai-era/", "Careers in the AI era"],
  ["/roadmap/", "Roadmap"],
  ["/advisor/", "Career Guide"],
  ["/dashboard/", "Dashboard"],
  ["/about/", "About"],
];

export const CLICK_KEYS: [string, string][] = [
  ["assess-start", "Assessment: answered the first question"],
  ["assess-finish", "Assessment: finished and opened the report"],
  ["hero-discover", "Home: Discover My Direction"],
  ["hero-careers", "Home: Explore Career Paths"],
  ["home-find-countries", "Home: Find my countries"],
  ["cta-discover", "Home (bottom): Discover My Direction"],
  ["bachelors-assessment", "Bachelor's guide: Take the assessment"],
  ["report-pdf", "Report: Save as PDF"],
  ["report-whatsapp", "Report: share on WhatsApp"],
  ["report-facebook", "Report: share on Facebook"],
  ["report-share", "Report: phone share menu"],
  ["report-copy", "Report: copy link"],
  ["guide-ask", "Career Guide: asked a first question"],
  ["outbound", "Links to universities and official sites"],
];

export function pageKey(path: string): string {
  // "/careers/cloud-engineer/" counts towards "/careers/" so the list stays short.
  const first = path.replace(/^\/nextstep/, "").split("/").filter(Boolean)[0];
  return `pv-${first ?? "home"}`;
}


export function isOptedOut(): boolean {
  try {
    return localStorage.getItem(OPT_OUT_KEY) === "1";
  } catch {
    return false;
  }
}

export function setOptedOut(v: boolean) {
  try {
    if (v) localStorage.setItem(OPT_OUT_KEY, "1");
    else localStorage.removeItem(OPT_OUT_KEY);
  } catch {}
}

function shouldCount(): boolean {
  if (typeof window === "undefined") return false;
  const h = location.hostname;
  if (h === "localhost" || h === "127.0.0.1" || h.endsWith(".localhost")) return false;
  return !isOptedOut();
}

export function hit(key: string) {
  if (!shouldCount() || !/^[A-Za-z0-9_.-]{3,64}$/.test(key)) return;
  fetch(`${COUNTER_API}/hit/${COUNTER_NS}/${key}`, { mode: "cors", keepalive: true }).catch(() => {});
}

export function today(d = new Date()): string {
  return d.toISOString().slice(0, 10);
}

/** Called once per page view. Each page is counted once per browser tab session, so refreshes don't inflate it. */
export function trackPageView(path: string) {
  if (!shouldCount()) return;
  try {
    const seen = new Set<string>(JSON.parse(sessionStorage.getItem("nextstep.seen") ?? "[]"));
    const k = pageKey(path);
    if (seen.has(k)) return;
    seen.add(k);
    sessionStorage.setItem("nextstep.seen", JSON.stringify([...seen]));
    if (seen.size === 1) {
      hit("visits");
      hit(`day-${today()}`);
      if (!localStorage.getItem("nextstep.visitor")) {
        localStorage.setItem("nextstep.visitor", "1");
        hit("visitors");
      }
    }
    hit(k);
  } catch {
    // Storage blocked: count the view only.
    hit(pageKey(path));
  }
}

export async function getCount(key: string): Promise<number | null> {
  try {
    const r = await fetch(`${COUNTER_API}/get/${COUNTER_NS}/${key}`, { mode: "cors", cache: "no-store" });
    if (r.status === 404) return 0;
    if (!r.ok) return null;
    const j = (await r.json()) as { value?: number };
    return typeof j.value === "number" ? j.value : null;
  } catch {
    return null;
  }
}
