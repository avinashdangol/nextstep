"use client";
import { useEffect, useState } from "react";

const SITE = "https://avinashdangol.github.io/nextstep";
const SHARE_URL = `${SITE}/assessment/`;

/** Save the report as a PDF (through the browser's own print dialog) and share NEXTSTEP with friends.
 *  The report itself lives only on this device, so shares carry the free assessment link, not personal answers. */
export function ReportActions({ topTitles }: { topTitles: string[] }) {
  const [canShare, setCanShare] = useState(false);
  const [copied, setCopied] = useState(false);
  useEffect(() => setCanShare(typeof navigator !== "undefined" && typeof navigator.share === "function"), []);

  const text = topTitles.length
    ? `My top career matches on NEXTSTEP: ${topTitles.join(", ")}. Find your direction for free:`
    : "Find your career direction for free on NEXTSTEP:";
  const wa = `https://wa.me/?text=${encodeURIComponent(`${text} ${SHARE_URL}`)}`;
  const fb = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(SHARE_URL)}`;

  async function nativeShare() {
    try { await navigator.share({ title: "NEXTSTEP career", text, url: SHARE_URL }); } catch { /* cancelled */ }
  }
  async function copy() {
    try { await navigator.clipboard.writeText(`${text} ${SHARE_URL}`); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* clipboard blocked */ }
  }

  return (
    <div className="no-print mt-6 flex flex-wrap items-center gap-3">
      <button type="button" data-track="report-pdf" onClick={() => window.print()} className="btn-primary">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3v12m0 0-4-4m4 4 4-4M5 21h14" /></svg>
        Save as PDF
      </button>
      <a href={wa} target="_blank" rel="noopener" data-track="report-whatsapp" className="btn-secondary no-underline">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="#3DD598" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.3 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.5-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.8s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .5l-.3.5-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.3 1.6 2.1 1.1 1 2 1.3 2.3 1.4.3.2.5.1.6-.1l.9-1c.2-.3.4-.2.6-.1l2 1c.3.1.5.2.5.3.1.1.1.6-.1 1.2Z" /></svg>
        WhatsApp
      </a>
      <a href={fb} target="_blank" rel="noopener" data-track="report-facebook" className="btn-secondary no-underline">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="#5B8DEF" aria-hidden="true"><path d="M24 12a12 12 0 1 0-13.9 11.9v-8.4H7.1V12h3V9.4c0-3 1.8-4.7 4.5-4.7 1.3 0 2.7.2 2.7.2v3h-1.5c-1.5 0-2 .9-2 1.9V12h3.4l-.5 3.5h-2.9v8.4A12 12 0 0 0 24 12Z" /></svg>
        Facebook
      </a>
      {canShare
        ? <button type="button" data-track="report-share" onClick={nativeShare} className="btn-secondary">More…</button>
        : <button type="button" data-track="report-copy" onClick={copy} className="btn-secondary">{copied ? "Link copied" : "Copy link"}</button>}
      <p className="muted w-full text-xs">Shares send the free assessment link, not your answers. Your report stays on this device. To save it, choose "Save as PDF" as the printer.</p>
    </div>
  );
}
