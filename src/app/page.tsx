import Link from "next/link";
import { CAREERS } from "@/lib/data/careers";
import { QUESTIONS } from "@/lib/data/questions";
import { SEED_PROGRAMMES } from "@/lib/data/programmes";
import { STUDY_COUNTRIES } from "@/lib/data/studyOptions";
import { Reveal } from "@/components/Reveal";
import { CountUp } from "@/components/CountUp";
import { HeroDemo } from "@/components/HeroDemo";
import { HeroTiles } from "@/components/HeroTiles";

const CHALLENGES = [
  { title: "I'm finishing school and don't know what to study.", body: "See which Bachelor's subjects fit your interests, the careers they lead to, and how to apply in 12 countries.", href: "/bachelors/", cta: "Open the Bachelor's guide" },
  { title: "I don't know what career suits me.", body: "A conversational assessment maps your interests, strengths and priorities to realistic technology and business careers.", href: "/assessment/", cta: "Take the assessment" },
  { title: "I keep switching between skills.", body: "Pick one direction and follow a month-by-month roadmap with weekly tasks, so progress builds instead of resetting.", href: "/roadmap/", cta: "See how roadmaps work" },
  { title: "I don't know which Master's to choose.", body: "Compare programmes by country, language, tuition and requirements, using details checked against official university pages.", href: "/masters/", cta: "Open the Master's Finder" },
  { title: "I want to study or work abroad.", body: "See which of 12 countries fit your budget and plans to stay after graduating, with post-study work rules from official government sources.", href: "/where-to-study/", cta: "Where can I study?" },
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
      <section className="relative overflow-hidden">
      <div className="hero-grid pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="hero-glow pointer-events-none absolute -top-40 right-[-10%] h-[36rem] w-[36rem] rounded-full" aria-hidden="true" />
      <HeroTiles />
      <div className="container-page relative grid items-center gap-12 pb-20 pt-14 sm:pt-24 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="stagger">
          <p className="eyebrow mb-5">Free career & education guidance</p>
          <h1 className="text-4xl font-extrabold leading-[1.05] sm:text-6xl"><span className="text-gradient">Feeling Lost About</span> <span className="text-logo">Your Future?</span></h1>
          <p className="muted mt-6 max-w-xl text-lg leading-relaxed">
            Discover what suits you, find the right degree, explore global opportunities and create a career plan that actually makes sense.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link href="/assessment/" data-track="hero-discover" className="btn-primary no-underline">Discover My Direction</Link>
            <Link href="/careers/" data-track="hero-careers" className="btn-secondary no-underline">Explore Career Paths</Link>
          </div>
          <p className="muted mt-5 text-sm">About 10 minutes · No sign-up needed · Progress saves automatically</p>
        </div>
        <div className="float-slow"><HeroDemo /></div>
      </div>
      </section>

      {/* Real numbers, not marketing claims */}
      <section className="border-y border-line bg-white/[0.02]" aria-label="What's inside">
        <dl className="container-page grid grid-cols-2 gap-6 py-10 text-center md:grid-cols-4">
          {[
            [QUESTIONS.length, "adaptive questions"],
            [CAREERS.length, "careers explained"],
            [STUDY_COUNTRIES.length, "countries compared"],
            [SEED_PROGRAMMES.length, "verified Master's programmes"],
          ].map(([n, l]) => (
            <div key={l as string}>
              <dt className="sr-only">{l}</dt>
              <dd className="text-3xl font-extrabold text-navy sm:text-4xl"><CountUp to={n as number} /></dd>
              <dd className="muted mt-1 text-sm">{l}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Challenges */}
      <section aria-labelledby="challenges">
        <div className="container-page py-20">
          <h2 id="challenges" className="max-w-2xl text-2xl font-bold sm:text-3xl">Which of these sounds like you?</h2>
          <div className="mt-10 grid gap-5 sm:grid-cols-2">
            {CHALLENGES.map((c, i) => (
              <Reveal key={c.title} delay={i * 80} className={i === CHALLENGES.length - 1 && CHALLENGES.length % 2 === 1 ? "sm:col-span-2" : ""}>
              <Link href={c.href} className="card card-hover group block h-full p-7 no-underline hover:border-brand/40">
                <span className="text-sm font-semibold text-navy-300">0{i + 1}</span>
                <h3 className="mt-3 text-lg font-semibold">{c.title}</h3>
                <p className="muted mt-2 leading-relaxed">{c.body}</p>
                <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-brand">{c.cta} <span className="transition-transform group-hover:translate-x-1">→</span></span>
              </Link>
              </Reveal>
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
            <Reveal as="li" key={title} delay={i * 90} className="relative">
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-brand text-sm font-bold text-white shadow-[0_8px_24px_-8px_rgba(106,82,245,0.8)]">{i + 1}</div>
              <h3 className="font-semibold">{title}</h3>
              <p className="muted mt-1.5 text-sm leading-relaxed">{body}</p>
            </Reveal>
          ))}
        </ol>
      </section>

      {/* Careers preview */}
      <section className="border-t border-line bg-white/[0.02]" aria-labelledby="careers">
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
              <Link key={c.slug} href={`/careers/${c.slug}/`} className="chip py-2 text-sm no-underline transition-all hover:-translate-y-0.5 hover:border-brand/40 hover:text-brand">{c.title}</Link>
            ))}
          </div>
        </div>
      </section>

      {/* Where to study */}
      <section className="container-page pt-20" aria-labelledby="where">
        <Reveal className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <p className="eyebrow mb-3">Study abroad</p>
            <h2 id="where" className="text-2xl font-bold sm:text-3xl">Where can I study, and stay after?</h2>
            <p className="muted mt-3 max-w-xl leading-relaxed">Compare 12 popular countries for studying and building a life afterwards. We weigh tuition for your citizenship, post-study work rights and residency paths, then suggest well-known universities.</p>
            <Link href="/where-to-study/" data-track="home-find-countries" className="btn-primary mt-7 no-underline">Find my countries</Link>
          </div>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {STUDY_COUNTRIES.map((c, i) => (
              <Reveal as="li" key={c.code} delay={i * 50}><Link href="/where-to-study/" className="card card-hover block px-4 py-3 text-sm font-medium text-navy no-underline">{c.name}</Link></Reveal>
            ))}
          </ul>
        </Reveal>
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
        <Reveal className="relative overflow-hidden rounded-2xl border border-white/10 bg-[linear-gradient(135deg,#2B1C7A_0%,#16113A_55%,#0E0B22_100%)] p-8 text-white sm:p-12">
          <div className="hero-glow pointer-events-none absolute -right-20 -top-20 h-80 w-80 rounded-full opacity-60" aria-hidden="true" />
          <div className="relative flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-2xl font-bold text-white sm:text-3xl">Ready to find your direction?</h2>
              <p className="mt-2 text-white/70">Start with the assessment. You can pause and come back any time.</p>
            </div>
            <Link href="/assessment/" data-track="cta-discover" className="btn bg-white text-ink no-underline hover:bg-white/90">Discover My Direction</Link>
          </div>
        </Reveal>
      </section>
    </>
  );
}

function Principle({ title, body }: { title: string; body: string }) {
  return (
    <div className="card card-hover p-6">
      <h3 className="font-semibold">{title}</h3>
      <p className="muted mt-2 text-sm leading-relaxed">{body}</p>
    </div>
  );
}
