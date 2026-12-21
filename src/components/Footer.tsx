import Link from "next/link";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-line">
      <div className="container-page grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-3">
          <Logo />
          <p className="muted text-sm">Find Your Direction. Build Your Future.</p>
          <p className="muted text-xs">Free career and education guidance. No course selling, no paid placements.</p>
        </div>
        <FooterCol title="Discover" links={[["/assessment/", "Career assessment"], ["/report/", "My report"], ["/careers/", "Career paths"], ["/ai-era/", "Careers in the AI Era"]]} />
        <FooterCol title="Study" links={[["/where-to-study/", "Where can I study?"], ["/masters/", "Master's Finder"], ["/study-abroad/", "Visa & work guides"], ["/advisor/", "AI career advisor"]]} />
        <FooterCol title="You" links={[["/dashboard/", "Dashboard"], ["/roadmap/", "Learning roadmap"], ["/about/", "About & data policy"]]} />
      </div>
      <div className="container-page flex flex-col gap-3 border-t border-line py-6 text-xs text-navy-500 sm:flex-row sm:items-center sm:justify-between">
        <p>NEXTSTEP gives guidance, not guarantees. It never promises salaries, jobs, admission or visas. Always confirm details with official sources.</p>
        <p className="shrink-0 text-sm text-navy-700">
          Designed &amp; built by{" "}
          <a href="https://avinashdangol.github.io" target="_blank" rel="noopener noreferrer" className="font-semibold text-navy hover:text-brand">Avinash Dangol</a>
        </p>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div>
      <h3 className="mb-3 text-sm font-semibold">{title}</h3>
      <ul className="space-y-2 text-sm">
        {links.map(([href, label]) => (
          <li key={href}><Link href={href} className="text-navy-500 no-underline hover:text-navy">{label}</Link></li>
        ))}
      </ul>
    </div>
  );
}
