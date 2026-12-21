import Link from "next/link";
import { STUDY_COUNTRIES } from "@/lib/data/studyOptions";
import { careerBySlug } from "@/lib/data/careers";

const TYPES: { name: string; who: string; careers: string[] }[] = [
  { name: "Master in Management (MiM / MSc Management)", who: "For recent graduates, often from any subject, with little or no work experience.", careers: ["product-owner", "it-project-manager", "supply-chain-analyst", "operations-manager", "product-manager"] },
  { name: "MBA (Master of Business Administration)", who: "For people who already have work experience. Most MBA programmes ask for several years of it, and fees are usually high. Check each programme.", careers: ["it-project-manager", "technology-consultant", "engineering-manager", "product-manager", "operations-manager"] },
  { name: "MSc Finance or Accounting", who: "For students with strong maths or a business, economics or accounting background.", careers: ["financial-analyst", "accountant"] },
  { name: "MSc Marketing", who: "For students interested in customers, brands and digital channels.", careers: ["digital-marketing-specialist"] },
  { name: "MSc Human Resource Management", who: "For students interested in people, organisations and employment.", careers: ["hr-specialist"] },
  { name: "MSc Supply Chain and Logistics", who: "For students who like planning, numbers and how things move around the world.", careers: ["supply-chain-analyst"] },
  { name: "MSc International Business", who: "For students aiming at international companies, trade and work across cultures.", careers: ["supply-chain-analyst", "digital-marketing-specialist"] },
  { name: "MSc Hospitality or Tourism Management", who: "For students who want to lead in hotels, travel and events.", careers: ["hospitality-manager"] },
];

/** Overview of management Master's types with links to official search portals. */
export function ManagementMasters() {
  return (
    <section id="management" className="container-page scroll-mt-24 pb-16 pt-4">
      <div className="card p-6 sm:p-8">
        <p className="eyebrow mb-2">Management and business</p>
        <h2 className="text-2xl font-bold">Master&rsquo;s degrees in management</h2>
        <p className="muted mt-2 max-w-3xl text-sm leading-relaxed">
          We haven&rsquo;t verified individual management programmes for the list above yet, so we don&rsquo;t show any rather than guess fees or deadlines. Use this overview to choose a type of degree, then search the official portals below.
        </p>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {TYPES.map((t) => (
            <div key={t.name} className="rounded-xl border border-line p-5">
              <h3 className="font-semibold text-navy">{t.name}</h3>
              <p className="muted mt-1 text-sm">{t.who}</p>
              <p className="mt-2 text-sm">
                <span className="text-navy-500">Leads to: </span>
                {t.careers.map((s, i) => {
                  const c = careerBySlug(s);
                  return c ? <span key={s}>{i > 0 && ", "}<Link href={`/careers/${s}/`} className="text-brand">{c.title}</Link></span> : null;
                })}
              </p>
            </div>
          ))}
        </div>
        <h3 className="mt-8 font-semibold text-navy">Search official programme portals</h3>
        <ul className="mt-3 flex flex-wrap gap-2">
          {STUDY_COUNTRIES.map((c) => (
            <li key={c.code}><a href={c.portal.url} target="_blank" rel="noopener noreferrer" className="chip py-1.5 no-underline">{c.name}: {c.portal.label} ↗</a></li>
          ))}
        </ul>
        <p className="muted mt-4 text-xs">Studying a Bachelor&rsquo;s first? See the <Link href="/bachelors/" className="text-brand">Bachelor&rsquo;s guide</Link>, which covers management subjects too.</p>
      </div>
    </section>
  );
}
