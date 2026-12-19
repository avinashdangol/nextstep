"use client";
import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { getSupabase } from "./supabase";

export function useSession() {
  const [session, setSession] = useState<Session | null>(null);
  const [role, setRole] = useState<"student" | "admin" | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const sb = getSupabase();
    if (!sb) {
      setLoading(false);
      return;
    }
    sb.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });
    const { data: sub } = sb.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);
  useEffect(() => {
    const sb = getSupabase();
    if (!sb || !session) {
      setRole(null);
      return;
    }
    sb.from("users").select("role").eq("id", session.user.id).maybeSingle().then(({ data }) => setRole((data?.role as "student" | "admin") ?? "student"));
  }, [session]);
  return { session, role, loading };
}
