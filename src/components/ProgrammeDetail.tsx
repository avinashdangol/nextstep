import Link from "next/link";
import type { Programme } from "@/lib/types";
import { countryName } from "@/lib/data/programmes";
import { SaveProgrammeButton } from "./SaveProgrammeButton";

const NS = <span className="text-navy-300">Not stated – check the official page</span>;

export function ProgrammeDetail({ p }: { p: Programme }) {
  return (
    <article>
      <div className="container-page pb-8 pt-12 sm:pt-16">
        <Link href="/masters/" className="text-sm text-navy-500 no-underline hover:text-navy">← Master's Finder</Link>
        <p className="eyebrow mb-2 mt-5">{p.university}</p>
        <h1 className="max-w-3xl text-3xl font-bold sm:text-4xl">{p.name}</h1>
        <p className="muted mt-3">{p.city}, {countryName(p.country)} · Last checked {p.lastChecked}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a href={p.applyUrl} target="_blank" rel="noopener noreferrer" className="btn-primary no-underline">Official application page ↗</a>
          <a href={p.programmeUrl} target="_blank" rel="noopener noreferrer" className="btn-secondary no-underline">Programme website ↗</a>
          <SaveProgrammeButton id={p.id} />
        </div>
      </div>
      <div className="container-page grid gap-6 lg:grid-cols-3">
        <div className="card p-6 lg:col-span-2">
          <dl className="divide-y divide-line text-[15px]">
            <Row k="University">{p.universityUrl ? <a href={p.universityUrl} target="_blank" rel="noopener noreferrer">{p.university} ↗</a> : p.university}</Row>
            <Row k="Location">{p.city}, {countryName(p.country)}</Row>
            <Row k="Degree">{p.degree || NS}</Row>
            <Row k="Subject">{p.subject}</Row>
            <Row k="Teaching language">{p.language}</Row>
            <Row k="Duration">{p.durationMonths ? `${p.durationMonths} months` : NS}</Row>
            <Row k="Study mode">{p.studyMode || NS}</Row>
            <Row k="ECTS">{p.ects ?? NS}</Row>
            <Row k="Tuition (non-EU)">{p.tuitionNonEU ?? NS}{p.tuitionNote && <p className="muted mt-1 text-sm">{p.tuitionNote}</p>}</Row>
            <Row k="Entry requirements">{p.entryRequirements.length ? <ul className="space-y-1">{p.entryRequirements.map((x) => <li key={x}>• {x}</li>)}</ul> : NS}</Row>
            <Row k="English requirement">{p.englishRequirement ?? NS}</Row>
            <Row k="Required documents">{p.documents.length ? <ul className="space-y-1">{p.documents.map((x) => <li key={x}>• {x}</li>)}</ul> : NS}</Row>
            <Row k="Application deadline">{p.deadline ?? NS}</Row>
            <Row k="Scholarships">{p.scholarships ?? NS}</Row>
          </dl>
        </div>
        <aside className="space-y-6">
          <div className="card p-6 text-sm">
            <h2 className="font-semibold">Sources</h2>
            <ul className="mt-3 space-y-2">{p.sources.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer">{s.label} ↗</a></li>)}</ul>
            <p className="muted mt-4">Last checked: {p.lastChecked}</p>
          </div>
          <div className="rounded-xl border border-amber-400/30 bg-amber-400/10 p-5 text-sm text-amber-100">
            Programme details, fees and deadlines change every year. Always confirm on the university's official website before applying. NEXTSTEP does not process applications and cannot guarantee admission.
          </div>
        </aside>
      </div>
    </article>
  );
}

function Row({ k, children }: { k: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1 py-3 sm:grid-cols-[12rem_1fr] sm:gap-4">
      <dt className="font-medium text-navy-500">{k}</dt>
      <dd className="text-navy">{children}</dd>
    </div>
  );
}
