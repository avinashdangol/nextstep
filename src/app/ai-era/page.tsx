import type { Metadata } from "next";
import Link from "next/link";
import { CAREERS } from "@/lib/data/careers";
import { PageHeader } from "@/components/Notice";

export const metadata: Metadata = { title: "Careers in the AI Era", description: "For each career: which tasks AI can automate, which depend on human judgement, and how to use AI well." };

export default function AiEraPage() {
  return (
    <>
      <PageHeader eyebrow="Careers in the AI Era" title="How AI is changing each career" intro={<>No career is "100% AI-proof", and very few disappear overnight. What changes is the mix of tasks. Here's an honest view of what AI handles well, what still depends on people, and how to stay valuable.</>} />
      <nav className="container-page mb-8 flex flex-wrap gap-2" aria-label="Jump to career">
        {CAREERS.map((c) => <a key={c.slug} href={`#${c.slug}`} className="chip no-underline hover:border-brand/40">{c.title}</a>)}
      </nav>
      <div className="container-page space-y-6">
        {CAREERS.map((c) => (
          <section key={c.slug} id={c.slug} className="card scroll-mt-24 p-6 sm:p-8">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-baseline">
              <h2 className="text-xl font-semibold">{c.title}</h2>
              <Link href={`/careers/${c.slug}/`} className="tap text-sm font-semibold text-brand">Full profile →</Link>
            </div>
            <p className="muted mt-2 max-w-3xl">{c.ai.change}</p>
            <div className="mt-6 grid gap-6 text-sm md:grid-cols-2 lg:grid-cols-4">
              <Col title="Tasks AI can automate" items={c.ai.automatable} />
              <Col title="Tasks that need human judgement" items={c.ai.human} />
              <Col title="Skills that make you more valuable" items={c.ai.valuableSkills} />
              <Col title="Using AI effectively in this role" items={c.ai.howToUse} />
            </div>
          </section>
        ))}
      </div>
    </>
  );
}

function Col({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <h3 className="mb-2 font-semibold text-navy">{title}</h3>
      <ul className="space-y-1.5 text-navy-700">{items.map((x) => <li key={x}>• {x}</li>)}</ul>
    </div>
  );
}
