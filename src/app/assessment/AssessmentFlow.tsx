"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { QUESTIONS, CHOICE_LABELS } from "@/lib/data/questions";
import { buildReport, nextQuestion, progress, replay } from "@/lib/engine";
import { setStore, syncAssessment, useStore } from "@/lib/store";
import type { Choice } from "@/lib/types";
import { Notice } from "@/components/Notice";
import { AGE_KEYS, hit, trackAgeGroup } from "@/lib/analytics";

export function AssessmentFlow() {
  const store = useStore();
  const router = useRouter();
  const [hydrated, setHydrated] = useState(false);
  const [started, setStarted] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [finishing, setFinishing] = useState(false);
  const [age, setAge] = useState<string | null>(null);
  useEffect(() => setHydrated(true), []);

  const answers = store.assessment?.answers ?? {};
  const state = useMemo(() => replay(answers), [answers]);
  const q = nextQuestion(state);
  const pct = Math.round(progress(state) * 100);
  const answeredIds = QUESTIONS.filter((x) => answers[x.id]).map((x) => x.id);
  const inProgress = answeredIds.length > 0 && !store.assessment?.completed;

  function answer(choice: Choice) {
    if (!q) return;
    if (answeredIds.length === 0) hit("click-assess-start");
    const nextAnswers = { ...answers, [q.id]: choice };
    setStore({ assessment: { answers: nextAnswers, updatedAt: new Date().toISOString(), completed: false, remoteId: store.assessment?.remoteId } });
    syncAssessment().then(setSyncError);
  }

  function back() {
    const last = answeredIds[answeredIds.length - 1];
    if (!last) return;
    const rest = { ...answers };
    delete rest[last];
    // Drop follow-ups that are no longer eligible after removing the answer.
    const rebuilt = replay(rest);
    for (const x of QUESTIONS) if (rest[x.id] && x.when && !x.when(rebuilt)) delete rest[x.id];
    setStore({ assessment: { answers: rest, updatedAt: new Date().toISOString(), completed: false, remoteId: store.assessment?.remoteId } });
  }

  async function finish() {
    setFinishing(true);
    hit("click-assess-finish");
    if (age) trackAgeGroup(age);
    const report = buildReport(state);
    setStore({ report, assessment: { answers, updatedAt: new Date().toISOString(), completed: true, remoteId: store.assessment?.remoteId } });
    const err = await syncAssessment();
    if (err) setSyncError(err);
    router.push("/report/");
  }

  function restart() {
    setStore({ assessment: { answers: {}, updatedAt: new Date().toISOString(), completed: false } });
    setStarted(true);
  }

  useEffect(() => {
    if (!q || !started) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const map: Record<string, Choice> = { "1": "A", "2": "B", "3": "both", "4": "neither", "5": "unsure" };
      if (map[e.key]) answer(map[e.key]);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (!hydrated) return <div className="container-page py-24"><p className="muted">Loading your assessment…</p></div>;

  // Intro / resume screen
  if (!started) {
    return (
      <section className="container-page max-w-2xl py-16 sm:py-24">
        <p className="eyebrow mb-3">Career Discovery Assessment</p>
        <h1 className="text-3xl font-bold sm:text-4xl">Let's understand what suits you</h1>
        <ul className="muted mt-6 space-y-2 text-[17px] leading-relaxed">
          <li>• Short questions with two options. Pick one, both, neither, or "I don't know yet".</li>
          <li>• Follow-up questions adapt to your answers.</li>
          <li>• Your progress saves automatically on this device{store.assessment?.remoteId ? " and your account" : ""}.</li>
          <li>• Takes about 10 minutes. There are no right answers.</li>
        </ul>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          {inProgress ? (
            <>
              <button className="btn-primary" onClick={() => setStarted(true)}>Continue where I left off ({answeredIds.length} answered)</button>
              <button className="btn-secondary" onClick={restart}>Start over</button>
            </>
          ) : store.assessment?.completed ? (
            <>
              <Link href="/report/" className="btn-primary no-underline">View my report</Link>
              <button className="btn-secondary" onClick={restart}>Retake the assessment</button>
            </>
          ) : (
            <button className="btn-primary" onClick={restart}>Start the assessment</button>
          )}
        </div>
      </section>
    );
  }

  return (
    <section className="container-page max-w-2xl py-10 sm:py-16">
      <div className="mb-8">
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="muted">{q ? q.topic : "All done"}</span>
          <span className="muted" aria-live="polite">{pct}% complete</span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Assessment progress">
          <div className="h-full rounded-full bg-grow bg-logo transition-all duration-500" style={{ width: `${pct}%` }} />
        </div>
      </div>

      {q ? (
        <div key={q.id} className="fade-in">
          <h1 className="text-2xl font-bold leading-snug sm:text-3xl">{q.prompt}</h1>
          {q.helper && <p className="muted mt-3">{q.helper}</p>}
          <div className="mt-8 space-y-3" role="group" aria-label="Answer options">
            <OptionButton k="1" label={q.a.label} onClick={() => answer("A")} primary />
            <OptionButton k="2" label={q.b.label} onClick={() => answer("B")} primary />
            <div className="grid gap-3 pt-2 sm:grid-cols-3">
              <OptionButton k="3" label={CHOICE_LABELS.both} onClick={() => answer("both")} />
              <OptionButton k="4" label={CHOICE_LABELS.neither} onClick={() => answer("neither")} />
              <OptionButton k="5" label={CHOICE_LABELS.unsure} onClick={() => answer("unsure")} />
            </div>
          </div>
          <div className="mt-10 flex items-center justify-between">
            <button className="btn-ghost" onClick={back} disabled={answeredIds.length === 0}>← Back</button>
            <Link href="/" className="btn-ghost no-underline">Save and continue later</Link>
          </div>
          <p className="muted mt-6 hidden text-xs sm:block">Tip: use keys 1–5 to answer.</p>
        </div>
      ) : (
        <div className="fade-in">
          <h1 className="text-2xl font-bold sm:text-3xl">You've answered everything</h1>
          <p className="muted mt-3">
            {answeredIds.length} questions answered
            {Object.values(answers).filter((c) => c === "unsure").length > 0 && ", including some \"I don't know yet\" answers, which is completely fine"}.
          </p>
          <fieldset className="mt-8">
            <legend className="text-sm font-medium text-navy">Your age group <span className="muted font-normal">(optional)</span></legend>
            <p className="muted mt-1 text-xs">Only counted anonymously to help us improve NEXTSTEP. It doesn't change your results.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {AGE_KEYS.map(([k, label]) => (
                <button key={k} type="button" aria-pressed={age === k} onClick={() => setAge(age === k ? null : k)} className={`chip py-1.5 ${age === k ? "border-brand bg-brand-50 text-brand" : ""}`}>{label}</button>
              ))}
            </div>
          </fieldset>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <button className="btn-primary" onClick={finish} disabled={finishing}>{finishing ? "Building your report…" : "See my career report"}</button>
            <button className="btn-secondary" onClick={back}>← Change my last answer</button>
          </div>
        </div>
      )}
      {syncError && <div className="mt-6"><Notice tone="warn" title="Couldn't sync to your account">Your answers are still saved on this device. Details: {syncError}</Notice></div>}
    </section>
  );
}

function OptionButton({ label, onClick, primary, k }: { label: string; onClick: () => void; primary?: boolean; k: string }) {
  return (
    <button
      onClick={onClick}
      className={`group flex w-full items-center gap-3 rounded-xl border bg-surface text-left transition-colors hover:border-brand hover:bg-brand-50 ${primary ? "border-line px-5 py-4 text-[16px] font-medium" : "border-line px-4 py-3 text-sm text-navy-700"}`}
    >
      <kbd className="hidden h-6 w-6 shrink-0 items-center justify-center rounded-md border border-line text-xs text-navy-300 group-hover:border-brand group-hover:text-brand sm:flex">{k}</kbd>
      <span>{label}</span>
    </button>
  );
}
