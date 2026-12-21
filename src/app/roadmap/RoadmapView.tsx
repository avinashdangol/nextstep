"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { CAREERS, careerBySlug } from "@/lib/data/careers";
import { setStore, syncRoadmap, useStore } from "@/lib/store";
import { Notice } from "@/components/Notice";

export function RoadmapView() {
  const { roadmap, report } = useStore();
  const params = useSearchParams();
  const router = useRouter();
  const requested = params.get("career");
  const [hydrated, setHydrated] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  useEffect(() => setHydrated(true), []);
  if (!hydrated) return <div className="container-page py-24"><p className="muted">Loading your roadmap…</p></div>;

  const start = (slug: string) => {
    setStore({ roadmap: { careerSlug: slug, startedAt: new Date().toISOString(), done: {} } });
    syncRoadmap().then(setSyncError);
    router.replace("/roadmap/");
  };

  const requestedCareer = requested ? careerBySlug(requested) : undefined;
  // Switching away from an active roadmap: ask first, and encourage focus.
  if (requestedCareer && roadmap && roadmap.careerSlug !== requestedCareer.slug) {
    const current = careerBySlug(roadmap.careerSlug)!;
    const doneCount = Object.values(roadmap.done).filter(Boolean).length;
    return (
      <section className="container-page max-w-2xl py-20">
        <p className="eyebrow mb-3">Before you switch</p>
        <h1 className="text-3xl font-bold">You're currently following {current.title}</h1>
        <p className="muted mt-4 leading-relaxed">You've completed {doneCount} task{doneCount === 1 ? "" : "s"} so far. Switching often is the most common reason people feel stuck. If something specific isn't working, consider adjusting your pace before changing direction. Switching to {requestedCareer.title} will start a new roadmap and archive your current progress.</p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <button className="btn-primary" onClick={() => router.replace("/roadmap/")}>Keep {current.title}</button>
          <button className="btn-secondary" onClick={() => start(requestedCareer.slug)}>Switch to {requestedCareer.title}</button>
        </div>
      </section>
    );
  }

  if (!roadmap) {
    const suggestions = report ? report.matches.slice(0, 3).map((m) => careerBySlug(m.slug)!) : [];
    return (
      <section className="container-page py-16">
        <p className="eyebrow mb-3">Learning roadmap</p>
        <h1 className="text-3xl font-bold sm:text-4xl">Choose one direction to focus on</h1>
        <p className="muted mt-4 max-w-2xl">A roadmap is a 6-month plan with weekly tasks, free resources and a portfolio project. Pick one career and commit to it for at least three months before reassessing.</p>
        {requestedCareer && (
          <div className="card mt-8 max-w-2xl p-6">
            <h2 className="text-lg font-semibold">{requestedCareer.title}</h2>
            <p className="muted mt-1 text-sm">{requestedCareer.oneLiner}</p>
            <button className="btn-primary mt-5" onClick={() => start(requestedCareer.slug)}>Start this roadmap</button>
          </div>
        )}
        {suggestions.length > 0 && !requestedCareer && (
          <>
            <h2 className="mt-10 text-lg font-semibold">From your report</h2>
            <div className="mt-4 grid gap-4 md:grid-cols-3">
              {suggestions.map((c) => <PickCard key={c.slug} title={c.title} body={c.oneLiner} onPick={() => start(c.slug)} />)}
            </div>
          </>
        )}
        <h2 className="mt-10 text-lg font-semibold">{suggestions.length ? "Or choose any career" : "Choose a career"}</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CAREERS.map((c) => <PickCard key={c.slug} title={c.title} body={c.oneLiner} onPick={() => start(c.slug)} />)}
        </div>
        {!report && <p className="muted mt-8 text-sm">Not sure which? <Link href="/assessment/">Take the assessment</Link> first.</p>}
      </section>
    );
  }

  const career = careerBySlug(roadmap.careerSlug);
  if (!career) return <section className="container-page py-20"><Notice tone="warn">This roadmap's career is no longer available. <button className="underline" onClick={() => setStore({ roadmap: null })}>Choose another</button>.</Notice></section>;

  const keys = career.roadmap.flatMap((m, mi) => m.weeks.map((_, wi) => `m${mi + 1}w${wi + 1}`));
  const doneCount = keys.filter((k) => roadmap.done[k]).length;
  const pct = Math.round((doneCount / keys.length) * 100);
  const monthsSinceStart = Math.floor((Date.now() - new Date(roadmap.startedAt).getTime()) / (30 * 86400000));
  const currentMonth = career.roadmap.findIndex((m, mi) => m.weeks.some((_, wi) => !roadmap.done[`m${mi + 1}w${wi + 1}`]));

  const toggle = (k: string) => {
    setStore((s) => (s.roadmap ? { roadmap: { ...s.roadmap, done: { ...s.roadmap.done, [k]: !s.roadmap.done[k] } } } : {}));
    syncRoadmap().then(setSyncError);
  };

  return (
    <div>
      <section className="container-page pb-8 pt-12 sm:pt-16">
        <p className="eyebrow mb-3">My learning roadmap</p>
        <h1 className="text-3xl font-bold sm:text-4xl">{career.title}</h1>
        <p className="muted mt-2">Started {new Date(roadmap.startedAt).toLocaleDateString()} · {doneCount} of {keys.length} weekly tasks complete</p>
        <div className="mt-5 h-2 max-w-xl overflow-hidden rounded-full bg-line" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Roadmap progress">
          <div className="h-full rounded-full bg-grow bg-logo transition-all" style={{ width: `${pct}%` }} />
        </div>
        <div className="mt-5 max-w-2xl">
          {pct === 100 ? (
            <Notice tone="ok" title="Roadmap complete">You've finished every task. Polish your portfolio project, keep applying, and revisit the assessment if your interests have shifted.</Notice>
          ) : monthsSinceStart >= 1 && doneCount < monthsSinceStart * 2 ? (
            <Notice title="Steady beats fast">You're behind the 4-weeks-per-month pace, and that's fine. Aim for one task a week rather than switching to something new.</Notice>
          ) : (
            <Notice title="Stay focused">Stick with this direction for at least three months. New courses will always look exciting; finishing this plan will move you further.</Notice>
          )}
        </div>
        {syncError && <div className="mt-4 max-w-2xl"><Notice tone="warn" title="Couldn't sync">Progress is saved on this device. Details: {syncError}</Notice></div>}
      </section>

      <section className="container-page grid gap-6 lg:grid-cols-3">
        <ol className="space-y-5 lg:col-span-2">
          {career.roadmap.map((m, mi) => {
            const monthKeys = m.weeks.map((_, wi) => `m${mi + 1}w${wi + 1}`);
            const monthDone = monthKeys.every((k) => roadmap.done[k]);
            return (
              <li key={m.title} className={`card p-6 ${mi === currentMonth ? "border-brand/50" : ""}`}>
                <div className="flex items-baseline justify-between gap-3">
                  <h2 className="text-lg font-semibold">Month {mi + 1}: {m.title}</h2>
                  {monthDone ? <span className="text-sm font-semibold text-grow">Complete ✓</span> : mi === currentMonth ? <span className="text-sm font-semibold text-brand">Current</span> : null}
                </div>
                <ul className="mt-4 space-y-2">
                  {m.weeks.map((w, wi) => {
                    const k = `m${mi + 1}w${wi + 1}`;
                    return (
                      <li key={k}>
                        <label className="flex cursor-pointer items-start gap-3 rounded-lg px-2 py-1.5 hover:bg-paper">
                          <input type="checkbox" className="mt-1 h-4 w-4 accent-[#3DD598]" checked={Boolean(roadmap.done[k])} onChange={() => toggle(k)} />
                          <span className={roadmap.done[k] ? "text-navy-300 line-through" : ""}><span className="font-medium">Week {wi + 1}:</span> {w}</span>
                        </label>
                      </li>
                    );
                  })}
                </ul>
                <div className="mt-4 flex flex-wrap gap-2">
                  {m.resources.map((r) => <a key={r.url} href={r.url} target="_blank" rel="noopener noreferrer" className="chip no-underline hover:border-brand/40">{r.label} ↗</a>)}
                </div>
                {m.project && <p className="mt-4 rounded-lg bg-brand-50 px-4 py-3 text-sm"><span className="font-semibold">Portfolio project:</span> {m.project}</p>}
              </li>
            );
          })}
        </ol>
        <aside className="space-y-6">
          <div className="card p-6">
            <h2 className="text-lg font-semibold">Skills checklist</h2>
            <p className="muted mt-1 text-sm">What employers expect for {career.title} roles.</p>
            <ul className="mt-4 space-y-1.5 text-sm">{career.skills.map((s) => <li key={s}>• {s}</li>)}</ul>
          </div>
          <div className="card p-6">
            <h2 className="text-lg font-semibold">Portfolio tips</h2>
            <ul className="mt-3 space-y-1.5 text-sm text-navy-700">
              <li>• One finished, documented project beats five half-done ones.</li>
              <li>• Explain your decisions and trade-offs in the README.</li>
              <li>• Show the problem, your approach and the result.</li>
            </ul>
          </div>
          <div className="card p-6 text-sm">
            <p className="font-semibold">Need to change direction?</p>
            <p className="muted mt-1">Explore careers first. If you still want to switch, start a new roadmap from that career's page.</p>
            <Link href="/careers/" className="mt-3 inline-block font-semibold text-brand">Browse careers →</Link>
          </div>
        </aside>
      </section>
    </div>
  );
}

function PickCard({ title, body, onPick }: { title: string; body: string; onPick: () => void }) {
  return (
    <div className="card flex flex-col p-5">
      <h3 className="font-semibold">{title}</h3>
      <p className="muted mt-1 flex-1 text-sm">{body}</p>
      <button className="btn-secondary mt-4 py-2 text-sm" onClick={onPick}>Start this roadmap</button>
    </div>
  );
}
