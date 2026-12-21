"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { answer, GUIDE_SUGGESTIONS, type GuideLink } from "@/lib/guide";
import { useStore } from "@/lib/store";
import { hit } from "@/lib/analytics";

type Msg = { role: "user" | "guide"; text: string; links?: GuideLink[] };
const HISTORY_KEY = "nextstep.guide.history";

/** Free Career Guide: answers instantly in the browser from NEXTSTEP's own data. No account, no API, no cost. */
export function GuideChat() {
  const { report } = useStore();
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  useEffect(() => {
    try { setMessages(JSON.parse(sessionStorage.getItem(HISTORY_KEY) ?? "[]")); } catch { /* ignore */ }
  }, []);
  useEffect(() => {
    sessionStorage.setItem(HISTORY_KEY, JSON.stringify(messages));
    if (first.current) { first.current = false; return; }
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages]);

  function send(text: string) {
    const q = text.trim().slice(0, 500);
    if (!q) return;
    if (messages.length === 0) hit("click-guide-ask");
    const a = answer(q, report);
    setMessages((m) => [...m, { role: "user", text: q }, { role: "guide", text: a.text, links: a.links }]);
    setInput("");
  }

  return (
    <div className="container-page grid max-w-5xl gap-6 lg:grid-cols-[1fr_16rem]">
      <section className="card flex min-h-[28rem] flex-col">
        <div className="flex-1 space-y-4 overflow-y-auto p-5 sm:p-6" aria-live="polite">
          <div className="max-w-[90%] rounded-2xl rounded-bl-md border border-line bg-paper px-4 py-3 text-[15px] leading-relaxed text-navy">
            Hi! I'm the NEXTSTEP Career Guide. Ask me about careers, what to study, or studying abroad. I answer instantly from this site's checked information{report ? " and your assessment results on this device" : ""}.
          </div>
          {messages.map((m, i) => m.role === "user" ? (
            <div key={i} className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-brand px-4 py-3 text-[15px] text-white">{m.text}</div>
          ) : (
            <div key={i} className="fade-in max-w-[90%] rounded-2xl rounded-bl-md border border-line bg-paper px-4 py-3 text-[15px] leading-relaxed text-navy">
              <p className="whitespace-pre-wrap">{m.text}</p>
              {m.links && m.links.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {m.links.map((l) => <Link key={l.href + l.label} href={l.href} className="chip tap py-1.5 text-sm no-underline hover:border-brand/40">{l.label} →</Link>)}
                </div>
              )}
            </div>
          ))}
          <div>
            <p className="muted text-sm">{messages.length ? "More questions:" : "Try one of these, or ask your own question:"}</p>
            <div className="mt-3 flex flex-wrap gap-2">{GUIDE_SUGGESTIONS.filter((s) => !messages.some((m) => m.text === s)).slice(0, messages.length ? 4 : 10).map((s) => <button key={s} type="button" className="chip py-2 text-sm hover:border-brand/40" onClick={() => send(s)}>{s}</button>)}</div>
          </div>
          <div ref={endRef} />
        </div>
        <form className="flex gap-2 border-t border-line p-3" onSubmit={(e) => { e.preventDefault(); send(input); }}>
          <label htmlFor="guide-input" className="sr-only">Your question</label>
          <input id="guide-input" maxLength={500} className="input min-h-[46px]" placeholder="Ask about careers, degrees or countries…" value={input} onChange={(e) => setInput(e.target.value)} />
          <button className="btn-primary" type="submit" disabled={!input.trim()}>Ask</button>
        </form>
      </section>
      <aside className="space-y-4">
        <div className="card p-5 text-sm">
          <p className="font-medium">How this guide works</p>
          <p className="muted mt-1">It's a free guide built on NEXTSTEP's own checked information, not a live AI chat. Your questions stay in your browser and are not sent anywhere.</p>
        </div>
        <div className="card p-5 text-sm">
          <p className="font-medium">Before you decide</p>
          <p className="muted mt-1">Fees, deadlines and visa rules change. Always confirm them on the official university or government website.</p>
        </div>
        {!report && <Link href="/assessment/" className="btn-primary w-full no-underline">Take the assessment</Link>}
        {messages.length > 0 && <button type="button" className="btn-ghost px-0 text-sm" onClick={() => setMessages([])}>Clear conversation</button>}
      </aside>
    </div>
  );
}
