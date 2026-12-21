import type { Metadata } from "next";
import Link from "next/link";
import { CAREERS } from "@/lib/data/careers";
import { PageHeader } from "@/components/Notice";

export const metadata: Metadata = { title: "Career Paths", description: "Honest overviews of 13 technology and business careers: daily work, skills, difficulty, progression and AI impact." };

const DIFF = ["", "Gentle", "Moderate", "Challenging", "Steep", "Very steep"];

export default function CareersPage() {
  return (
    <>
      <PageHeader eyebrow="Career paths" title="Explore careers in technology and business" intro="Each profile explains what the work involves, the skills you'd need, how hard it is to get started and how AI is changing it. Salaries and demand vary by country and change over time, so we don't promise either." />
      <section className="container-page grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {CAREERS.map((c) => (
          <Link key={c.slug} href={`/careers/${c.slug}/`} className="card card-hover flex flex-col p-6 no-underline hover:border-brand/40">
            <h2 className="text-lg font-semibold text-navy">{c.title}</h2>
            <p className="muted mt-2 flex-1 text-sm leading-relaxed">{c.oneLiner}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="chip">Difficulty: {DIFF[c.difficulty]}</span>
              <span className="chip">Coding: {c.codingLevel}</span>
            </div>
          </Link>
        ))}
      </section>
    </>
  );
}
