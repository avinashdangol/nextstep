"use client";
import Link from "next/link";
import { setStore, syncSaved, useStore } from "@/lib/store";

export function CareerActions({ slug }: { slug: string }) {
  const { savedCareers, roadmap } = useStore();
  const saved = savedCareers.includes(slug);
  return (
    <div className="mt-6 flex flex-wrap gap-3">
      <Link href={roadmap?.careerSlug === slug ? "/roadmap/" : `/roadmap/?career=${slug}`} className="btn-primary no-underline">
        {roadmap?.careerSlug === slug ? "Open my roadmap" : "Build a roadmap for this career"}
      </Link>
      <button
        className="btn-secondary"
        aria-pressed={saved}
        onClick={() => {
          setStore((s) => ({ savedCareers: saved ? s.savedCareers.filter((x) => x !== slug) : [...s.savedCareers, slug] }));
          syncSaved();
        }}
      >
        {saved ? "Saved ✓" : "Save career"}
      </button>
    </div>
  );
}
