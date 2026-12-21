"use client";

import { useCallback, useEffect, useState } from "react";
import { CLICK_KEYS, PAGE_KEYS, getCount, isOptedOut, pageKey, setOptedOut, today } from "@/lib/analytics";
import { PageHeader } from "@/components/Notice";

type Row = { key: string; label: string; value: number | null | undefined };

function lastDays(n: number): string[] {
  const out: string[] = [];
  for (let i = n - 1; i >= 0; i--) out.push(today(new Date(Date.now() - i * 86400000)));
  return out;
}

// The counter service allows 30 requests per 10 seconds, so fetch in small batches.
async function fetchAll(keys: string[]): Promise<Record<string, number | null>> {
  const out: Record<string, number | null> = {};
  for (let i = 0; i < keys.length; i += 8) {
    const batch = keys.slice(i, i + 8);
    const vals = await Promise.all(batch.map(getCount));
    batch.forEach((k, j) => (out[k] = vals[j]));
    if (i + 8 < keys.length) await new Promise((r) => setTimeout(r, 2600));
  }
  return out;
}

// SHA-256 of the stats password. This only keeps casual visitors out: the site has no server,
// and the counters themselves are public. Ask to change it by replacing this hash.
const PASS_HASH = "95b84f95feb66186d124cbe2452c7d0e83105dbe24538ea7e224bd55882a1567";
const UNLOCK_KEY = "nextstep.stats-unlocked";

async function sha256(text: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function StatsView() {
  const [unlocked, setUnlocked] = useState<boolean | null>(null);
  useEffect(() => {
    try {
      setUnlocked(localStorage.getItem(UNLOCK_KEY) === PASS_HASH);
    } catch {
      setUnlocked(false);
    }
  }, []);
  if (unlocked === null) return null;
  if (!unlocked) return <Unlock onDone={() => setUnlocked(true)} />;
  return <Stats onLock={() => { try { localStorage.removeItem(UNLOCK_KEY); } catch {} setUnlocked(false); }} />;
}

function Unlock({ onDone }: { onDone: () => void }) {
  const [pw, setPw] = useState("");
  const [error, setError] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if ((await sha256(pw.trim())) === PASS_HASH) {
      try { localStorage.setItem(UNLOCK_KEY, PASS_HASH); } catch {}
      setOptedOut(true); // the owner's own visits stop counting on this device
      onDone();
    } else setError(true);
  }
  return (
    <section className="container-page max-w-md py-24">
      <h1 className="text-2xl font-bold">Visitor stats</h1>
      <p className="muted mt-2">This page is for the site owner.</p>
      <form onSubmit={submit} className="mt-6 space-y-3">
        <label className="label" htmlFor="stats-pw">Password</label>
        <input id="stats-pw" type="password" autoComplete="current-password" className="input" value={pw} onChange={(e) => { setPw(e.target.value); setError(false); }} />
        {error && <p className="text-sm text-red-700">That password isn&rsquo;t right.</p>}
        <button className="btn-primary" type="submit">Open stats</button>
      </form>
    </section>
  );
}

function Stats({ onLock }: { onLock: () => void }) {
  const days = lastDays(7);
  const [data, setData] = useState<Record<string, number | null> | null>(null);
  const [loading, setLoading] = useState(false);
  const [optOut, setOpt] = useState(false);
  const [updated, setUpdated] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const keys = ["visitors", "visits", ...days.map((d) => `day-${d}`), ...PAGE_KEYS.map(([p]) => pageKey(p)), ...CLICK_KEYS.map(([k]) => `click-${k}`)];
    setData(await fetchAll(keys));
    setUpdated(new Date().toLocaleTimeString());
    setLoading(false);
  }, []);

  useEffect(() => {
    setOpt(isOptedOut());
    load();
  }, [load]);

  const v = (k: string) => (data ? data[k] : undefined);
  const fmt = (n: number | null | undefined) => (n === undefined ? "…" : n === null ? "n/a" : n.toLocaleString());
  const pages: Row[] = PAGE_KEYS.map(([p, label]) => ({ key: p, label, value: v(pageKey(p)) }));
  const clicks: Row[] = CLICK_KEYS.map(([k, label]) => ({ key: k, label, value: v(`click-${k}`) }));
  const dayVals = days.map((d) => v(`day-${d}`) ?? 0);
  const maxDay = Math.max(1, ...dayVals);

  return (
    <>
      <PageHeader eyebrow="Owner tools" title="Visitor stats" intro="Approximate counts of visits and clicks since counting started. This page isn't in the menu; bookmark it." />
      <div className="container-page space-y-8 pb-16">
        <div className="flex flex-wrap items-center gap-3">
          <button className="btn-primary" onClick={load} disabled={loading}>{loading ? "Loading… (about 10 seconds)" : "Refresh"}</button>
          {updated && <span className="muted text-sm">Updated {updated}</span>}
          <button className="btn-secondary ml-auto" onClick={onLock}>Lock this page</button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Stat label="Different browsers that visited" value={fmt(v("visitors"))} />
          <Stat label="Visits (sessions)" value={fmt(v("visits"))} />
        </div>

        <section className="card p-6">
          <h2 className="mb-4 font-semibold text-navy">Visits in the last 7 days (UTC)</h2>
          <div className="flex h-40 items-end gap-2">
            {days.map((d, i) => (
              <div key={d} className="flex flex-1 flex-col items-center gap-1">
                <span className="text-xs font-medium text-navy">{data ? dayVals[i] : "…"}</span>
                <div className="w-full rounded-t bg-brand" style={{ height: `${(dayVals[i] / maxDay) * 100}%`, minHeight: 2 }} />
                <span className="muted text-[11px]">{d.slice(5)}</span>
              </div>
            ))}
          </div>
        </section>

        <div className="grid gap-6 lg:grid-cols-2">
          <Table title="Page views (once per page per visit)" rows={pages} fmt={fmt} />
          <Table title="Clicks and assessment progress" rows={clicks} fmt={fmt} />
        </div>

        <section className="card space-y-3 p-6 text-sm">
          <h2 className="font-semibold text-navy">Good to know</h2>
          <ul className="muted list-disc space-y-1.5 pl-5">
            <li>Counts are approximate. Ad blockers and privacy browsers stop some visits from being counted.</li>
            <li>The counters are public, so anyone who knows their names could add fake hits. Treat sudden jumps with caution.</li>
            <li>&ldquo;Different browsers&rdquo; is not exactly people: the same person on a phone and a laptop counts twice, and clearing browser data counts again.</li>
            <li>Counters that get no visits for 6 months are deleted by the counter service.</li>
            <li>Visits from localhost are never counted.</li>
          </ul>
          <label className="flex items-center gap-2 pt-2 text-navy">
            <input type="checkbox" className="h-4 w-4 accent-[#2457D6]" checked={optOut} onChange={(e) => { setOptedOut(e.target.checked); setOpt(e.target.checked); }} />
            Don&rsquo;t count my own visits on this device
          </label>
        </section>
      </div>
    </>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="card p-6">
      <div className="text-3xl font-semibold text-navy">{value}</div>
      <div className="muted mt-1 text-sm">{label}</div>
    </div>
  );
}

function Table({ title, rows, fmt }: { title: string; rows: Row[]; fmt: (n: number | null | undefined) => string }) {
  return (
    <section className="card p-6">
      <h2 className="mb-3 font-semibold text-navy">{title}</h2>
      <table className="w-full text-sm">
        <tbody>
          {rows.map((r) => (
            <tr key={r.key} className="border-t border-line first:border-0">
              <td className="py-2 pr-4 text-navy-700">{r.label}</td>
              <td className="py-2 text-right font-medium text-navy">{fmt(r.value)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
