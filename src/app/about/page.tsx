import type { Metadata } from "next";
import { PageHeader } from "@/components/Notice";

export const metadata: Metadata = { title: "About & data policy", description: "How NEXTSTEP works, where its information comes from, and how your data is handled." };

export default function AboutPage() {
  return (
    <>
      <PageHeader eyebrow="About NEXTSTEP" title="A career mentor, not a course shop" intro="NEXTSTEP is a free guidance platform for students, graduates and career changers. It helps you understand yourself, explore realistic options and make a practical plan." />
      <div className="container-page max-w-3xl space-y-8 text-[16px] leading-relaxed text-navy-700">
        <section><h2 className="mb-2 text-xl font-semibold text-navy">How recommendations work</h2><p>The assessment scores your answers across ten interest areas, such as working with data, security, business problems and communication. Each career has a profile across the same areas, plus practical factors like how much coding it needs. Your preferences (for example, avoiding heavy coding or prioritising stability) adjust the results, and every recommendation lists its reasons and cautions. It is a transparent rules-based engine, not a black box.</p></section>
        <section><h2 className="mb-2 text-xl font-semibold text-navy">Where information comes from</h2><p>Programme details and immigration summaries are read from official university and government pages, and each shows the date it was last checked. If an official page doesn't state something, we mark it as not stated instead of guessing. Fees, deadlines and visa rules change often, so always confirm with the official source before you act.</p></section>
        <section><h2 className="mb-2 text-xl font-semibold text-navy">What we never do</h2><ul className="list-disc space-y-1 pl-5"><li>Guarantee salaries, jobs, admission, visas or residency.</li><li>Invent statistics or testimonials.</li><li>Label any career "100% AI-proof".</li><li>Sell courses or take payment for placement.</li></ul></section>
        <section><h2 className="mb-2 text-xl font-semibold text-navy">Your data</h2><p>Without an account, your answers, report, shortlist and roadmap are stored only in your browser on this device. You can clear them from the dashboard at any time. If you create an account, the same data is stored in our database, protected so that only you can read it. The Career Guide runs in your browser, so your questions are not sent anywhere.</p></section>
        <section><h2 className="mb-2 text-xl font-semibold text-navy">Visit counting</h2><p>To see whether the site helps students, we count page visits and clicks on a few main buttons with the free Abacus counter service. We send only the counter name (for example &ldquo;assessment page&rdquo;), never your answers, name or email, and we set no cookies. Like any website request, the counter service can see your IP address.</p></section>
      </div>
    </>
  );
}
