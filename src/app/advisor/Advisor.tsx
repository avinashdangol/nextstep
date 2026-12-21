"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { advisorEndpoint, getSupabase, supabaseConfigured } from "@/lib/supabase";
import { useSession } from "@/lib/useSession";
import { setStore, syncProfile, useStore } from "@/lib/store";
import { careerBySlug } from "@/lib/data/careers";
import { Notice, PageHeader } from "@/components/Notice";

const SUGGESTIONS = [
  "Which career suits my education?",
  "Should I learn Python or Java?",
  "Is cybersecurity still worth studying?",
  "Will AI replace business analysts?",
  "Which career has better international opportunities?",
  "Should I study Cloud Computing or Information Systems?",
  "I keep losing focus. What should I do?",
  "How can I change from my current profession into IT?",
];

type Msg = { role: "user" | "assistant"; content: string };
const HISTORY_KEY = "nextstep.advisor.history";

export function Advisor() {
  const { session, loading } = useSession();
  const { report, profile, roadmap } = useStore();
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try { setMessages(JSON.parse(sessionStorage.getItem(HISTORY_KEY) ?? "[]")); } catch { /* ignore */ }
  }, []);
  useEffect(() => {
    sessionStorage.setItem(HISTORY_KEY, JSON.stringify(messages));
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages]);

  const share = Boolean(profile.shareWithAdvisor);
  function buildContext(): string | null {
    if (!share) return null;
    const parts: string[] = [];
    if (profile.educationLevel) parts.push(`Education level: ${profile.educationLevel}`);
    if (profile.fieldOfStudy) parts.push(`Field of study: ${profile.fieldOfStudy}`);
    if (profile.currentCountry) parts.push(`Lives in: ${profile.currentCountry}`);
    if (profile.targetCountries?.length) parts.push(`Interested in: ${profile.targetCountries.join(", ")}`);
    if (report) {
      parts.push(`Assessment strengths: ${report.strengths.join(", ") || "none clear"}`);
      parts.push(`Top career matches: ${report.matches.slice(0, 4).map((m) => `${m.title} (${m.fit})`).join(", ")}`);
      parts.push(`Preferences: ${JSON.stringify(report.prefs)}`);
      if (report.gaps.length) parts.push(`Gaps: ${report.gaps.join(" | ")}`);
    }
    if (roadmap) parts.push(`Current roadmap: ${careerBySlug(roadmap.careerSlug)?.title}, ${Object.values(roadmap.done).filter(Boolean).length} tasks done`);
    return parts.join("\n") || null;
  }

  async function send(text: string) {
    const content = text.trim();
    if (!content || busy) return;
    if (content.length > 2000) return setError("Please keep messages under 2,000 characters.");
    const next = [...messages, { role: "user" as const, content }];
    setMessages(next);
    setInput("");
    setBusy(true);
    setError(null);
    try {
      const sb = getSupabase()!;
      const { data } = await sb.auth.getSession();
      const res = await fetch(advisorEndpoint!, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${data.session?.access_token}`, apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY! },
        body: JSON.stringify({ messages: next.slice(-16), context: buildContext() }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error ?? `The advisor returned an error (${res.status}).`);
      setMessages([...next, { role: "assistant", content: json.reply }]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong. Please try again.");
      setMessages(messages); // roll back so the user can retry
      setInput(content);
    } finally {
      setBusy(false);
    }
  }

  const header = <PageHeader eyebrow="AI career advisor" title="Ask a career question" intro="The advisor uses NEXTSTEP's verified data where it has it, labels estimates as estimates, and never invents admission requirements, job statistics or visa rules." />;

  if (!supabaseConfigured) {
    return (
      <>
        {header}
        <div className="container-page max-w-2xl">
          <Notice title="The advisor isn't switched on for this site yet">
            The AI advisor runs on a secure server so that API keys are never exposed in the browser. The site owner needs to connect Supabase and deploy the advisor function (see the README). Meanwhile, your <Link href="/report/">career report</Link>, <Link href="/careers/">career profiles</Link> and <Link href="/ai-era/">Careers in the AI Era</Link> answer many common questions.
          </Notice>
          <h2 className="mt-10 text-lg font-semibold">Questions people often ask</h2>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">{SUGGESTIONS.map((s) => <li key={s} className="card px-4 py-3 text-sm text-navy-700">{s}</li>)}</ul>
        </div>
      </>
    );
  }
  if (loading) return <>{header}<div className="container-page"><p className="muted">Checking your session…</p></div></>;
  if (!session) {
    return (
      <>
        {header}
        <div className="container-page max-w-2xl">
          <div className="card p-8">
            <h2 className="text-lg font-semibold">Sign in to chat with the advisor</h2>
            <p className="muted mt-2 text-sm">A free account keeps the advisor fair for everyone (each account has a daily message limit) and lets it remember your results if you allow it.</p>
            <Link href="/login/?next=/advisor/" className="btn-primary mt-5 no-underline">Sign in or create an account</Link>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      {header}
      <div className="container-page grid max-w-5xl gap-6 lg:grid-cols-[1fr_16rem]">
        <section className="card flex min-h-[28rem] flex-col">
          <div className="flex-1 space-y-4 overflow-y-auto p-5 sm:p-6" aria-live="polite">
            {messages.length === 0 && (
              <div>
                <p className="muted text-sm">Try one of these, or ask your own question:</p>
                <div className="mt-3 flex flex-wrap gap-2">{SUGGESTIONS.map((s) => <button key={s} className="chip py-2 text-sm hover:border-brand/40" onClick={() => send(s)}>{s}</button>)}</div>
              </div>
            )}
            {messages.map((m, i) => (
              <div key={i} className={m.role === "user" ? "ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-brand px-4 py-3 text-[15px] text-white" : "max-w-[90%] whitespace-pre-wrap rounded-2xl rounded-bl-md border border-line bg-paper px-4 py-3 text-[15px] leading-relaxed text-navy"}>
                {m.content}
              </div>
            ))}
            {busy && <div className="muted text-sm">The advisor is thinking…</div>}
            <div ref={endRef} />
          </div>
          {error && <div className="px-5 pb-3"><Notice tone="warn">{error}</Notice></div>}
          <form className="flex gap-2 border-t border-line p-3" onSubmit={(e) => { e.preventDefault(); send(input); }}>
            <label htmlFor="advisor-input" className="sr-only">Your question</label>
            <textarea id="advisor-input" rows={1} maxLength={2000} className="input min-h-[46px] resize-none" placeholder="Ask about careers, skills, degrees or countries…" value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); } }} />
            <button className="btn-primary" type="submit" disabled={busy || !input.trim()}>Send</button>
          </form>
        </section>
        <aside className="space-y-4">
          <div className="card p-5 text-sm">
            <label className="flex cursor-pointer items-start gap-2.5">
              <input type="checkbox" className="mt-0.5 h-4 w-4 accent-[#6A52F5]" checked={share} onChange={(e) => { setStore((s) => ({ profile: { ...s.profile, shareWithAdvisor: e.target.checked } })); syncProfile(); }} />
              <span><span className="font-medium">Share my results with the advisor</span><span className="muted mt-1 block">Sends your assessment summary and education details with each question. Off by default.</span></span>
            </label>
            {share && !report && <p className="muted mt-3">You haven't completed the assessment yet, so only your profile details are shared.</p>}
          </div>
          <div className="card p-5 text-sm">
            <p className="font-medium">How to read answers</p>
            <p className="muted mt-1">"Verified" points come from checked official sources with a date. Anything else is general guidance. Always confirm fees, deadlines and visa rules officially.</p>
          </div>
          {messages.length > 0 && <button className="btn-ghost px-0 text-sm" onClick={() => setMessages([])}>Clear conversation</button>}
        </aside>
      </div>
    </>
  );
}
