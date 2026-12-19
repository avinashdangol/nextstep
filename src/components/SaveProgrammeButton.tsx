"use client";
import { setStore, syncSaved, useStore } from "@/lib/store";

export function SaveProgrammeButton({ id, small }: { id: string; small?: boolean }) {
  const { shortlist } = useStore();
  const saved = shortlist.includes(id);
  return (
    <button
      className={`btn-secondary ${small ? "px-3 py-1.5 text-sm" : ""}`}
      aria-pressed={saved}
      onClick={() => {
        setStore((s) => ({ shortlist: saved ? s.shortlist.filter((x) => x !== id) : [...s.shortlist, id] }));
        syncSaved();
      }}
    >
      {saved ? "Shortlisted ✓" : "Add to shortlist"}
    </button>
  );
}
