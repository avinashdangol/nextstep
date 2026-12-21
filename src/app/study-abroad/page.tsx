import type { Metadata } from "next";
import Link from "next/link";
import { COUNTRY_GUIDES } from "@/lib/data/countries";
import { ImmigrationDisclaimer, PageHeader } from "@/components/Notice";

export const metadata: Metadata = { title: "Study Abroad & Immigration Explorer", description: "Student visas, post-study work options, skilled pathways and qualification recognition in 8 countries, with links to official sources." };

export default function StudyAbroadPage() {
  return (
    <>
      <PageHeader eyebrow="Study abroad & immigration" title="Explore international pathways" intro="Compare how studying, staying to work and moving on to skilled migration work in eight countries. Each page links to the official government source and shows when we last checked it." />
      <div className="container-page mb-8"><div className="max-w-3xl space-y-4"><ImmigrationDisclaimer /><Link href="/where-to-study/" className="card card-hover flex items-center justify-between gap-4 p-5 no-underline"><span><span className="block font-semibold text-navy">Not sure where to go?</span><span className="muted text-sm">Rank the top 10 countries for your budget, language and plans to stay.</span></span><span className="text-brand">→</span></Link></div></div>
      <section className="container-page">
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <caption className="sr-only">Post-study work options by country</caption>
            <thead className="border-b border-line text-navy-500">
              <tr><th scope="col" className="px-5 py-3 font-medium">Country</th><th scope="col" className="px-5 py-3 font-medium">Post-study work (summary)</th><th scope="col" className="px-5 py-3 font-medium">Checked</th></tr>
            </thead>
            <tbody className="divide-y divide-line">
              {COUNTRY_GUIDES.map((c) => (
                <tr key={c.code}>
                  <th scope="row" className="px-5 py-4 align-top font-semibold"><Link href={`/study-abroad/${c.code.toLowerCase()}/`}>{c.name}</Link></th>
                  <td className="px-5 py-4 align-top text-navy-700">{c.postStudyWork}</td>
                  <td className="whitespace-nowrap px-5 py-4 align-top text-navy-500">{c.lastChecked}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
