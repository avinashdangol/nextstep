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

/** Countries the stats page lists. A visitor's country comes from their device time zone, worked out in the
 *  browser: no IP lookup, nothing sent but the two-letter code. Anything else counts as "other". */
export const COUNTRY_KEYS: [string, string][] = [
  ["NP", "Nepal"], ["IN", "India"], ["BD", "Bangladesh"], ["PK", "Pakistan"], ["LK", "Sri Lanka"],
  ["AE", "UAE"], ["QA", "Qatar"], ["SA", "Saudi Arabia"], ["KW", "Kuwait"], ["MY", "Malaysia"],
  ["JP", "Japan"], ["KR", "South Korea"], ["CN", "China"], ["PH", "Philippines"], ["AU", "Australia"],
  ["NZ", "New Zealand"], ["GB", "United Kingdom"], ["IE", "Ireland"], ["DE", "Germany"], ["FR", "France"],
  ["NL", "Netherlands"], ["FI", "Finland"], ["SE", "Sweden"], ["DK", "Denmark"], ["PT", "Portugal"],
  ["US", "United States"], ["CA", "Canada"], ["XX", "Other"],
];

const TZ_COUNTRY: Record<string, string> = {
  "Asia/Kathmandu": "NP", "Asia/Katmandu": "NP", "Asia/Kolkata": "IN", "Asia/Calcutta": "IN", "Asia/Dhaka": "BD", "Asia/Dacca": "BD",
  "Asia/Karachi": "PK", "Asia/Colombo": "LK", "Asia/Dubai": "AE", "Asia/Qatar": "QA", "Asia/Riyadh": "SA", "Asia/Kuwait": "KW",
  "Asia/Kuala_Lumpur": "MY", "Asia/Kuching": "MY", "Asia/Tokyo": "JP", "Asia/Seoul": "KR", "Asia/Shanghai": "CN", "Asia/Chongqing": "CN",
  "Asia/Urumqi": "CN", "Asia/Manila": "PH", "Pacific/Auckland": "NZ", "Pacific/Chatham": "NZ", "Europe/London": "GB", "Europe/Belfast": "GB",
  "Europe/Dublin": "IE", "Europe/Berlin": "DE", "Europe/Busingen": "DE", "Europe/Paris": "FR", "Europe/Amsterdam": "NL", "Europe/Helsinki": "FI",
  "Europe/Stockholm": "SE", "Europe/Copenhagen": "DK", "Europe/Lisbon": "PT", "Atlantic/Madeira": "PT", "Atlantic/Azores": "PT",
  "America/Toronto": "CA", "America/Montreal": "CA", "America/Vancouver": "CA", "America/Edmonton": "CA", "America/Winnipeg": "CA",
  "America/Halifax": "CA", "America/Regina": "CA", "America/St_Johns": "CA", "America/Moncton": "CA", "America/Whitehorse": "CA",
  "Pacific/Honolulu": "US",
};
const US_ZONES = /^America\/(New_York|Chicago|Denver|Los_Angeles|Phoenix|Anchorage|Detroit|Boise|Juneau|Adak|Nome|Sitka|Indiana\/.*|Kentucky\/.*|North_Dakota\/.*|Menominee|Metlakatla|Yakutat)$/;

export function countryFromTimeZone(tz: string | undefined): string {
  if (!tz) return "XX";
  if (TZ_COUNTRY[tz]) return TZ_COUNTRY[tz];
  if (tz.startsWith("Australia/")) return "AU";
  if (US_ZONES.test(tz)) return "US";
  return "XX";
}

/** Where visitors came from. Tagged links (?utm_source=facebook) are the most reliable, because apps often hide the referrer. */
export const SOURCE_KEYS: [string, string][] = [
  ["facebook", "Facebook"], ["instagram", "Instagram"], ["youtube", "YouTube"], ["whatsapp", "WhatsApp"], ["tiktok", "TikTok"],
  ["linkedin", "LinkedIn"], ["google", "Google search"], ["other-search", "Other search engines"], ["portfolio", "Your portfolio site"],
  ["other-site", "Other websites"], ["direct", "Direct or unknown"],
];

export function detectSource(search: string, referrer: string, ua: string): string {
  const tag = new URLSearchParams(search).get("utm_source")?.toLowerCase().replace(/[^a-z-]/g, "") ?? "";
  if (tag) {
    if (/^(fb|facebook|messenger)/.test(tag)) return "facebook";
    if (/^(ig|insta)/.test(tag)) return "instagram";
    if (/^(yt|youtube)/.test(tag)) return "youtube";
    if (/^(wa|whatsapp)/.test(tag)) return "whatsapp";
    if (/^(tt|tiktok)/.test(tag)) return "tiktok";
    if (/^linkedin/.test(tag)) return "linkedin";
    if (/^google/.test(tag)) return "google";
    if (/^portfolio/.test(tag)) return "portfolio";
  }
  if (/FBAN|FBAV|FB_IAB|FBIOS|Messenger/i.test(ua)) return "facebook";
  if (/Instagram/i.test(ua)) return "instagram";
  if (/WhatsApp/i.test(ua)) return "whatsapp";
  if (/musical_ly|TikTok|BytedanceWebview/i.test(ua)) return "tiktok";
  if (/LinkedInApp/i.test(ua)) return "linkedin";
  let host = "";
  try { host = new URL(referrer).hostname.replace(/^www\.|^m\.|^l\.|^lm\./, ""); } catch { /* no referrer */ }
  if (!host) return "direct";
  if (/(^|\.)(facebook\.com|fb\.com|fb\.me|messenger\.com)$/.test(host)) return "facebook";
  if (/(^|\.)instagram\.com$/.test(host)) return "instagram";
  if (/(^|\.)(youtube\.com|youtu\.be)$/.test(host)) return "youtube";
  if (/(^|\.)(whatsapp\.com|wa\.me)$/.test(host)) return "whatsapp";
  if (/(^|\.)tiktok\.com$/.test(host)) return "tiktok";
  if (/(^|\.)(linkedin\.com|lnkd\.in)$/.test(host)) return "linkedin";
  if (/(^|\.)google\.[a-z.]+$/.test(host)) return "google";
  if (/(^|\.)(bing\.com|duckduckgo\.com|yahoo\.com|yandex\.[a-z]+|baidu\.com|ecosia\.org)$/.test(host)) return "other-search";
  if (host === "avinashdangol.github.io") return /^https?:\/\/[^/]+\/nextstep(\/|$)/.test(referrer) ? "direct" : "portfolio";
  return "other-site";
}

export const AGE_KEYS: [string, string][] = [
  ["under16", "Under 16"], ["16-18", "16–18"], ["19-22", "19–22"], ["23-26", "23–26"], ["27-35", "27–35"], ["36plus", "36 or older"],
];

/** Optional age group from the assessment: counted once per device, never stored with answers. */
export function trackAgeGroup(key: string) {
  if (!AGE_KEYS.some(([k]) => k === key)) return;
  try {
    if (localStorage.getItem("nextstep.age-counted")) return;
    localStorage.setItem("nextstep.age-counted", "1");
  } catch { /* storage blocked: count anyway */ }
  hit(`age-${key}`);
}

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
      let tz: string | undefined;
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch { /* old browser */ }
      hit(`cty-${countryFromTimeZone(tz)}`);
      hit(`src-${detectSource(location.search, document.referrer, navigator.userAgent)}`);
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
