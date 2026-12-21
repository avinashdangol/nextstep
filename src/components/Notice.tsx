import type { ReactNode } from "react";

export function Notice({ tone = "info", title, children }: { tone?: "info" | "warn" | "ok"; title?: string; children: ReactNode }) {
  const styles = {
    info: "border-brand-100 bg-brand-50 text-navy-700",
    warn: "border-amber-400/30 bg-amber-400/10 text-amber-100",
    ok: "border-grow/20 bg-grow-50 text-navy-700",
  }[tone];
  return (
    <div role={tone === "warn" ? "alert" : "note"} className={`rounded-xl border px-4 py-3 text-sm ${styles}`}>
      {title && <p className="mb-0.5 font-semibold">{title}</p>}
      <div>{children}</div>
    </div>
  );
}

export function PageHeader({ eyebrow, title, intro }: { eyebrow?: string; title: string; intro?: ReactNode }) {
  return (
    <div className="container-page stagger pb-8 pt-12 sm:pt-16">
      {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
      <h1 className="max-w-3xl text-3xl font-bold sm:text-[2.6rem] sm:leading-[1.1]">{title}</h1>
      {intro && <div className="muted mt-4 max-w-2xl text-[17px] leading-relaxed">{intro}</div>}
    </div>
  );
}

export function ImmigrationDisclaimer() {
  return (
    <Notice tone="warn" title="Rules change often">
      Immigration and visa rules change frequently. This page is orientation only and is not legal advice. Always check the official government source before making decisions. NEXTSTEP never promises visa approval or permanent residency.
    </Notice>
  );
}
