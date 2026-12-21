"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { careerBySlug } from "@/lib/data/careers";
import { setStore, syncRoadmap, syncSaved, useStore } from "@/lib/store";
import type { CareerMatch } from "@/lib/types";
import { Notice } from "@/components/Notice";
import { ReportActions } from "./ReportActions";
import { Logo } from "@/components/Logo";

const DIFFICULTY = ["", "Gentle", "Moderate", "Challenging", "Steep", "Very steep"];
const BAND = { strong: "Strong fit", explore: "Worth exploring", less: "Less aligned" } as const;

export function ReportView() {
  const { report, savedCareers, roadmap } = useStore();
  const router = useRouter();
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  if (!hydrated) return <div className="container-page py-24"><p className="muted">Loading your report…</p></div>;

  if (!report) {
    return (
      <section className="container-page max-w-2xl py-24">
        <h1 className="text-3xl font-bold">No report yet</h1>
        <p className="muted mt-3">Your personalised career report appears here after you complete the assessment. It takes about 10 minutes and saves as you go.</p>
        <Link href="/assessment/" className="btn-primary mt-8 no-underline">Start the assessment</Link>
      </section>
    );
  }

  const strong = report.matches.filter((m) => m.band === "strong").slice(0, 4);
  const top = strong.length ? strong : report.matches.slice(0, 3);
  const explore = report.matches.filter((m) => !top.includes(m) && m.band !== "less").slice(0, 4);
  const less = report.matches.filter((m) => m.band === "less").slice(-3).reverse();
  const lowConfidence = report.unsureCount >= 5;

  function toggleSave(slug: string) {
    setStore((s) => ({ savedCareers: s.savedCareers.includes(slug) ? s.savedCareers.filter((x) => x !== slug) : [...s.savedCareers, slug] }));
    syncSaved();
  }
  function startRoadmap(slug: string) {
    if (roadmap && roadmap.careerSlug !== slug) {
      router.push(`/roadmap/?career=${slug}`); // the roadmap page asks before replacing existing progress
      return;
    }
    if (!roadmap) {
      setStore({ roadmap: { careerSlug: slug, startedAt: new Date().toISOString(), done: {} } });
      syncRoadmap();
    }
    router.push("/roadmap/");
  }

  return (
    <div className="pb-10">
      <section className="container-page pb-6 pt-12 sm:pt-16">
        <div className="print-only mb-6"><Logo /></div>
        <p className="eyebrow mb-3">Your career report</p>
        <h1 className="text-3xl font-bold sm:text-4xl">Here's where your answers point</h1>
        <p className="muted mt-3 max-w-2xl">Based on {report.answeredCount} answers, created {new Date(report.createdAt).toLocaleDateString()}. This is guidance to help you explore, not a verdict. Your interests can change, and you can retake the assessment any time.</p>
        <ReportActions topTitles={top.slice(0, 3).map((m) => m.title)} />
        <p className="print-only mt-2 text-sm">Find your own direction free at avinashdangol.github.io/nextstep</p>
        {lowConfidence && <div className="mt-5 max-w-2xl"><Notice title="Lower confidence">You answered "I don't know yet" {report.unsureCount} times. That's normal. Treat these results as starting points, read the career pages, and retake the assessment after exploring.</Notice></div>}
      </section>

      <section className="container-page grid gap-6 lg:grid-cols-3">
        <div className="card p-6 lg:col-span-2">
          <h2 className="text-lg font-semibold">Your interest profile</h2>
          <ul className="mt-5 space-y-3">
            {report.topDimensions.map((d) => (
              <li key={d.dim} className="grid grid-cols-[minmax(0,11rem)_1fr_2.5rem] items-center gap-3 text-sm">
                <span className="truncate text-navy-700">{d.label}</span>
                <span className="h-2 overflow-hidden rounded-full bg-line"><span className="bar-fill block h-full rounded-full bg-brand" style={{ width: `${Math.max(2, d.score)}%` }} /></span>
                <span className="text-right tabular-nums text-navy-500">{d.score}</span>
              </li>
            ))}
          </ul>
          <p className="muted mt-4 text-xs">Scores are relative to your own strongest interest (100), not compared with other people.</p>
        </div>
        <div className="space-y-6">
          <div className="card p-6">
            <h2 className="text-lg font-semibold">Identified strengths</h2>
            {report.strengths.length ? <ul className="mt-3 space-y-1.5 text-sm">{report.strengths.map((s) => <li key={s} className="flex gap-2"><span className="text-grow">✓</span>{s}</li>)}</ul> : <p className="muted mt-3 text-sm">No clear strengths stood out yet. Exploring a few careers and retaking the assessment will sharpen this.</p>}
          </div>
          <div className="card p-6">
            <h2 className="text-lg font-semibold">Gaps worth closing</h2>
            {report.gaps.length ? <ul className="mt-3 space-y-2 text-sm text-navy-700">{report.gaps.map((g) => <li key={g}>• {g}</li>)}</ul> : <p className="muted mt-3 text-sm">No major gaps for your top directions.</p>}
          </div>
        </div>
      </section>

      <section className="container-page mt-14">
        <h2 className="text-2xl font-bold">Suitable career directions</h2>
        <p className="muted mt-1">Why each is recommended, what to watch out for, and how hard it is to get started.</p>
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {top.map((m) => <MatchCard key={m.slug} m={m} saved={savedCareers.includes(m.slug)} onSave={() => toggleSave(m.slug)} onRoadmap={() => startRoadmap(m.slug)} active={roadmap?.careerSlug === m.slug} />)}
        </div>
      </section>

      {explore.length > 0 && (
        <section className="container-page mt-14">
          <h2 className="text-2xl font-bold">Careers worth exploring</h2>
          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {explore.map((m) => <MatchCard key={m.slug} m={m} compact saved={savedCareers.includes(m.slug)} onSave={() => toggleSave(m.slug)} onRoadmap={() => startRoadmap(m.slug)} active={roadmap?.careerSlug === m.slug} />)}
          </div>
        </section>
      )}

      {less.length > 0 && (
        <section className="container-page mt-14">
          <h2 className="text-2xl font-bold">Careers that may not suit your preferences</h2>
          <p className="muted mt-1">Not "never". These matched your answers less well today.</p>
          <ul className="mt-5 grid gap-3 md:grid-cols-3">
            {less.map((m) => (
              <li key={m.slug} className="card p-5 text-sm">
                <Link href={`/careers/${m.slug}/`} className="font-semibold text-brand no-underline hover:underline">{m.title} →</Link>
                <p className="muted mt-1">{m.cautions[0] ?? "Your answers leaned towards other kinds of work."}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="no-print container-page mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        <NextCard title="Which Bachelor's fits you?" body="Subjects ranked from these results, and how to apply abroad." href="/bachelors/" />
        <NextCard title="Ask the Career Guide" body="Questions about your results, degrees or countries? Get answers instantly." href="/advisor/" />
        <NextCard title="Where can I study?" body="12 countries ranked for your budget and plans to stay." href="/where-to-study/" />
        <NextCard title="Compare Master's programmes" body="Filter programmes that fit your direction." href="/masters/" />
        <NextCard title="Retake the assessment" body="Answers changed? Run it again any time." href="/assessment/" />
      </section>
      <p className="print-only container-page mt-10 border-t pt-3 text-xs">NEXTSTEP Career · Designed &amp; built by Avinash Dangol · avinashdangol.github.io/nextstep. This report is guidance, not a guarantee of admission, employment or earnings.</p>
    </div>
  );
}

function MatchCard({ m, compact, saved, onSave, onRoadmap, active }: { m: CareerMatch; compact?: boolean; saved: boolean; onSave: () => void; onRoadmap: () => void; active: boolean }) {
  const c = careerBySlug(m.slug)!;
  return (
    <article className="card card-hover fade-in flex flex-col p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <Link href={`/careers/${c.slug}/`} className="text-lg font-semibold text-navy no-underline hover:underline">{c.title}</Link>
          <p className="muted mt-1 text-sm">{c.oneLiner}</p>
        </div>
        <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${m.band === "strong" ? "bg-grow-50 text-grow" : "bg-brand-50 text-brand"}`}>{BAND[m.band]} · {m.fit}</span>
      </div>
      <div className="mt-4 space-y-3 text-sm">
        {m.reasons.length > 0 && <div><p className="font-medium">Why it's recommended</p><ul className="muted mt-1 space-y-0.5">{m.reasons.map((r) => <li key={r}>• {r}</li>)}</ul></div>}
        {m.cautions.length > 0 && <div><p className="font-medium">Keep in mind</p><ul className="muted mt-1 space-y-0.5">{m.cautions.map((r) => <li key={r}>• {r}</li>)}</ul></div>}
        {!compact && (
          <>
            <div><p className="font-medium">Key skills</p><p className="muted mt-1">{c.skills.slice(0, 4).join(" · ")}</p></div>
            <div className="flex flex-wrap gap-2 pt-1">
              <span className="chip">Learning difficulty: {DIFFICULTY[c.difficulty]}</span>
              <span className="chip">Coding: {c.codingLevel}</span>
            </div>
            <div><p className="font-medium">Progression</p><p className="muted mt-1">{c.progression.join(" → ")}</p></div>
            <div><p className="font-medium">AI impact</p><p className="muted mt-1">{c.ai.change}</p></div>
            <div><p className="font-medium">International</p><p className="muted mt-1">{c.international}</p></div>
          </>
        )}
      </div>
      <div className="no-print mt-auto flex flex-wrap gap-2 pt-6">
        {active ? <Link href="/roadmap/" className="btn-primary py-2 text-sm no-underline">Open my roadmap</Link> : <button className="btn-primary py-2 text-sm" onClick={onRoadmap}>Choose this direction</button>}
        <button className="btn-secondary py-2 text-sm" onClick={onSave} aria-pressed={saved}>{saved ? "Saved ✓" : "Save career"}</button>
      </div>
    </article>
  );
}

function NextCard({ title, body, href }: { title: string; body: string; href: string }) {
  return (
    <Link href={href} className="card card-hover p-6 no-underline hover:border-brand/40">
      <h3 className="font-semibold text-navy">{title} →</h3>
      <p className="muted mt-1 text-sm">{body}</p>
    </Link>
  );
}
