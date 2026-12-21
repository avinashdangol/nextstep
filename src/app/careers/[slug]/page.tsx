import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CAREERS, careerBySlug } from "@/lib/data/careers";
import { CareerActions } from "./CareerActions";

const DIFF = ["", "Gentle", "Moderate", "Challenging", "Steep", "Very steep"];

export function generateStaticParams() {
  return CAREERS.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const c = careerBySlug((await params).slug);
  return c ? { title: c.title, description: c.oneLiner } : {};
}

export default async function CareerPage({ params }: { params: Promise<{ slug: string }> }) {
  const c = careerBySlug((await params).slug);
  if (!c) notFound();
  return (
    <article>
      <div className="container-page pb-8 pt-12 sm:pt-16">
        <Link href="/careers/" className="text-sm text-navy-500 no-underline hover:text-navy">← All careers</Link>
        <h1 className="mt-4 text-3xl font-bold sm:text-4xl">{c.title}</h1>
        <p className="muted mt-3 max-w-2xl text-lg">{c.oneLiner}</p>
        <div className="mt-5 flex flex-wrap gap-2">
          <span className="chip">Learning difficulty: {DIFF[c.difficulty]}</span>
          <span className="chip">Coding: {c.codingLevel}</span>
        </div>
        <CareerActions slug={c.slug} />
      </div>
      <div className="container-page grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Section title="What the work looks like"><ul className="space-y-1.5">{c.dayToDay.map((x) => <li key={x}>• {x}</li>)}</ul></Section>
          <Section title="Technical skills required"><ul className="grid gap-1.5 sm:grid-cols-2">{c.skills.map((x) => <li key={x}>• {x}</li>)}</ul></Section>
          <Section title="Career progression"><ol className="space-y-2">{c.progression.map((x, i) => <li key={x} className="flex gap-3"><span className="font-semibold text-brand">{i + 1}</span>{x}</li>)}</ol></Section>
          <Section title="International opportunities"><p>{c.international}</p></Section>
        </div>
        <aside className="space-y-6">
          <Section title="Impact of AI and automation">
            <p>{c.ai.change}</p>
            <p className="mt-3 font-medium text-navy">Likely automated</p>
            <ul className="mt-1 space-y-1">{c.ai.automatable.map((x) => <li key={x}>• {x}</li>)}</ul>
            <p className="mt-3 font-medium text-navy">Stays with people</p>
            <ul className="mt-1 space-y-1">{c.ai.human.map((x) => <li key={x}>• {x}</li>)}</ul>
            <Link href="/ai-era/" className="tap mt-4 inline-block text-sm font-semibold text-brand">More in Careers in the AI Era →</Link>
          </Section>
          <Section title="6-month learning outline" id="roadmap">
            <ol className="space-y-1.5">{c.roadmap.map((m, i) => <li key={m.title}><span className="font-medium text-navy">Month {i + 1}:</span> {m.title}</li>)}</ol>
            <Link href={`/roadmap/?career=${c.slug}`} className="tap mt-4 inline-block text-sm font-semibold text-brand">See the week-by-week roadmap →</Link>
          </Section>
        </aside>
      </div>
      <p className="container-page muted mt-8 text-xs">Salary, demand and hiring practices vary by country and change over time. NEXTSTEP does not guarantee employment or earnings.</p>
    </article>
  );
}

function Section({ title, children, id }: { title: string; children: React.ReactNode; id?: string }) {
  return (
    <section id={id} className="card scroll-mt-24 p-6">
      <h2 className="mb-3 text-lg font-semibold">{title}</h2>
      <div className="text-[15px] leading-relaxed text-navy-700">{children}</div>
    </section>
  );
}
