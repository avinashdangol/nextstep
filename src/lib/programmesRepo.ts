"use client";
import { SEED_PROGRAMMES } from "./data/programmes";
import { getSupabase } from "./supabase";
import type { Programme } from "./types";

/* eslint-disable @typescript-eslint/no-explicit-any */
export function fromRow(r: any): Programme {
  return {
    id: r.id,
    university: r.universities?.name ?? "",
    universityUrl: r.universities?.website ?? "",
    city: r.universities?.city ?? "",
    country: r.universities?.country_code ?? "",
    name: r.name,
    subject: r.subject,
    degree: r.degree ?? "",
    language: r.language,
    durationMonths: r.duration_months,
    studyMode: r.study_mode ?? "",
    ects: r.ects,
    tuitionNonEU: r.tuition_non_eu,
    tuitionNonEUAnnualEUR: r.tuition_non_eu_annual_eur,
    freeForNonEU: r.free_for_non_eu,
    tuitionNote: r.tuition_note ?? undefined,
    entryRequirements: r.entry_requirements ?? [],
    englishRequirement: r.english_requirement,
    documents: r.documents ?? [],
    deadline: r.deadline,
    scholarships: r.scholarships,
    programmeUrl: r.programme_url,
    applyUrl: r.apply_url ?? r.programme_url,
    lastChecked: r.last_checked,
    sources: r.sources ?? [],
  };
}

export const PROGRAMME_SELECT = "*, universities(name, website, city, country_code)";

/** Database programmes when Supabase is configured and reachable, otherwise the verified seed list. */
export async function loadProgrammes(): Promise<{ programmes: Programme[]; source: "database" | "seed"; error?: string }> {
  const sb = getSupabase();
  if (!sb) return { programmes: SEED_PROGRAMMES, source: "seed" };
  const { data, error } = await sb.from("programmes").select(PROGRAMME_SELECT).order("name");
  if (error) return { programmes: SEED_PROGRAMMES, source: "seed", error: error.message };
  if (!data?.length) return { programmes: SEED_PROGRAMMES, source: "seed" };
  return { programmes: data.map(fromRow), source: "database" };
}
