"use client";
import { useEffect, useState } from "react";

// English is the original. Every other language uses Google's automatic website translation.
export const LANGUAGES: [string, string][] = [
  ["en", "English"], ["ne", "नेपाली (Nepali)"], ["hi", "हिन्दी (Hindi)"],
  ["bn", "বাংলা (Bengali)"], ["ur", "اردو (Urdu)"], ["pa", "ਪੰਜਾਬੀ (Punjabi)"], ["ta", "தமிழ் (Tamil)"], ["te", "తెలుగు (Telugu)"], ["mr", "मराठी (Marathi)"], ["si", "සිංහල (Sinhala)"],
  ["zh-CN", "中文 (Chinese)"], ["ja", "日本語 (Japanese)"], ["ko", "한국어 (Korean)"], ["vi", "Tiếng Việt"], ["th", "ไทย (Thai)"], ["id", "Bahasa Indonesia"], ["tl", "Filipino"],
  ["ar", "العربية (Arabic)"], ["fa", "فارسی (Persian)"], ["tr", "Türkçe"],
  ["es", "Español"], ["pt", "Português"], ["fr", "Français"], ["de", "Deutsch"], ["it", "Italiano"], ["pl", "Polski"], ["uk", "Українська"], ["ru", "Русский"],
];

function currentLang(): string {
  const m = document.cookie.match(/(?:^|; )googtrans=\/en\/([^;]+)/);
  return m ? decodeURIComponent(m[1]) : "en";
}

function setCookie(value: string | null) {
  const host = location.hostname;
  const expire = value ? "" : "; expires=Thu, 01 Jan 1970 00:00:00 GMT";
  for (const domain of ["", `; domain=${host}`, `; domain=.${host}`]) {
    document.cookie = `googtrans=${value ?? ""}; path=/${domain}${expire}`;
  }
}

/** Keep React working when the translator rewrites text nodes. */
function patchDomForTranslation() {
  const w = window as unknown as { __nsPatched?: boolean };
  if (w.__nsPatched) return;
  w.__nsPatched = true;
  const remove = Node.prototype.removeChild;
  Node.prototype.removeChild = function <T extends Node>(this: Node, child: T): T {
    if (child.parentNode !== this) return child;
    return remove.call(this, child) as T;
  };
  const insert = Node.prototype.insertBefore;
  Node.prototype.insertBefore = function <T extends Node>(this: Node, node: T, ref: Node | null): T {
    if (ref && ref.parentNode !== this) return node;
    return insert.call(this, node, ref) as T;
  };
}

export function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const [lang, setLang] = useState("en");
  useEffect(() => {
    const l = currentLang();
    setLang(l);
    if (l === "en" || document.getElementById("gt-script")) return;
    patchDomForTranslation();
    (window as unknown as { googleTranslateElementInit: () => void }).googleTranslateElementInit = () => {
      const g = (window as unknown as { google: { translate: { TranslateElement: new (o: object, id: string) => unknown } } }).google;
      new g.translate.TranslateElement({ pageLanguage: "en", autoDisplay: false }, "google_translate_element");
    };
    const s = document.createElement("script");
    s.id = "gt-script";
    s.src = "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
    s.async = true;
    document.body.appendChild(s);
  }, []);

  function change(next: string) {
    setLang(next);
    setCookie(next === "en" ? null : `/en/${next}`);
    location.reload();
  }

  return (
    <div className="notranslate flex items-center gap-1.5" translate="no">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="text-navy-500" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></svg>
      <label htmlFor={compact ? "lang-m" : "lang"} className="sr-only">Language</label>
      <select id={compact ? "lang-m" : "lang"} value={lang} onChange={(e) => change(e.target.value)} className="max-w-[8.5rem] cursor-pointer appearance-none truncate rounded-lg border border-transparent bg-transparent bg-[length:12px] bg-[right_0.35rem_center] bg-no-repeat py-1.5 pl-1.5 pr-6 text-sm font-medium text-navy-700 [field-sizing:content] hover:border-line hover:text-navy focus:border-brand" style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 12'%3E%3Cpath d='M2.5 4.5 6 8l3.5-3.5' fill='none' stroke='%23A39FC0' stroke-width='1.6' stroke-linecap='round'/%3E%3C/svg%3E\")" }}>
        <optgroup label="Original">
          <option value="en">English</option>
        </optgroup>
        <optgroup label="Automatic translation (Google)">
          {LANGUAGES.slice(1).map(([code, name]) => <option key={code} value={code}>{name}</option>)}
        </optgroup>
      </select>
      <div id="google_translate_element" className="hidden" />
    </div>
  );
}
