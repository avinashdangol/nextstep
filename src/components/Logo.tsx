/* eslint-disable @next/next/no-img-element */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <span translate="no" className={`notranslate inline-flex items-center gap-2 ${className}`}>
      <img src={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/logo-mark.png`} alt="" width={36} height={27} className="h-[27px] w-9 shrink-0" />
      <span className="flex flex-col leading-none">
        <span className="font-extrabold uppercase tracking-tight text-navy">NEXTSTEP</span>
        <span className="mt-0.5 text-[11px] font-medium lowercase tracking-[0.3em] text-[#A898FF]">career</span>
      </span>
    </span>
  );
}
