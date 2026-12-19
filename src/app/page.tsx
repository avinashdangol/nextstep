import Link from "next/link";
import { CAREERS } from "@/lib/data/careers";

const CHALLENGES = [
  { title: "I don't know what career suits me.", body: "A conversational assessment maps your interests, strengths and priorities to realistic technology and business careers.", href: "/assessment/", cta: "Take the assessment" },
  { title: "I keep switching between skills.", body: "Pick one direction and follow a month-by-month roadmap with weekly tasks, so progress builds instead of resetting.", href: "/roadmap/", cta: "See how roadmaps work" },
  { title: "I don't know which Master's to choose.", body: "Compare programmes by country, language, tuition and requirements, using details checked against official university pages.", href: "/masters/", cta: "Open the Master's Finder" },
  { title: "I want to study or work abroad.", body: "Understand student visas, post-study work options and qualification recognition, with links to official government sources.", href: "/study-abroad/", cta: "Explore countries" },
];

const STEPS = [
  ["Understand yourself", "Answer short, two-choice questions. Unsure is always a valid answer."],
  ["Discover your strengths and interests", "See your interest profile and where your instincts point."],
  ["Explore suitable careers", "Get explained recommendations, including careers that may not suit you."],
  ["Compare Master's degrees and universities", "Filter verified programmes and shortlist the ones that fit."],
  ["Build your personal roadmap", "Commit to one direction with weekly tasks and progress tracking."],
];

export default function Home() {
  return (
    <>
      {/* Hero */}
      <section className="container-page grid items-center gap-12 pb-20 pt-14 sm:pt-24 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="fade-in">
          <p className="eyebrow mb-5">Free career & education guidance</p>
          <h1 className="text-4xl font-extrabold leading-[1.05] sm:text-6xl">Feeling Lost About Your Future?</h1>
          <p className="muted mt-6 max-w-xl text-lg leading-relaxed">
            Discover what suits you, find the right degree, explore global opportunities and create a career plan that actually makes sense.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link href="/assessment/" className="btn-primary no-underline">Discover My Direction</Link>
            <Link href="/careers/" className="btn-secondary no-underline">Explore Career Paths</Link>
          </div>
          <p className="muted mt-5 text-sm">About 10 minutes · No sign-up needed · Progress saves automatically</p>
        </div>
        <HeroCard />
      </section>

      {/* Challenges */}
      <section className="border-y border-line bg-white" aria-labelledby="challenges">
        <div className="container-page py-20">
          <h2 id="challenges" className="max-w-2xl text-2xl font-bold sm:text-3xl">Which of these sounds like you?</h2>
          <div className="mt-10 grid gap-5 sm:grid-cols-2">
            {CHALLENGES.map((c, i) => (
              <Link key={c.title} href={c.href} className="card group p-7 no-underline transition-colors hover:border-brand/40">
                <span className="text-sm font-semibold text-navy-300">0{i + 1}</span>
                <h3 className="mt-3 text-lg font-semibold">{c.title}</h3>
                <p className="muted mt-2 leading-relaxed">{c.body}</p>
                <span className="mt-5 inline-block text-sm font-semibold text-brand group-hover:underline">{c.cta} →</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="container-page py-20" aria-labelledby="how">
        <p className="eyebrow mb-3">How NEXTSTEP works</p>
        <h2 id="how" className="max-w-2xl text-2xl font-bold sm:text-3xl">From confusion to a clear plan, in five steps</h2>
        <ol className="mt-12 grid gap-6 md:grid-cols-5">
          {STEPS.map(([title, body], i) => (
            <li key={title} className="relative">
              <div className="mb-4 flex h-9 w-9 items-center justify-center rounded-full border border-line bg-white text-sm font-bold text-brand">{i + 1}</div>
              <h3 className="font-semibold">{title}</h3>
              <p className="muted mt-1.5 text-sm leading-relaxed">{body}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Careers preview */}
      <section className="border-t border-line bg-white" aria-labelledby="careers">
        <div className="container-page py-20">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow mb-3">Career paths</p>
              <h2 id="careers" className="text-2xl font-bold sm:text-3xl">{CAREERS.length} careers explained honestly</h2>
              <p className="muted mt-2 max-w-xl">Day-to-day work, skills, difficulty, progression and how AI is changing each one.</p>
            </div>
            <Link href="/careers/" className="btn-secondary no-underline">View all careers</Link>
          </div>
          <div className="mt-10 flex flex-wrap gap-2">
            {CAREERS.map((c) => (
              <Link key={c.slug} href={`/careers/${c.slug}/`} className="chip py-2 text-sm no-underline hover:border-brand/40">{c.title}</Link>
            ))}
          </div>
        </div>
      </section>

      {/* Principles */}
      <section className="container-page py-20" aria-labelledby="principles">
        <h2 id="principles" className="text-2xl font-bold sm:text-3xl">What we promise, and what we don't</h2>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          <Principle title="Honest guidance" body="We explain why a career is recommended and where it may not fit. We never guarantee salaries, jobs or future demand." />
          <Principle title="Checked information" body="Programme and immigration details link to official sources and show the date they were last checked." />
          <Principle title="Your data, your choice" body="Use everything without an account; progress stays on your device. Sign in only if you want to sync." />
        </div>
      </section>

      <section className="container-page">
        <div className="card flex flex-col items-start justify-between gap-6 p-8 sm:flex-row sm:items-center sm:p-10">
          <div>
            <h2 className="text-2xl font-bold">Ready to find your direction?</h2>
            <p className="muted mt-2">Start with the assessment. You can pause and come back any time.</p>
          </div>
          <Link href="/assessment/" className="btn-primary no-underline">Discover My Direction</Link>
        </div>
      </section>
    </>
  );
}

function Principle({ title, body }: { title: string; body: string }) {
  return (
    <div className="card p-6">
      <h3 className="font-semibold">{title}</h3>
      <p className="muted mt-2 text-sm leading-relaxed">{body}</p>
    </div>
  );
}

function HeroCard() {
  return (
    <div className="card fade-in p-6 shadow-[0_20px_60px_-30px_rgba(15,27,51,0.25)] sm:p-8" aria-hidden="true">
      <p className="text-xs font-semibold uppercase tracking-wider text-navy-300">Question 4 of about 20</p>
      <p className="mt-3 text-lg font-semibold">Which problem would you enjoy solving?</p>
      <div className="mt-5 space-y-2.5">
        <div className="rounded-xl border border-brand bg-brand-50 px-4 py-3 text-sm font-medium">Finding why a computer system is not working</div>
        <div className="rounded-xl border border-line px-4 py-3 text-sm">Understanding why a business process is inefficient</div>
        <div className="flex gap-2 pt-1">
          {["Both", "Neither", "I don't know yet"].map((l) => <span key={l} className="chip">{l}</span>)}
        </div>
      </div>
      <div className="mt-6 h-1.5 overflow-hidden rounded-full bg-line"><div className="h-full w-1/5 rounded-full bg-grow" /></div>
    </div>
  );
}
