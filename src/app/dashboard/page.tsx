"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { careerBySlug } from "@/lib/data/careers";
import { countryName } from "@/lib/data/programmes";
import { loadProgrammes } from "@/lib/programmesRepo";
import { clearStore, setStore, syncProfile, syncSaved, useStore } from "@/lib/store";
import { getSupabase, supabaseConfigured } from "@/lib/supabase";
import { useSession } from "@/lib/useSession";
import type { Programme } from "@/lib/types";
import { Notice } from "@/components/Notice";

const EDUCATION = [["high_school", "Secondary school"], ["bachelor_in_progress", "Studying for a Bachelor's"], ["bachelor", "Bachelor's degree"], ["master", "Master's degree"], ["other", "Other"]];

export default function DashboardPage() {
  const store = useStore();
  const { session } = useSession();
  const [hydrated, setHydrated] = useState(false);
  const [programmes, setProgrammes] = useState<Programme[]>([]);
  useEffect(() => {
    setHydrated(true);
    loadProgrammes().then((r) => setProgrammes(r.programmes));
  }, []);
  if (!hydrated) return <div className="container-page py-24"><p className="muted">Loading your dashboard…</p></div>;

  const { report, roadmap, shortlist, savedCareers } = store;
  const saved = programmes.filter((p) => shortlist.includes(p.id));
  const universities = Array.from(new Map(saved.map((p) => [p.university, p])).values());
  const career = roadmap ? careerBySlug(roadmap.careerSlug) : undefined;
  const totalTasks = career ? career.roadmap.reduce((n, m) => n + m.weeks.length, 0) : 0;
  const doneTasks = roadmap ? Object.values(roadmap.done).filter(Boolean).length : 0;

  return (
    <div className="container-page pb-10 pt-12 sm:pt-16">
      <p className="eyebrow mb-3">Dashboard</p>
      <h1 className="text-3xl font-bold sm:text-4xl">Your NEXTSTEP</h1>
      <p className="muted mt-2">
        {session ? <>Signed in as {session.user.email}. Your progress syncs to your account.</> : supabaseConfigured ? <>Saved on this device. <Link href="/login/">Sign in</Link> to sync across devices.</> : <>Saved privately on this device.</>}
      </p>

      <div className="mt-10 grid gap-6 lg:grid-cols-3">
        <Card title="My Assessment Results" action={report ? { href: "/report/", label: "Full report" } : { href: "/assessment/", label: store.assessment ? "Continue" : "Start" }}>
          {report ? (
            <>
              <p className="text-sm text-navy-700">Completed {new Date(report.createdAt).toLocaleDateString()}</p>
              <p className="mt-3 text-sm font-medium">Top strengths</p>
              <p className="muted text-sm">{report.strengths.join(", ") || "Not clear yet"}</p>
              <Link href="/assessment/" className="mt-4 inline-block text-sm font-semibold text-brand">Retake assessment</Link>
            </>
          ) : store.assessment ? <p className="muted text-sm">In progress: {Object.keys(store.assessment.answers).length} questions answered.</p> : <Empty>Take the 10-minute assessment to see your interest profile.</Empty>}
        </Card>

        <Card title="My Recommended Careers" action={report ? { href: "/report/", label: "Details" } : undefined}>
          {report ? (
            <ul className="space-y-2 text-sm">
              {report.matches.slice(0, 4).map((m) => (
                <li key={m.slug} className="flex justify-between gap-3"><Link href={`/careers/${m.slug}/`}>{m.title}</Link><span className="tabular-nums text-navy-500">{m.fit}</span></li>
              ))}
            </ul>
          ) : <Empty>Recommendations appear after the assessment.</Empty>}
        </Card>

        <Card title="My Learning Roadmap" action={{ href: "/roadmap/", label: roadmap ? "Open" : "Choose" }}>
          {career ? (
            <>
              <p className="font-medium">{career.title}</p>
              <p className="muted mt-1 text-sm">{doneTasks} of {totalTasks} weekly tasks done</p>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-line"><div className="h-full rounded-full bg-grow bg-logo" style={{ width: `${(doneTasks / totalTasks) * 100}%` }} /></div>
            </>
          ) : <Empty>Pick one direction and get a 6-month plan.</Empty>}
        </Card>

        <Card title="My Master's Shortlist" action={{ href: "/masters/", label: "Find more" }}>
          {saved.length ? (
            <ul className="space-y-3 text-sm">
              {saved.map((p) => (
                <li key={p.id} className="flex items-start justify-between gap-3">
                  <span><Link href={`/masters/view/?id=${p.id}`}>{p.name}</Link><span className="muted block text-xs">{p.university}</span></span>
                  <button className="text-xs text-navy-500 hover:text-navy" onClick={() => { setStore((s) => ({ shortlist: s.shortlist.filter((x) => x !== p.id) })); syncSaved(); }} aria-label={`Remove ${p.name}`}>Remove</button>
                </li>
              ))}
            </ul>
          ) : <Empty>Shortlist programmes from the Master's Finder.</Empty>}
        </Card>

        <Card title="Saved Universities">
          {universities.length ? <ul className="space-y-1.5 text-sm">{universities.map((p) => <li key={p.university}><a href={p.universityUrl} target="_blank" rel="noopener noreferrer">{p.university} ↗</a><span className="muted"> · {countryName(p.country)}</span></li>)}</ul> : <Empty>Universities from your shortlist appear here.</Empty>}
        </Card>

        <Card title="Saved Careers" action={{ href: "/careers/", label: "Browse" }}>
          {savedCareers.length ? (
            <ul className="flex flex-wrap gap-2">{savedCareers.map((s) => { const c = careerBySlug(s); return c ? <li key={s}><Link href={`/careers/${s}/`} className="chip no-underline">{c.title}</Link></li> : null; })}</ul>
          ) : <Empty>Save careers you want to keep in mind.</Empty>}
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2"><ProfileForm /></div>
        <div className="space-y-6">
          <Card title="Where can I study?" action={{ href: "/where-to-study/", label: "Open" }}><p className="muted text-sm">12 countries ranked for your budget, language and plans to stay.</p></Card>

          <Card title="What should I study?" action={{ href: "/bachelors/", label: "Open" }}><p className="muted text-sm">Bachelor's subjects matched to your results, and how to apply abroad.</p></Card>
          <Card title="Career Guide" action={{ href: "/advisor/", label: "Open" }}><p className="muted text-sm">Ask about your results, degrees and countries.</p></Card>
          {session && <AccountCard />}
          <Card title="Data on this device">
            <p className="muted text-sm">Clear everything NEXTSTEP has stored in this browser. {session ? "Your account data is not affected." : ""}</p>
            <ClearButton />
          </Card>
        </div>
      </div>
      <div className="mt-6"><FeedbackForm signedIn={Boolean(session)} /></div>
    </div>
  );
}

function Card({ title, action, children }: { title: string; action?: { href: string; label: string }; children: React.ReactNode }) {
  return (
    <section className="card card-hover fade-in p-6">
      <div className="mb-4 flex items-baseline justify-between gap-3">
        <h2 className="font-semibold">{title}</h2>
        {action && <Link href={action.href} className="tap text-sm font-semibold text-brand no-underline hover:underline">{action.label} →</Link>}
      </div>
      {children}
    </section>
  );
}
function Empty({ children }: { children: React.ReactNode }) {
  return <p className="muted text-sm">{children}</p>;
}

function ProfileForm() {
  const { profile } = useStore();
  const [form, setForm] = useState(profile);
  const [status, setStatus] = useState<{ tone: "ok" | "warn"; text: string } | null>(null);
  useEffect(() => setForm(profile), [profile]);
  async function save(e: React.FormEvent) {
    e.preventDefault();
    if ((form.fieldOfStudy ?? "").length > 120) return setStatus({ tone: "warn", text: "Field of study must be under 120 characters." });
    setStore({ profile: form });
    const err = await syncProfile();
    setStatus(err ? { tone: "warn", text: `Saved on this device, but syncing failed: ${err}` } : { tone: "ok", text: "Preferences saved." });
  }
  const targets = ["Germany", "Poland", "Austria", "Finland", "Sweden", "Norway", "Netherlands", "Denmark", "Ireland", "United Kingdom", "Canada", "Australia", "United States", "New Zealand"];
  return (
    <form className="card space-y-4 p-6" onSubmit={save}>
      <h2 className="font-semibold">My Career Profile</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="edu">Education level</label>
          <select id="edu" className="input" value={form.educationLevel ?? ""} onChange={(e) => setForm({ ...form, educationLevel: e.target.value })}>
            <option value="">Prefer not to say</option>
            {EDUCATION.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </div>
        <div><label className="label" htmlFor="field">Field of study</label><input id="field" className="input" maxLength={120} placeholder="e.g. Business Administration" value={form.fieldOfStudy ?? ""} onChange={(e) => setForm({ ...form, fieldOfStudy: e.target.value })} /></div>
        <div><label className="label" htmlFor="country">Country you live in</label><input id="country" className="input" maxLength={60} value={form.currentCountry ?? ""} onChange={(e) => setForm({ ...form, currentCountry: e.target.value })} /></div>
      </div>
      <fieldset>
        <legend className="label">Countries you're considering</legend>
        <div className="flex flex-wrap gap-2">
          {targets.map((t) => {
            const on = form.targetCountries?.includes(t);
            return <button type="button" key={t} aria-pressed={on} className={`chip py-1.5 ${on ? "border-brand bg-brand-50 text-brand" : ""}`} onClick={() => setForm({ ...form, targetCountries: on ? form.targetCountries!.filter((x) => x !== t) : [...(form.targetCountries ?? []), t] })}>{t}</button>;
          })}
        </div>
      </fieldset>
      {supabaseConfigured && <label className="flex items-start gap-2.5 text-sm">
        <input type="checkbox" className="mt-0.5 h-4 w-4 accent-[#6A52F5]" checked={Boolean(form.shareWithAdvisor)} onChange={(e) => setForm({ ...form, shareWithAdvisor: e.target.checked })} />
        Allow the AI advisor to use my profile and assessment results
      </label>}
      {status && <Notice tone={status.tone}>{status.text}</Notice>}
      <button className="btn-primary">Save preferences</button>
    </form>
  );
}

function AccountCard() {
  const [pw, setPw] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const sb = getSupabase()!;
  return (
    <Card title="Account">
      <form className="space-y-3" onSubmit={async (e) => { e.preventDefault(); if (pw.length < 8) return setMsg("Use at least 8 characters."); const { error } = await sb.auth.updateUser({ password: pw }); setMsg(error ? error.message : "Password updated."); setPw(""); }}>
        <label className="label" htmlFor="newpw">New password</label>
        <input id="newpw" type="password" className="input" autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} />
        <button className="btn-secondary w-full py-2 text-sm">Change password</button>
      </form>
      {msg && <p className="muted mt-2 text-sm">{msg}</p>}
      <button className="btn-ghost mt-3 px-0 text-sm" onClick={() => sb.auth.signOut()}>Sign out</button>
    </Card>
  );
}

function ClearButton() {
  const [armed, setArmed] = useState(false);
  return armed ? (
    <div className="mt-3 flex gap-2">
      <button className="btn-secondary border-red-400/40 py-2 text-sm text-red-400" onClick={() => { clearStore(); setArmed(false); }}>Yes, clear it</button>
      <button className="btn-ghost py-2 text-sm" onClick={() => setArmed(false)}>Cancel</button>
    </div>
  ) : (
    <button className="btn-secondary mt-3 py-2 text-sm" onClick={() => setArmed(true)}>Clear device data</button>
  );
}

function FeedbackForm({ signedIn }: { signedIn: boolean }) {
  const [text, setText] = useState("");
  const [msg, setMsg] = useState<{ tone: "ok" | "warn"; text: string } | null>(null);
  if (!supabaseConfigured || !signedIn) return null;
  return (
    <form className="card space-y-3 p-6" onSubmit={async (e) => {
      e.preventDefault();
      if (text.trim().length < 3) return setMsg({ tone: "warn", text: "Please write a little more." });
      const sb = getSupabase()!;
      const { data } = await sb.auth.getSession();
      const { error } = await sb.from("feedback").insert({ user_id: data.session!.user.id, page: "dashboard", message: text.trim().slice(0, 2000) });
      setMsg(error ? { tone: "warn", text: error.message } : { tone: "ok", text: "Thanks! Your feedback was sent." });
      if (!error) setText("");
    }}>
      <h2 className="font-semibold">Send feedback</h2>
      <label htmlFor="fb" className="sr-only">Feedback</label>
      <textarea id="fb" className="input" rows={3} maxLength={2000} placeholder="What would make NEXTSTEP more useful?" value={text} onChange={(e) => setText(e.target.value)} />
      {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}
      <button className="btn-secondary py-2 text-sm">Send</button>
    </form>
  );
}
