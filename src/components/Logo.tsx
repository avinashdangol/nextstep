export function Logo({ className = "" }: { className?: string }) {
  return (
    <span translate="no" className={`notranslate inline-flex items-center gap-2 font-extrabold tracking-tight text-navy ${className}`}>
      <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
        <rect x="2" y="14" width="6" height="8" rx="1.5" fill="#7C66FF" opacity="0.35" />
        <rect x="9" y="9" width="6" height="13" rx="1.5" fill="#7C66FF" opacity="0.65" />
        <rect x="16" y="3" width="6" height="19" rx="1.5" fill="#7C66FF" />
      </svg>
      NEXTSTEP
    </span>
  );
}
