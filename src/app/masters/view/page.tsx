"use client";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { ProgrammeDetail } from "@/components/ProgrammeDetail";
import { Notice } from "@/components/Notice";
import { SEED_PROGRAMMES } from "@/lib/data/programmes";
import { fromRow, PROGRAMME_SELECT } from "@/lib/programmesRepo";
import { getSupabase } from "@/lib/supabase";
import type { Programme } from "@/lib/types";

function View() {
  const id = useSearchParams().get("id");
  const [state, setState] = useState<{ p?: Programme; error?: string; loading: boolean }>({ loading: true });
  useEffect(() => {
    const sb = getSupabase();
    const seed = SEED_PROGRAMMES.find((x) => x.id === id);
    if (!sb || !id) return setState({ p: seed, loading: false });
    sb.from("programmes").select(PROGRAMME_SELECT).eq("id", id).maybeSingle().then(({ data, error }) =>
      setState({ p: data ? fromRow(data) : seed, error: error?.message, loading: false }),
    );
  }, [id]);
  if (state.loading) return <div className="container-page py-24"><p className="muted">Loading programme…</p></div>;
  if (!state.p) return <div className="container-page py-24"><Notice tone="warn" title="Programme not found">{state.error ?? "It may have been removed or unpublished."}</Notice></div>;
  return <ProgrammeDetail p={state.p} />;
}

export default function Page() {
  return <Suspense fallback={<div className="container-page py-24"><p className="muted">Loading…</p></div>}><View /></Suspense>;
}
