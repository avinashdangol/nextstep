export function Logo({ className = "" }: { className?: string }) {
  return (
    <span translate="no" className={`notranslate inline-flex items-center gap-2 ${className}`}>
      <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
        <rect x="2" y="14" width="6" height="8" rx="1.5" fill="#7C66FF" opacity="0.35" />
        <rect x="9" y="9" width="6" height="13" rx="1.5" fill="#7C66FF" opacity="0.65" />
        <rect x="16" y="3" width="6" height="19" rx="1.5" fill="#7C66FF" />
      </svg>
      <span className="flex flex-col leading-none">
        <span className="font-extrabold uppercase tracking-tight text-navy">NEXTSTEP</span>
        <span className="mt-0.5 text-[10px] font-medium lowercase tracking-[0.32em] text-[#A898FF]">career</span>
      </span>
    </span>
  );
}
