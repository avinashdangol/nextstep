"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { FINDER_COUNTRIES, SEED_PROGRAMMES, countryName } from "@/lib/data/programmes";
import { TUITION_OVERVIEW } from "@/lib/data/countries";
import { loadProgrammes } from "@/lib/programmesRepo";
import type { Programme } from "@/lib/types";
import { Notice, PageHeader } from "@/components/Notice";
import { SaveProgrammeButton } from "@/components/SaveProgrammeButton";

interface Filters {
  q: string;
  country: string;
  university: string;
  subject: string;
  language: string;
  maxTuition: string;
  freeOnly: boolean;
  maxDuration: string;
  mode: string;
  ects: string;
  english: "" | "known";
  scholarships: boolean;
  deadline: boolean;
}
const EMPTY: Filters = { q: "", country: "", university: "", subject: "", language: "", maxTuition: "", freeOnly: false, maxDuration: "", mode: "", ects: "", english: "", scholarships: false, deadline: false };

export function Finder() {
  const [programmes, setProgrammes] = useState<Programme[]>(SEED_PROGRAMMES);
  const [source, setSource] = useState<"database" | "seed">("seed");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string>();
  const [f, setF] = useState<Filters>(EMPTY);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    loadProgrammes().then((r) => {
      setProgrammes(r.programmes);
      setSource(r.source);
      setLoadError(r.error);
      setLoading(false);
    });
  }, []);

  const subjects = useMemo(() => Array.from(new Set(programmes.map((p) => p.subject))).sort(), [programmes]);
  const languages = useMemo(() => Array.from(new Set(programmes.map((p) => p.language))).sort(), [programmes]);
  const universities = useMemo(() => Array.from(new Set(programmes.map((p) => p.university))).sort(), [programmes]);

  const results = useMemo(() => {
    const q = f.q.trim().toLowerCase();
    return programmes.filter((p) => {
      if (q && ![p.name, p.university, p.subject, p.city, ...p.entryRequirements].join(" ").toLowerCase().includes(q)) return false;
      if (f.country && p.country !== f.country) return false;
      if (f.university && p.university !== f.university) return false;
      if (f.subject && p.subject !== f.subject) return false;
      if (f.language && p.language !== f.language) return false;
      if (f.freeOnly && p.freeForNonEU !== true) return false;
      if (f.maxTuition && (p.tuitionNonEUAnnualEUR === null || p.tuitionNonEUAnnualEUR > Number(f.maxTuition))) return false;
      if (f.maxDuration && (p.durationMonths === null || p.durationMonths > Number(f.maxDuration))) return false;
      if (f.mode && !p.studyMode.toLowerCase().includes(f.mode)) return false;
      if (f.ects && p.ects !== Number(f.ects)) return false;
      if (f.english === "known" && !p.englishRequirement) return false;
      if (f.scholarships && !p.scholarships) return false;
      if (f.deadline && !p.deadline) return false;
      return true;
    });
  }, [programmes, f]);

  const set = <K extends keyof Filters>(k: K, v: Filters[K]) => setF((x) => ({ ...x, [k]: v }));
  const activeCount = Object.entries(f).filter(([k, v]) => k !== "q" && v !== EMPTY[k as keyof Filters]).length;

  return (
    <>
      <PageHeader eyebrow="Master's Degree Finder" title="Find a Master's that fits" intro={<>Every programme links to its official university page and shows when we last checked it. Fields the university didn&rsquo;t publish are marked as not stated rather than guessed. Interested in management or an MBA? <a href="#management" className="text-brand">See management degrees</a>.</>} />
      <div className="container-page mb-6"><div className="max-w-3xl">
        <Notice>
          This is a carefully verified starting set ({programmes.length} programmes), not a complete catalogue. Fees for international students change yearly; a "free" label appears only where free tuition for non-EU students has been confirmed.
          {source === "database" && " Data loaded from the NEXTSTEP database."}
        </Notice>
        {loadError && <div className="mt-3"><Notice tone="warn">Couldn't reach the database, so showing the built-in verified list. ({loadError})</Notice></div>}</div>
      </div>

      <div className="container-page grid gap-8 lg:grid-cols-[17rem_1fr]">
        <aside aria-label="Filters">
          <div className="flex gap-2 lg:block">
            <input className="input" type="search" placeholder="Search programme, university, subject…" value={f.q} onChange={(e) => set("q", e.target.value)} aria-label="Search programmes" />
            <button className="btn-secondary shrink-0 lg:hidden" onClick={() => setShowFilters(!showFilters)} aria-expanded={showFilters}>Filters{activeCount ? ` (${activeCount})` : ""}</button>
          </div>
          <div className={`${showFilters ? "block" : "hidden"} mt-5 space-y-4 lg:block`}>
            <Select label="Country" value={f.country} onChange={(v) => set("country", v)} options={FINDER_COUNTRIES.map((c) => [c.code, c.name])} />
            <Select label="University" value={f.university} onChange={(v) => set("university", v)} options={universities.map((u) => [u, u])} />
            <Select label="Subject" value={f.subject} onChange={(v) => set("subject", v)} options={subjects.map((s) => [s, s])} />
            <Select label="Language of instruction" value={f.language} onChange={(v) => set("language", v)} options={languages.map((s) => [s, s])} />
            <Select label="Max tuition per year (non-EU, EUR)" value={f.maxTuition} onChange={(v) => set("maxTuition", v)} options={[["2000", "Up to €2,000"], ["10000", "Up to €10,000"], ["15000", "Up to €15,000"], ["20000", "Up to €20,000"]]} />
            <Select label="Max duration" value={f.maxDuration} onChange={(v) => set("maxDuration", v)} options={[["12", "Up to 1 year"], ["18", "Up to 1.5 years"], ["24", "Up to 2 years"]]} />
            <Select label="Study mode" value={f.mode} onChange={(v) => set("mode", v)} options={[["full-time", "Full-time"], ["part-time", "Part-time available"], ["on campus", "On campus"]]} />
            <Select label="ECTS" value={f.ects} onChange={(v) => set("ects", v)} options={[["60", "60 ECTS"], ["90", "90 ECTS"], ["120", "120 ECTS"]]} />
            <Select label="English requirement" value={f.english} onChange={(v) => set("english", v as Filters["english"])} options={[["known", "Published requirement only"]]} />
            <Check label="Free tuition for non-EU (verified)" checked={f.freeOnly} onChange={(v) => set("freeOnly", v)} />
            <Check label="Scholarships or waivers available" checked={f.scholarships} onChange={(v) => set("scholarships", v)} />
            <Check label="Application deadline published" checked={f.deadline} onChange={(v) => set("deadline", v)} />
            {activeCount > 0 && <button className="btn-ghost px-0 text-sm" onClick={() => setF({ ...EMPTY, q: f.q })}>Clear filters</button>}
            <p className="muted text-xs">Tuition and duration filters exclude programmes whose figures weren't published in a comparable form.</p>
          </div>
        </aside>

        <section aria-live="polite" aria-busy={loading}>
          <p className="muted mb-4 text-sm">{loading ? "Loading programmes…" : `${results.length} programme${results.length === 1 ? "" : "s"}`}</p>
          {f.country && TUITION_OVERVIEW[f.country] && (
            <div className="mb-4"><Notice title={`Tuition in ${countryName(f.country)}`}>{TUITION_OVERVIEW[f.country]}</Notice></div>
          )}
          {!loading && results.length === 0 ? (
            <div className="card p-8 text-center">
              <h2 className="text-lg font-semibold">No verified programmes match yet</h2>
              <p className="muted mx-auto mt-2 max-w-md text-sm">
                {f.country ? `We haven't verified programmes in ${countryName(f.country)} with these filters yet. ` : ""}
                Try removing a filter, or search the official national portals while we add more.
              </p>
              <button className="btn-secondary mt-5" onClick={() => setF(EMPTY)}>Reset search</button>
            </div>
          ) : (
            <ul className="space-y-4">
              {results.map((p) => (
                <li key={p.id} className="card card-hover fade-in p-6">
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div>
                      <p className="text-sm text-navy-500">{p.university} · {p.city}, {countryName(p.country)}</p>
                      <Link href={SEED_PROGRAMMES.some((s) => s.id === p.id) ? `/masters/${p.id}/` : `/masters/view/?id=${p.id}`} className="mt-1 block py-1 text-lg font-semibold text-navy no-underline hover:underline">{p.name}</Link>
                    </div>
                    <SaveProgrammeButton id={p.id} small />
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <span className="chip">{p.language}</span>
                    {p.durationMonths && <span className="chip">{p.durationMonths} months</span>}
                    {p.ects && <span className="chip">{p.ects} ECTS</span>}
                    {p.freeForNonEU === true && <span className="chip border-grow/30 text-grow">Free for non-EU (verified)</span>}
                    {p.scholarships && <span className="chip">Scholarships/waivers</span>}
                  </div>
                  <p className="mt-3 text-sm text-navy-700"><span className="font-medium">Tuition (non-EU):</span> {p.tuitionNonEU ?? "Not stated – check official page"}</p>
                  {p.deadline && <p className="mt-1 text-sm text-navy-700"><span className="font-medium">Deadline:</span> {p.deadline}</p>}
                  <p className="muted mt-3 text-xs">Last checked {p.lastChecked} · <a href={p.programmeUrl} target="_blank" rel="noopener noreferrer">Official page ↗</a></p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}

function Select({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: [string, string][] }) {
  const id = `f-${label.replace(/\W+/g, "-").toLowerCase()}`;
  return (
    <div>
      <label htmlFor={id} className="label">{label}</label>
      <select id={id} className="input" value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">Any</option>
        {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </div>
  );
}

function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-start gap-2.5 text-sm text-navy-700">
      <input type="checkbox" className="mt-0.5 h-4 w-4 accent-[#6A52F5]" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  );
}
