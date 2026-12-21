import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { COUNTRY_GUIDES } from "@/lib/data/countries";
import { ImmigrationDisclaimer } from "@/components/Notice";

const find = (code: string) => COUNTRY_GUIDES.find((c) => c.code.toLowerCase() === code);

export function generateStaticParams() {
  return COUNTRY_GUIDES.map((c) => ({ country: c.code.toLowerCase() }));
}

export async function generateMetadata({ params }: { params: Promise<{ country: string }> }): Promise<Metadata> {
  const c = find((await params).country);
  return c ? { title: `Study and work in ${c.name}`, description: `Student visa, post-study work, skilled pathways and recognition in ${c.name}. Last checked ${c.lastChecked}.` } : {};
}

export default async function CountryPage({ params }: { params: Promise<{ country: string }> }) {
  const c = find((await params).country);
  if (!c) notFound();
  const rows: [string, string][] = [
    ["Tuition", c.tuitionSummary],
    ["Student visa", c.studentVisa],
    ["Post-study work", c.postStudyWork],
    ["Skilled migration pathways", c.skilledPathways],
    ["Occupation lists", c.occupationLists],
    ["Skills assessment / recognition authorities", c.skillsAssessment],
    ["English-language requirements", c.englishTests],
    ["Qualification recognition", c.recognition],
    ["Tuition and living costs", c.costsNote],
  ];
  return (
    <article>
      <div className="container-page pb-8 pt-12 sm:pt-16">
        <Link href="/study-abroad/" className="text-sm text-navy-500 no-underline hover:text-navy">← All countries</Link>
        <h1 className="mt-4 text-3xl font-bold sm:text-4xl">Study and work in {c.name}</h1>
        <p className="muted mt-2">Last checked {c.lastChecked}</p>
        <div className="mt-6 max-w-3xl"><ImmigrationDisclaimer /></div>
      </div>
      <div className="container-page grid gap-6 lg:grid-cols-3">
        <dl className="card divide-y divide-line p-6 lg:col-span-2">
          {rows.map(([k, v]) => (
            <div key={k} className="grid gap-1 py-4 sm:grid-cols-[13rem_1fr] sm:gap-4">
              <dt className="font-medium text-navy-500">{k}</dt>
              <dd className="leading-relaxed text-navy">{v}</dd>
            </div>
          ))}
        </dl>
        <aside className="card h-fit p-6">
          <h2 className="font-semibold">Official sources</h2>
          <ul className="mt-3 space-y-2 text-sm">{c.officialLinks.map((l) => <li key={l.url}><a href={l.url} target="_blank" rel="noopener noreferrer" className="tap">{l.label} ↗</a></li>)}</ul>
          <p className="muted mt-5 text-xs">Figures such as fees, salary thresholds and required funds change regularly, so we link to the official source rather than repeat numbers that may be out of date.</p>
        </aside>
      </div>
    </article>
  );
}
