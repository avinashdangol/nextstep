"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { getSupabase, supabaseConfigured } from "@/lib/supabase";
import { useSession } from "@/lib/useSession";
import { FINDER_COUNTRIES } from "@/lib/data/programmes";
import { Notice } from "@/components/Notice";

/* eslint-disable @typescript-eslint/no-explicit-any */
type Tab = "overview" | "programmes" | "universities" | "feedback" | "content";

export default function AdminPage() {
  const { session, role, loading } = useSession();
  const [tab, setTab] = useState<Tab>("overview");

  if (!supabaseConfigured) return <Gate title="Admin needs Supabase">Connect Supabase (see README) to manage programmes, universities and feedback.</Gate>;
  if (loading || (session && role === null)) return <div className="container-page py-24"><p className="muted">Checking access…</p></div>;
  if (!session) return <Gate title="Sign in required"><Link href="/login/?next=/admin/">Sign in</Link> with an administrator account.</Gate>;
  if (role !== "admin") return <Gate title="Not authorised">This area is for NEXTSTEP administrators only.</Gate>;

  const tabs: [Tab, string][] = [["overview", "Activity"], ["programmes", "Programmes"], ["universities", "Universities"], ["feedback", "Feedback"], ["content", "Countries, careers & resources"]];
  return (
    <div className="container-page pb-10 pt-12">
      <p className="eyebrow mb-3">Administration</p>
      <h1 className="text-3xl font-bold">Admin dashboard</h1>
      <div className="mt-6 flex flex-wrap gap-2 border-b border-line pb-3" role="tablist">
        {tabs.map(([t, l]) => <button key={t} role="tab" aria-selected={tab === t} className={`rounded-lg px-3 py-2 text-sm font-medium ${tab === t ? "bg-brand text-white" : "text-navy-500 hover:text-navy"}`} onClick={() => setTab(t)}>{l}</button>)}
      </div>
      <div className="mt-8">
        {tab === "overview" && <Overview />}
        {tab === "programmes" && <Programmes />}
        {tab === "universities" && <Universities />}
        {tab === "feedback" && <Feedback />}
        {tab === "content" && <Content />}
      </div>
    </div>
  );
}

function Gate({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="container-page max-w-lg py-24"><h1 className="text-2xl font-bold">{title}</h1><div className="muted mt-3">{children}</div></section>;
}

function Overview() {
  const [stats, setStats] = useState<Record<string, number> | null>(null);
  const [error, setError] = useState<string>();
  useEffect(() => {
    getSupabase()!.rpc("admin_stats").then(({ data, error }) => (error ? setError(error.message) : setStats(data)));
  }, []);
  if (error) return <Notice tone="warn">{error}</Notice>;
  if (!stats) return <p className="muted">Loading…</p>;
  const labels: Record<string, string> = { users: "Registered users", assessments_completed: "Assessments completed", assessments_last_7_days: "Assessments started (7 days)", roadmaps_active: "Active roadmaps", saved_programmes: "Shortlisted programmes", feedback_new: "New feedback" };
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Object.entries(stats).map(([k, v]) => <div key={k} className="card p-6"><p className="muted text-sm">{labels[k] ?? k}</p><p className="mt-2 text-3xl font-bold tabular-nums">{v}</p></div>)}
      <p className="muted text-xs sm:col-span-2 lg:col-span-3">Counts only. Guest usage on devices without an account is not tracked.</p>
    </div>
  );
}

// ------------------------------------------------------------------ programmes
const BLANK = { id: "", university_id: "", name: "", subject: "", degree: "", language: "English", duration_months: "", study_mode: "", ects: "", tuition_non_eu: "", tuition_non_eu_annual_eur: "", free_for_non_eu: "unknown", tuition_note: "", entry_requirements: "", english_requirement: "", documents: "", deadline: "", scholarships: "", programme_url: "", apply_url: "", sources: "", last_checked: new Date().toISOString().slice(0, 10), published: true };

function Programmes() {
  const sb = getSupabase()!;
  const [rows, setRows] = useState<any[]>([]);
  const [unis, setUnis] = useState<any[]>([]);
  const [editing, setEditing] = useState<any | null>(null);
  const [msg, setMsg] = useState<{ tone: "ok" | "warn"; text: string } | null>(null);
  const load = useCallback(async () => {
    const [p, u] = await Promise.all([sb.from("programmes").select("*, universities(name)").order("name"), sb.from("universities").select("*").order("name")]);
    if (p.error || u.error) setMsg({ tone: "warn", text: (p.error ?? u.error)!.message });
    setRows(p.data ?? []);
    setUnis(u.data ?? []);
  }, [sb]);
  useEffect(() => { load(); }, [load]);

  function edit(r: any) {
    setMsg(null);
    setEditing({
      ...BLANK, ...r,
      duration_months: r.duration_months ?? "", ects: r.ects ?? "", tuition_non_eu_annual_eur: r.tuition_non_eu_annual_eur ?? "",
      free_for_non_eu: r.free_for_non_eu === null ? "unknown" : String(r.free_for_non_eu),
      entry_requirements: (r.entry_requirements ?? []).join("\n"), documents: (r.documents ?? []).join("\n"),
      sources: (r.sources ?? []).map((s: any) => `${s.label} | ${s.url}`).join("\n"),
      _existing: true,
    });
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const f = editing;
    const errors: string[] = [];
    if (!/^[a-z0-9-]+$/.test(f.id)) errors.push("ID must be lowercase letters, numbers and hyphens.");
    if (!f.university_id) errors.push("Choose a university.");
    if (!f.name.trim() || !f.subject.trim()) errors.push("Name and subject are required.");
    if (!/^https:\/\//.test(f.programme_url)) errors.push("Programme URL must start with https://");
    if (f.apply_url && !/^https:\/\//.test(f.apply_url)) errors.push("Application URL must start with https://");
    const sources = f.sources.split("\n").map((l: string) => l.trim()).filter(Boolean).map((l: string) => { const [label, url] = l.split("|").map((x) => x.trim()); return { label, url }; });
    if (!sources.length || sources.some((s: any) => !s.url?.startsWith("https://"))) errors.push("Add at least one official source as 'Label | https://…' per line.");
    if (!f.last_checked) errors.push("Last-checked date is required.");
    if (errors.length) return setMsg({ tone: "warn", text: errors.join(" ") });
    const num = (v: string) => (v === "" ? null : Number(v));
    const payload = {
      id: f.id, university_id: f.university_id, name: f.name.trim(), subject: f.subject.trim(), degree: f.degree || null, language: f.language,
      duration_months: num(f.duration_months), study_mode: f.study_mode || null, ects: num(f.ects),
      tuition_non_eu: f.tuition_non_eu || null, tuition_non_eu_annual_eur: num(f.tuition_non_eu_annual_eur),
      free_for_non_eu: f.free_for_non_eu === "unknown" ? null : f.free_for_non_eu === "true", tuition_note: f.tuition_note || null,
      entry_requirements: f.entry_requirements.split("\n").map((x: string) => x.trim()).filter(Boolean),
      english_requirement: f.english_requirement || null,
      documents: f.documents.split("\n").map((x: string) => x.trim()).filter(Boolean),
      deadline: f.deadline || null, scholarships: f.scholarships || null,
      programme_url: f.programme_url, apply_url: f.apply_url || f.programme_url, sources, last_checked: f.last_checked, published: f.published,
      updated_at: new Date().toISOString(),
    };
    const { error } = await sb.from("programmes").upsert(payload);
    if (error) return setMsg({ tone: "warn", text: error.message });
    setMsg({ tone: "ok", text: `Saved ${payload.name}.` });
    setEditing(null);
    load();
  }

  async function remove(id: string) {
    const { error } = await sb.from("programmes").delete().eq("id", id);
    setMsg(error ? { tone: "warn", text: error.message } : { tone: "ok", text: "Programme deleted." });
    setEditing(null);
    load();
  }

  if (editing) {
    const F = (k: string, label: string, props: any = {}) => (
      <div><label className="label" htmlFor={`p-${k}`}>{label}</label><input id={`p-${k}`} className="input" value={editing[k] ?? ""} onChange={(e) => setEditing({ ...editing, [k]: e.target.value })} {...props} /></div>
    );
    const T = (k: string, label: string, hint: string) => (
      <div className="sm:col-span-2"><label className="label" htmlFor={`p-${k}`}>{label}</label><textarea id={`p-${k}`} className="input" rows={3} value={editing[k]} onChange={(e) => setEditing({ ...editing, [k]: e.target.value })} /><p className="muted mt-1 text-xs">{hint}</p></div>
    );
    return (
      <form className="card max-w-4xl space-y-5 p-6" onSubmit={save}>
        <h2 className="text-lg font-semibold">{editing._existing ? "Edit programme" : "Add programme"}</h2>
        <Notice>Only enter details you have checked on the university's official page. Leave a field empty if the university doesn't publish it.</Notice>
        <div className="grid gap-4 sm:grid-cols-2">
          {F("id", "ID (slug)", { readOnly: editing._existing, placeholder: "university-programme-name" })}
          <div>
            <label className="label" htmlFor="p-uni">University</label>
            <select id="p-uni" className="input" value={editing.university_id} onChange={(e) => setEditing({ ...editing, university_id: e.target.value })}>
              <option value="">Select…</option>
              {unis.map((u) => <option key={u.id} value={u.id}>{u.name} ({u.country_code})</option>)}
            </select>
          </div>
          {F("name", "Programme name")}{F("subject", "Subject")}{F("degree", "Degree")}{F("language", "Teaching language")}
          {F("duration_months", "Duration (months)", { type: "number", min: 1, max: 72 })}{F("study_mode", "Study mode")}{F("ects", "ECTS", { type: "number", min: 0, max: 300 })}
          {F("tuition_non_eu", "Tuition for non-EU (as published)")}{F("tuition_non_eu_annual_eur", "Annual tuition in EUR (for filtering)", { type: "number", min: 0 })}
          <div>
            <label className="label" htmlFor="p-free">Free tuition for non-EU?</label>
            <select id="p-free" className="input" value={editing.free_for_non_eu} onChange={(e) => setEditing({ ...editing, free_for_non_eu: e.target.value })}>
              <option value="unknown">Not verified</option><option value="true">Yes (verified)</option><option value="false">No</option>
            </select>
          </div>
          {F("tuition_note", "Tuition note")}{F("english_requirement", "English requirement")}{F("deadline", "Application deadline")}{F("scholarships", "Scholarships")}
          {F("programme_url", "Official programme URL", { type: "url" })}{F("apply_url", "Official application URL", { type: "url" })}
          {F("last_checked", "Last checked", { type: "date" })}
          <label className="flex items-center gap-2 self-end text-sm"><input type="checkbox" checked={editing.published} onChange={(e) => setEditing({ ...editing, published: e.target.checked })} /> Published</label>
          {T("entry_requirements", "Entry requirements", "One per line.")}
          {T("documents", "Required documents", "One per line.")}
          {T("sources", "Official sources", "One per line: Label | https://…")}
        </div>
        {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}
        <div className="flex flex-wrap gap-3">
          <button className="btn-primary">Save programme</button>
          <button type="button" className="btn-secondary" onClick={() => { setEditing(null); setMsg(null); }}>Cancel</button>
          {editing._existing && <DeleteButton onConfirm={() => remove(editing.id)} />}
        </div>
      </form>
    );
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <p className="muted text-sm">{rows.length} programmes</p>
        <button className="btn-primary py-2 text-sm" onClick={() => { setMsg(null); setEditing({ ...BLANK }); }} disabled={!unis.length}>Add programme</button>
      </div>
      {!unis.length && <Notice>Add a university first.</Notice>}
      {msg && <div className="mb-4"><Notice tone={msg.tone}>{msg.text}</Notice></div>}
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-line text-navy-500"><tr><th className="px-4 py-3">Programme</th><th className="px-4 py-3">University</th><th className="px-4 py-3">Tuition (non-EU)</th><th className="px-4 py-3">Deadline</th><th className="px-4 py-3">Checked</th><th /></tr></thead>
          <tbody className="divide-y divide-line">
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="px-4 py-3 font-medium">{r.name}{!r.published && <span className="chip ml-2">Draft</span>}</td>
                <td className="px-4 py-3">{r.universities?.name}</td>
                <td className="max-w-[16rem] truncate px-4 py-3">{r.tuition_non_eu ?? "—"}</td>
                <td className="max-w-[12rem] truncate px-4 py-3">{r.deadline ?? "—"}</td>
                <td className="whitespace-nowrap px-4 py-3">{r.last_checked}</td>
                <td className="px-4 py-3 text-right"><button className="font-semibold text-brand" onClick={() => edit(r)}>Edit</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function DeleteButton({ onConfirm }: { onConfirm: () => void }) {
  const [armed, setArmed] = useState(false);
  return armed ? (
    <span className="flex gap-2"><button type="button" className="btn-secondary text-red-400" onClick={onConfirm}>Confirm delete</button><button type="button" className="btn-ghost" onClick={() => setArmed(false)}>Keep</button></span>
  ) : <button type="button" className="btn-ghost text-red-400" onClick={() => setArmed(true)}>Delete</button>;
}

// ------------------------------------------------------------------ universities
function Universities() {
  const sb = getSupabase()!;
  const [rows, setRows] = useState<any[]>([]);
  const [form, setForm] = useState({ name: "", country_code: "DE", city: "", website: "" });
  const [msg, setMsg] = useState<{ tone: "ok" | "warn"; text: string } | null>(null);
  const load = useCallback(() => sb.from("universities").select("*").order("name").then(({ data }) => setRows(data ?? [])), [sb]);
  useEffect(() => { load(); }, [load]);
  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) return setMsg({ tone: "warn", text: "Name is required." });
    if (!/^https:\/\//.test(form.website)) return setMsg({ tone: "warn", text: "Website must start with https://" });
    const { error } = await sb.from("universities").insert({ ...form, name: form.name.trim() });
    setMsg(error ? { tone: "warn", text: error.message } : { tone: "ok", text: "University added." });
    if (!error) { setForm({ ...form, name: "", city: "", website: "" }); load(); }
  }
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
      <div className="card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line text-navy-500"><tr><th className="px-4 py-3">University</th><th className="px-4 py-3">Country</th><th className="px-4 py-3">City</th><th className="px-4 py-3">Website</th></tr></thead>
          <tbody className="divide-y divide-line">{rows.map((u) => <tr key={u.id}><td className="px-4 py-3 font-medium">{u.name}</td><td className="px-4 py-3">{u.country_code}</td><td className="px-4 py-3">{u.city}</td><td className="px-4 py-3"><a href={u.website} target="_blank" rel="noopener noreferrer">Link ↗</a></td></tr>)}</tbody>
        </table>
      </div>
      <form className="card h-fit space-y-3 p-6" onSubmit={add}>
        <h2 className="font-semibold">Add university</h2>
        <div><label className="label" htmlFor="u-name">Name</label><input id="u-name" className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
        <div><label className="label" htmlFor="u-country">Country</label><select id="u-country" className="input" value={form.country_code} onChange={(e) => setForm({ ...form, country_code: e.target.value })}>{FINDER_COUNTRIES.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}</select></div>
        <div><label className="label" htmlFor="u-city">City</label><input id="u-city" className="input" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} /></div>
        <div><label className="label" htmlFor="u-web">Official website</label><input id="u-web" type="url" className="input" placeholder="https://" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} /></div>
        {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}
        <button className="btn-primary w-full">Add university</button>
      </form>
    </div>
  );
}

// ------------------------------------------------------------------ feedback
function Feedback() {
  const sb = getSupabase()!;
  const [rows, setRows] = useState<any[]>([]);
  const [error, setError] = useState<string>();
  const load = useCallback(() => sb.from("feedback").select("*").order("created_at", { ascending: false }).limit(200).then(({ data, error }) => { setRows(data ?? []); setError(error?.message); }), [sb]);
  useEffect(() => { load(); }, [load]);
  const setStatus = async (id: string, status: string) => {
    const { error } = await sb.from("feedback").update({ status }).eq("id", id);
    if (error) setError(error.message);
    load();
  };
  if (error) return <Notice tone="warn">{error}</Notice>;
  if (!rows.length) return <p className="muted">No feedback yet.</p>;
  return (
    <ul className="space-y-3">
      {rows.map((f) => (
        <li key={f.id} className="card p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-navy-500"><span>{new Date(f.created_at).toLocaleString()} · {f.page}</span><span className="chip">{f.status}</span></div>
          <p className="mt-2 whitespace-pre-wrap text-sm">{f.message}</p>
          <div className="mt-3 flex gap-2">
            {f.status !== "reviewed" && <button className="btn-secondary px-3 py-1.5 text-xs" onClick={() => setStatus(f.id, "reviewed")}>Mark reviewed</button>}
            {f.status !== "resolved" && <button className="btn-secondary px-3 py-1.5 text-xs" onClick={() => setStatus(f.id, "resolved")}>Mark resolved</button>}
          </div>
        </li>
      ))}
    </ul>
  );
}

function Content() {
  return (
    <div className="max-w-3xl space-y-4">
      <Notice title="How content is published">
        Programmes and universities above go live immediately from the database. Country guides, career profiles and learning resources are reviewed content that ships with the site: edit them in <code>src/lib/data/</code> in the GitHub repository (countries.ts, careers.ts, resources.ts). Each change is published automatically by the GitHub Pages workflow, keeping a reviewable history of every edit to sensitive information like visa rules.
      </Notice>
      <ul className="card divide-y divide-line text-sm">
        <li className="p-4"><span className="font-medium">Countries & immigration:</span> src/lib/data/countries.ts – update text, official links and the lastChecked date together.</li>
        <li className="p-4"><span className="font-medium">Careers & AI-era content:</span> src/lib/data/careers.ts</li>
        <li className="p-4"><span className="font-medium">Learning resources:</span> src/lib/data/resources.ts</li>
        <li className="p-4"><span className="font-medium">Assessment questions:</span> src/lib/data/questions.ts (run <code>npm test</code> after changes)</li>
      </ul>
    </div>
  );
}
