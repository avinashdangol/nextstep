"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { BACHELOR_COUNTRIES, FIELD_GROUPS, rankFields } from "@/lib/data/bachelors";
import { STUDY_COUNTRIES } from "@/lib/data/studyOptions";
import { careerBySlug } from "@/lib/data/careers";
import { useStore } from "@/lib/store";
import { ImmigrationDisclaimer, Notice, PageHeader } from "@/components/Notice";
import { Reveal } from "@/components/Reveal";

export function BachelorsGuide() {
  const { report } = useStore();
  const ranked = useMemo(() => rankFields(report), [report]);
  const [country, setCountry] = useState("DE");
  const [group, setGroup] = useState<"all" | "tech" | "management" | "other">("all");
  const [openField, setOpenField] = useState<Record<string, boolean>>({});
  const shown = ranked.filter((r) => group === "all" || r.field.group === group);
  const bc = BACHELOR_COUNTRIES.find((c) => c.code === country)!;
  const sc = STUDY_COUNTRIES.find((c) => c.code === country)!;
  const matched = report ? ranked.filter((r) => r.score > 0).slice(0, 3) : [];

  return (
    <>
      <PageHeader
        eyebrow="Bachelor's guide"
        title="What should I study?"
        intro="For students finishing school (+2, A-levels, high school or similar). See which Bachelor's subjects fit your interests, where they can lead, and how to apply in 12 countries."
      />

      <div className="container-page space-y-14 pb-16">
        {report ? (
          matched.length > 0 && (
            <section>
              <h2 className="mb-1 text-2xl font-bold">Best fits from your assessment</h2>
              <p className="muted mb-5 text-sm">Based on your top interests and career matches. These are suggestions to explore, not a verdict.</p>
              <div className="grid gap-4 md:grid-cols-3">
                {matched.map(({ field, why }, i) => (
                  <Reveal key={field.id} delay={i * 80}>
                    <a href={`#${field.id}`} className="card card-hover block h-full p-6 no-underline">
                      <span className="eyebrow">#{i + 1}</span>
                      <h3 className="mt-1 text-lg font-semibold text-navy">{field.name}</h3>
                      <ul className="muted mt-3 space-y-1 text-sm">{why.slice(0, 3).map((w) => <li key={w}>• {w}</li>)}</ul>
                    </a>
                  </Reveal>
                ))}
              </div>
            </section>
          )
        ) : (
          <Notice title="Not sure where to start?">
            <Link href="/assessment/" data-track="bachelors-assessment">Take the free assessment</Link> (about 10 minutes) and this page will rank the subjects for you. Or browse all of them below.
          </Notice>
        )}

        <section>
          <h2 className="mb-1 text-2xl font-bold">Subjects and where they lead</h2>
          <p className="muted mb-5 text-sm">We don&rsquo;t show salary or job-demand numbers, because they change and vary by country. Career pages explain each role and give a learning roadmap.</p>
          <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="Subject area">
            {([["all", "All subjects"], ...FIELD_GROUPS.map((g) => [g.id, g.label])] as [typeof group, string][]).map(([id, label]) => (
              <button key={id} type="button" aria-pressed={group === id} onClick={() => setGroup(id)} className={`rounded-lg border px-3 py-1.5 text-sm transition-colors ${group === id ? "border-brand bg-brand text-white" : "border-line bg-white/[0.04] text-navy-700 hover:border-navy-300"}`}>{label}</button>
            ))}
          </div>
          <div className="grid gap-5 lg:grid-cols-2">
            {shown.map(({ field }, i) => (
              <Reveal key={field.id} delay={(i % 2) * 60}>
                <article id={field.id} className="card h-full scroll-mt-24 p-6">
                  <h3 className="text-xl font-semibold text-navy">{field.name}</h3>
                  <p className="mt-2 leading-relaxed">{field.summary}</p>
                  <button type="button" className="btn-secondary mt-4 w-full py-2.5 text-sm md:hidden" aria-expanded={!!openField[field.id]} onClick={() => setOpenField((o) => ({ ...o, [field.id]: !o[field.id] }))}>
                    {openField[field.id] ? "Hide details" : "What you study and where it leads"}
                  </button>
                  <div className={openField[field.id] ? "" : "hidden md:block"}>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <div>
                      <p className="label">You&rsquo;ll study</p>
                      <ul className="muted space-y-1 text-sm">{field.youStudy.map((x) => <li key={x}>• {x}</li>)}</ul>
                    </div>
                    <div>
                      <p className="label">Where it can lead</p>
                      <ul className="space-y-1.5 text-sm">
                        {field.careerSlugs.map((s) => {
                          const c = careerBySlug(s);
                          return c ? (
                            <li key={s} className="flex flex-wrap items-baseline gap-x-2">
                              <Link href={`/careers/${s}/`} className="tap font-semibold text-brand no-underline hover:underline">{c.title} →</Link>
                              <Link href={`/roadmap/?career=${s}`} className="tap text-xs text-grow no-underline hover:underline">6-month roadmap</Link>
                            </li>
                          ) : null;
                        })}
                      </ul>
                      {field.otherPaths.length > 0 && (
                        <>
                          <p className="muted mt-3 text-xs">Other common paths (general directions, no profile yet):</p>
                          <ul className="muted mt-1 space-y-1 text-sm">{field.otherPaths.map((x) => <li key={x}>• {x}</li>)}</ul>
                        </>
                      )}
                    </div>
                  </div>
                  <p className="mt-4 text-sm"><span className="font-medium text-navy">School subjects: </span><span className="muted">{field.schoolSubjects}</span></p>
                  <p className="mt-2 rounded-lg bg-brand-50 p-3 text-sm"><span className="font-medium text-navy">In the AI era: </span>{field.aiNote}</p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </section>

        <section id="countries" className="scroll-mt-24">
          <h2 className="mb-1 text-2xl font-bold">Studying a Bachelor&rsquo;s abroad</h2>
          <p className="muted mb-5 text-sm">Pick a country to see how long a Bachelor&rsquo;s usually takes, how to apply, entry rules and work rights after graduating.</p>
          <div className="mb-6 flex flex-wrap gap-2" role="tablist" aria-label="Country">
            {BACHELOR_COUNTRIES.map((c) => {
              const name = STUDY_COUNTRIES.find((s) => s.code === c.code)!.name;
              return (
                <button key={c.code} type="button" role="tab" aria-selected={country === c.code} onClick={() => setCountry(c.code)} className={`rounded-lg border px-3 py-1.5 text-sm transition-colors ${country === c.code ? "border-brand bg-brand text-white" : "border-line bg-white/[0.04] text-navy-700 hover:border-navy-300"}`}>{name}</button>
              );
            })}
          </div>

          <div key={country} className="card fade-in grid gap-6 p-6 lg:grid-cols-[1fr_18rem]">
            <div className="space-y-4">
              <h3 className="text-xl font-semibold text-navy">{sc.name}</h3>
              <Row label="Usual length">{bc.length}</Row>
              <Row label="Entry">{bc.entry}</Row>
              <Row label="Language">{bc.language}</Row>
              <Row label="Tuition">{sc.tuitionNote} Bachelor&rsquo;s fees are set by each university; check the programme page.</Row>
              <Row label="After you graduate">{bc.afterStudy}</Row>
              <p className="text-sm"><span className="font-medium text-navy">Sources: </span>{bc.sources.map((s, i) => <span key={s.url}>{i > 0 && " · "}<a href={s.url} target="_blank" rel="noopener noreferrer">{s.label}</a></span>)}</p>
            </div>
            <div className="space-y-4">
              <a href={bc.apply.url} target="_blank" rel="noopener noreferrer" className="btn-primary w-full justify-center text-center no-underline">How to apply: {bc.apply.label}</a>
              <div>
                <p className="label">Well-known universities</p>
                <ul className="space-y-1.5 text-sm">{sc.universities.map((u) => <li key={u.url}><a href={u.url} target="_blank" rel="noopener noreferrer">{u.name}</a> <span className="muted">· {u.city}</span></li>)}</ul>
                <p className="muted mt-2 text-xs">Starting points, not a ranking. Check that your subject is offered at Bachelor&rsquo;s level and in a language you can study in.</p>
              </div>
              <Link href="/where-to-study/" className="block text-sm">Compare all 12 countries for your budget →</Link>
            </div>
          </div>
          <div className="mt-6 max-w-3xl space-y-3">
            <ImmigrationDisclaimer />
            <p className="muted text-xs">Rules and portals last checked 21 Dec 2026. Entry requirements depend on your school qualification and change each year, so always confirm on the university&rsquo;s official website.</p>
          </div>
        </section>
      </div>
    </>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1 sm:grid-cols-[9rem_1fr]">
      <span className="text-sm font-medium text-navy">{label}</span>
      <span className="text-sm leading-relaxed">{children}</span>
    </div>
  );
}
