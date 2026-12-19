"use client";
// Device storage (localStorage) with optional write-through sync to Supabase for signed-in users.
import { useSyncExternalStore } from "react";
import type { Choice, Report } from "./types";
import { getSupabase } from "./supabase";

export interface Profile {
  educationLevel?: string;
  fieldOfStudy?: string;
  currentCountry?: string;
  targetCountries?: string[];
  shareWithAdvisor?: boolean;
}
export interface StoreData {
  assessment: { answers: Record<string, Choice>; updatedAt: string; completed: boolean; remoteId?: string } | null;
  report: Report | null;
  shortlist: string[];
  savedCareers: string[];
  roadmap: { careerSlug: string; startedAt: string; done: Record<string, boolean>; remoteId?: string } | null;
  profile: Profile;
}

const KEY = "nextstep.v1";
const EMPTY: StoreData = { assessment: null, report: null, shortlist: [], savedCareers: [], roadmap: null, profile: {} };

let cache: StoreData | null = null;
const listeners = new Set<() => void>();

function read(): StoreData {
  if (cache) return cache;
  if (typeof window === "undefined") return EMPTY;
  try {
    cache = { ...EMPTY, ...JSON.parse(window.localStorage.getItem(KEY) ?? "{}") };
  } catch {
    cache = { ...EMPTY };
  }
  return cache!;
}

export function getStore(): StoreData {
  return read();
}

export function setStore(patch: Partial<StoreData> | ((s: StoreData) => Partial<StoreData>)) {
  const current = read();
  const next = { ...current, ...(typeof patch === "function" ? patch(current) : patch) };
  cache = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage full or disabled: keep in memory */
  }
  listeners.forEach((l) => l());
}

export function clearStore() {
  cache = { ...EMPTY };
  window.localStorage.removeItem(KEY);
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null;
      l();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", onStorage);
  };
}

export function useStore(): StoreData {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

// ------------------------------------------------------------------ cloud sync (signed-in users)

async function currentUserId(): Promise<string | null> {
  const sb = getSupabase();
  if (!sb) return null;
  const { data } = await sb.auth.getSession();
  return data.session?.user.id ?? null;
}

/** Save assessment answers (and report when complete). Errors are returned, never thrown, so the UI can show them. */
export async function syncAssessment(): Promise<string | null> {
  const sb = getSupabase();
  const uid = await currentUserId();
  if (!sb || !uid) return null;
  const s = read();
  if (!s.assessment) return null;
  let id = s.assessment.remoteId;
  if (!id) {
    const { data, error } = await sb.from("assessments").insert({ user_id: uid }).select("id").single();
    if (error) return error.message;
    id = data.id as string;
    setStore((st) => ({ assessment: st.assessment ? { ...st.assessment, remoteId: id } : null }));
  }
  const rows = Object.entries(s.assessment.answers).map(([question_id, choice]) => ({ assessment_id: id, question_id, choice }));
  if (rows.length) {
    const { error } = await sb.from("assessment_answers").upsert(rows);
    if (error) return error.message;
  }
  if (s.assessment.completed && s.report) {
    const r = s.report;
    const e1 = (await sb.from("assessments").update({ status: "completed", completed_at: new Date().toISOString() }).eq("id", id)).error;
    const e2 = (
      await sb.from("career_profiles").upsert({
        user_id: uid,
        assessment_id: id,
        top_dimensions: r.topDimensions,
        strengths: r.strengths,
        gaps: r.gaps,
        preferences: r.prefs,
        updated_at: new Date().toISOString(),
      })
    ).error;
    const e3 = (
      await sb.from("career_recommendations").upsert(
        r.matches.map((m) => ({ assessment_id: id, user_id: uid, career_slug: m.slug, fit: m.fit, band: m.band, reasons: m.reasons, cautions: m.cautions })),
        { onConflict: "assessment_id,career_slug" },
      )
    ).error;
    const err = e1 ?? e2 ?? e3;
    if (err) return err.message;
  }
  return null;
}

export async function syncSaved(): Promise<string | null> {
  const sb = getSupabase();
  const uid = await currentUserId();
  if (!sb || !uid) return null;
  const s = read();
  const d1 = await sb.from("saved_programmes").delete().eq("user_id", uid).not("programme_id", "in", `(${s.shortlist.map((x) => `"${x}"`).join(",") || '""'})`);
  if (d1.error) return d1.error.message;
  if (s.shortlist.length) {
    const { error } = await sb.from("saved_programmes").upsert(s.shortlist.map((programme_id) => ({ user_id: uid, programme_id })));
    if (error) return error.message;
  }
  const d2 = await sb.from("saved_careers").delete().eq("user_id", uid).not("career_slug", "in", `(${s.savedCareers.map((x) => `"${x}"`).join(",") || '""'})`);
  if (d2.error) return d2.error.message;
  if (s.savedCareers.length) {
    const { error } = await sb.from("saved_careers").upsert(s.savedCareers.map((career_slug) => ({ user_id: uid, career_slug })));
    if (error) return error.message;
  }
  return null;
}

export async function syncRoadmap(): Promise<string | null> {
  const sb = getSupabase();
  const uid = await currentUserId();
  if (!sb || !uid) return null;
  const r = read().roadmap;
  if (!r) {
    const { error } = await sb.from("learning_roadmaps").update({ active: false }).eq("user_id", uid).eq("active", true);
    return error?.message ?? null;
  }
  let id = r.remoteId;
  if (!id) {
    await sb.from("learning_roadmaps").update({ active: false }).eq("user_id", uid).eq("active", true);
    const { data, error } = await sb.from("learning_roadmaps").insert({ user_id: uid, career_slug: r.careerSlug, started_at: r.startedAt }).select("id").single();
    if (error) return error.message;
    id = data.id as string;
    setStore((st) => ({ roadmap: st.roadmap ? { ...st.roadmap, remoteId: id } : null }));
  }
  const rows = Object.entries(r.done).map(([task_key, done]) => ({ roadmap_id: id, task_key, done, done_at: done ? new Date().toISOString() : null }));
  if (rows.length) {
    const { error } = await sb.from("roadmap_tasks").upsert(rows);
    if (error) return error.message;
  }
  return null;
}

export async function syncProfile(): Promise<string | null> {
  const sb = getSupabase();
  const uid = await currentUserId();
  if (!sb || !uid) return null;
  const p = read().profile;
  const { error } = await sb.from("user_profiles").upsert({
    user_id: uid,
    education_level: p.educationLevel || null,
    field_of_study: p.fieldOfStudy || null,
    current_country: p.currentCountry || null,
    target_countries: p.targetCountries ?? [],
    share_with_advisor: Boolean(p.shareWithAdvisor),
    updated_at: new Date().toISOString(),
  });
  return error?.message ?? null;
}

/** After sign-in: pull cloud data into this device where the device has none, then push everything. */
export async function pullThenPush(): Promise<string | null> {
  const sb = getSupabase();
  const uid = await currentUserId();
  if (!sb || !uid) return null;
  const s = read();
  const [prof, saved, careers, roadmap, assess] = await Promise.all([
    sb.from("user_profiles").select("*").eq("user_id", uid).maybeSingle(),
    sb.from("saved_programmes").select("programme_id").eq("user_id", uid),
    sb.from("saved_careers").select("career_slug").eq("user_id", uid),
    sb.from("learning_roadmaps").select("id, career_slug, started_at, roadmap_tasks(task_key, done)").eq("user_id", uid).eq("active", true).maybeSingle(),
    sb.from("assessments").select("id, status, assessment_answers(question_id, choice)").eq("user_id", uid).order("started_at", { ascending: false }).limit(1).maybeSingle(),
  ]);
  const err = prof.error ?? saved.error ?? careers.error ?? roadmap.error ?? assess.error;
  if (err) return err.message;
  const patch: Partial<StoreData> = {
    shortlist: Array.from(new Set([...s.shortlist, ...(saved.data ?? []).map((r) => r.programme_id as string)])),
    savedCareers: Array.from(new Set([...s.savedCareers, ...(careers.data ?? []).map((r) => r.career_slug as string)])),
  };
  if (prof.data && !s.profile.educationLevel) {
    patch.profile = {
      educationLevel: prof.data.education_level ?? undefined,
      fieldOfStudy: prof.data.field_of_study ?? undefined,
      currentCountry: prof.data.current_country ?? undefined,
      targetCountries: prof.data.target_countries ?? [],
      shareWithAdvisor: prof.data.share_with_advisor,
    };
  }
  if (roadmap.data && !s.roadmap) {
    const done: Record<string, boolean> = {};
    for (const t of (roadmap.data.roadmap_tasks as { task_key: string; done: boolean }[]) ?? []) done[t.task_key] = t.done;
    patch.roadmap = { careerSlug: roadmap.data.career_slug, startedAt: roadmap.data.started_at, done, remoteId: roadmap.data.id };
  }
  if (assess.data && !s.assessment) {
    const answers: Record<string, Choice> = {};
    for (const a of (assess.data.assessment_answers as { question_id: string; choice: Choice }[]) ?? []) answers[a.question_id] = a.choice;
    patch.assessment = { answers, updatedAt: new Date().toISOString(), completed: assess.data.status === "completed", remoteId: assess.data.id };
  }
  setStore(patch);
  // Recompute the report locally if we pulled a completed assessment.
  const after = read();
  if (after.assessment?.completed && !after.report) {
    const { replay, buildReport } = await import("./engine");
    setStore({ report: buildReport(replay(after.assessment.answers)) });
  }
  return (await syncProfile()) ?? (await syncSaved()) ?? (await syncRoadmap()) ?? (await syncAssessment());
}
