"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { matchCountries, type StudyPrefs } from "@/lib/countryMatch";
import { CAREER_SUBJECTS } from "@/lib/data/studyOptions";
import { SEED_PROGRAMMES } from "@/lib/data/programmes";
import { careerBySlug } from "@/lib/data/careers";
import { useStore } from "@/lib/store";
import { ImmigrationDisclaimer, PageHeader } from "@/components/Notice";
import { Reveal } from "@/components/Reveal";

const TIER = { 1: "Low (under ~€3k/yr)", 2: "Moderate (~€3k–12k/yr)", 3: "High (over ~€12k/yr)" } as const;

export function WhereToStudy() {
  const { report, profile } = useStore();
  const [prefs, setPrefs] = useState<StudyPrefs>({ citizenship: "non-eu", budget: 2, priority: "settle", englishOnly: false, preferred: [] });
  useEffect(() => setPrefs((p) => ({ ...p, preferred: profile.targetCountries ?? [] })), [profile.targetCountries]);
  const results = useMemo(() => matchCountries(prefs), [prefs]);
  // On phones, only the top 3 countries start expanded so the page stays short.
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const isOpen = (code: string, i: number) => open[code] ?? i < 3;
  const topCareer = report ? careerBySlug(report.matches[0].slug) : undefined;
  const subjects = topCareer ? CAREER_SUBJECTS[topCareer.slug] : undefined;
  const set = <K extends keyof StudyPrefs>(k: K, v: StudyPrefs[K]) => setPrefs((p) => ({ ...p, [k]: v }));

  return (
    <>
      <PageHeader eyebrow="Where can I study?" title="12 countries for studying and building a life after" intro="Tell us a little about your situation. We rank twelve countries, including the USA and New Zealand, known for post-study work and settlement options, explain why, and suggest well-known universities to start with." />
      <div className="container-page mb-8"><div className="max-w-3xl"><ImmigrationDisclaimer /></div></div>

      <div className="container-page grid gap-8 lg:grid-cols-[18rem_1fr]">
        <aside className="card h-fit space-y-5 p-6 lg:sticky lg:top-24">
          <Field label="Your citizenship">
            <Seg value={prefs.citizenship} onChange={(v) => set("citizenship", v)} options={[["non-eu", "Outside EU/EEA"], ["eu", "EU/EEA"]]} />
          </Field>
          <Field label="Tuition you can afford per year">
            <select className="input" value={prefs.budget} onChange={(e) => set("budget", Number(e.target.value) as StudyPrefs["budget"])} aria-label="Tuition budget">
              <option value={1}>Low: under ~€3,000</option>
              <option value={2}>Moderate: ~€3,000–12,000</option>
              <option value={3}>Higher: over €12,000</option>
            </select>
          </Field>
          <Field label="What matters most?">
            <Seg value={prefs.priority} onChange={(v) => set("priority", v)} options={[["settle", "Staying after study"], ["cost", "Low cost"], ["english", "English life"]]} />
          </Field>
          <label className="flex items-start gap-2.5 text-sm">
            <input type="checkbox" className="mt-0.5 h-4 w-4 accent-[#6A52F5]" checked={prefs.englishOnly} onChange={(e) => set("englishOnly", e.target.checked)} />
            I'd rather not learn a new language for work
          </label>
          {prefs.preferred.length > 0 && <p className="muted text-xs">Boosting the countries in your <Link href="/dashboard/">profile</Link>: {prefs.preferred.join(", ")}.</p>}
          {subjects ? (
            <div className="rounded-xl bg-brand-50 p-4 text-sm">
              <p className="font-medium">Your top direction: <Link href={`/careers/${topCareer!.slug}/`} className="text-brand no-underline hover:underline">{topCareer!.title} →</Link></p>
              <p className="muted mt-1">Master's subjects to search for: {subjects.join(", ")}.</p>
            </div>
          ) : (
            <p className="muted text-sm"><Link href="/assessment/">Take the assessment</Link> to see which subjects to search for.</p>
          )}
        </aside>

        <ol className="space-y-5" aria-live="polite">
          {results.map((m, i) => {
            const verified = SEED_PROGRAMMES.filter((p) => p.country === m.country.code);
            return (
              <Reveal as="li" key={m.country.code} delay={Math.min(i, 4) * 60} className="card card-hover p-6 sm:p-7">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div className="flex items-center gap-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand text-sm font-bold text-white">{i + 1}</span>
                    <div>
                      <h2 className="text-xl font-semibold">{m.country.name}</h2>
                      <p className="muted text-sm">Tuition for you: {TIER[m.tier]}</p>
                    </div>
                  </div>
                  <div className="min-w-[9rem]">
                    <div className="flex justify-between text-xs text-navy-500"><span>Fit</span><span className="tabular-nums">{m.score}</span></div>
                    <div className="mt-1 h-2 overflow-hidden rounded-full bg-line"><div className="bar-fill h-full rounded-full bg-grow" style={{ width: `${m.score}%` }} /></div>
                  </div>
                </div>

                {m.reasons.length > 0 && <div className="mt-5 text-sm"><p className="font-medium">Why it fits</p><ul className="mt-1 space-y-0.5 text-navy-700">{m.reasons.map((r) => <li key={r}>✓ {r}</li>)}</ul></div>}
                <button type="button" className="btn-secondary mt-4 w-full py-2.5 text-sm md:hidden" aria-expanded={isOpen(m.country.code, i)} onClick={() => setOpen((o) => ({ ...o, [m.country.code]: !isOpen(m.country.code, i) }))}>
                  {isOpen(m.country.code, i) ? "Hide details" : "Show tuition, visas and universities"}
                </button>
                <div className={isOpen(m.country.code, i) ? "" : "hidden md:block"}>
                <div className="mt-5 grid gap-5 text-sm md:grid-cols-2">
                  <div className="space-y-3">
                    {m.cautions.length > 0 && <div><p className="font-medium">Keep in mind</p><ul className="muted mt-1 space-y-0.5">{m.cautions.map((r) => <li key={r}>• {r}</li>)}</ul></div>}
                    <div><p className="font-medium">Tuition</p><p className="muted mt-1">{m.country.tuitionNote}</p></div>
                  </div>
                  <div className="space-y-3">
                    <div><p className="font-medium">After you graduate</p><p className="muted mt-1">{m.country.postStudyNote}</p></div>
                    <div>
                      <p className="font-medium">Path to staying long-term</p>
                      <p className="muted mt-1">{m.country.settlement}</p>
                      <p className="mt-1 text-xs">{m.country.settlementSources.map((s) => <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer">{s.label} ↗</a>)}</p>
                    </div>
                    <div><p className="font-medium">Language</p><p className="muted mt-1">{m.country.localLanguageHelps}</p></div>
                  </div>
                </div>

                <div className="mt-6 border-t border-line pt-5">
                  <p className="text-sm font-medium">Well-known universities to start with</p>
                  <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                    {m.country.universities.map((u) => (
                      <li key={u.url}><a href={u.url} target="_blank" rel="noopener noreferrer" className="group flex items-center justify-between rounded-xl border border-line px-4 py-2.5 text-sm no-underline transition-colors hover:border-brand/40 hover:bg-brand-50"><span><span className="font-medium text-navy">{u.name}</span><span className="muted"> · {u.city}</span></span><span className="text-navy-300 transition-transform group-hover:translate-x-0.5">↗</span></a></li>
                    ))}
                  </ul>
                  <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
                    {verified.map((p) => <Link key={p.id} href={`/masters/${p.id}/`} className="tap font-semibold">Verified programme: {p.name.split(" – ")[0]} →</Link>)}
                    <a href={m.country.portal.url} target="_blank" rel="noopener noreferrer" className="tap">{m.country.portal.label} ↗</a>
                    {m.country.guideCode && <Link href={`/study-abroad/${m.country.guideCode}/`} className="tap">Visa & work guide →</Link>}
                  </div>
                </div>
                </div>
              </Reveal>
            );
          })}
          <li className="muted text-xs">Universities are well-known starting points, not a ranking. Always compare programmes, fees and entry requirements on each university's official website. Rules last checked 21 Dec 2026.</li>
        </ol>
      </div>
    </>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div><p className="label">{label}</p>{children}</div>;
}

function Seg<T extends string>({ value, onChange, options }: { value: T; onChange: (v: T) => void; options: [T, string][] }) {
  return (
    <div className="flex flex-wrap gap-1.5" role="radiogroup">
      {options.map(([v, l]) => (
        <button key={v} type="button" role="radio" aria-checked={value === v} onClick={() => onChange(v)} className={`rounded-lg border px-3 py-1.5 text-sm transition-colors ${value === v ? "border-brand bg-brand text-white" : "border-line bg-white/[0.04] text-navy-700 hover:border-navy-300"}`}>{l}</button>
      ))}
    </div>
  );
}
