"use client";
import { useEffect, useState } from "react";

const DEMO = [
  { q: "Which problem would you enjoy solving?", a: ["Finding why a computer system is not working", "Understanding why a business process is inefficient"] },
  { q: "What would you rather spend your working day doing?", a: ["Building and managing cloud infrastructure", "Designing technology solutions for business problems"] },
  { q: "Which sounds more satisfying?", a: ["Analysing data to find a pattern nobody noticed", "Shipping a feature people use every day"] },
];

/** Decorative, self-playing preview of the assessment. Hidden from assistive tech. */
export function HeroDemo() {
  const [step, setStep] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t1 = setTimeout(() => setPick(step % 2), 1400);
    const t2 = setTimeout(() => { setPick(null); setStep((s) => (s + 1) % DEMO.length); }, 2800);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [step]);
  const d = DEMO[step];
  return (
    <div className="card relative p-6 shadow-[0_30px_80px_-40px_rgba(106,82,245,0.45)] sm:p-8" aria-hidden="true">
      <div className="mb-4 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-navy-300">
        <span>Question {step + 3} of about 20</span>
        <span className="flex gap-1">{[0, 1, 2].map((i) => <span key={i} className="typing-dot h-1.5 w-1.5 rounded-full bg-brand" style={{ animationDelay: `${i * 180}ms` }} />)}</span>
      </div>
      <p key={d.q} className="fade-in text-lg font-semibold">{d.q}</p>
      <div className="mt-5 space-y-2.5">
        {d.a.map((a, i) => (
          <div key={a} className={`rounded-xl border px-4 py-3 text-sm transition-all duration-300 ${pick === i ? "border-brand bg-brand-50 font-medium [animation:selectPulse_700ms_ease-out]" : "border-line"}`}>{a}</div>
        ))}
        <div className="flex gap-2 pt-1">{["Both", "Neither", "I don't know yet"].map((l) => <span key={l} className="chip">{l}</span>)}</div>
      </div>
      <div className="mt-6 h-1.5 overflow-hidden rounded-full bg-line"><div className="h-full rounded-full bg-grow bg-logo transition-all duration-700" style={{ width: `${20 + step * 12 + (pick !== null ? 6 : 0)}%` }} /></div>
    </div>
  );
}
