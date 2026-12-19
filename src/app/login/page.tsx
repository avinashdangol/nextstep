"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { getSupabase, supabaseConfigured } from "@/lib/supabase";
import { pullThenPush } from "@/lib/store";
import { useSession } from "@/lib/useSession";
import { Notice } from "@/components/Notice";

function Login() {
  const params = useSearchParams();
  const router = useRouter();
  const next = params.get("next")?.startsWith("/") ? params.get("next")! : "/dashboard/";
  const { session } = useSession();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  if (!supabaseConfigured) {
    return (
      <section className="container-page max-w-lg py-20">
        <h1 className="text-3xl font-bold">Accounts aren't enabled yet</h1>
        <div className="mt-6"><Notice>Everything on NEXTSTEP works without an account: your progress is saved on this device. Accounts (for syncing across devices and using the AI advisor) switch on once the site owner connects Supabase.</Notice></div>
        <Link href="/dashboard/" className="btn-primary mt-8 no-underline">Go to my dashboard</Link>
      </section>
    );
  }
  if (session) {
    return (
      <section className="container-page max-w-lg py-20">
        <h1 className="text-3xl font-bold">You're signed in</h1>
        <p className="muted mt-2">{session.user.email}</p>
        <Link href={next} className="btn-primary mt-8 no-underline">Continue</Link>
      </section>
    );
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setError("Please enter a valid email address.");
    if (password.length < 8) return setError("Password must be at least 8 characters.");
    setBusy(true);
    const sb = getSupabase()!;
    const redirect = `${window.location.origin}${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/login/`;
    const { data, error } =
      mode === "signin" ? await sb.auth.signInWithPassword({ email, password }) : await sb.auth.signUp({ email, password, options: { emailRedirectTo: redirect } });
    setBusy(false);
    if (error) return setError(error.message);
    if (mode === "signup" && !data.session) return setInfo("Check your email to confirm your account, then sign in.");
    const syncErr = await pullThenPush();
    if (syncErr) setInfo(`Signed in, but syncing your device data failed: ${syncErr}`);
    router.push(next);
  }

  async function reset() {
    if (!email) return setError("Enter your email first, then choose 'Forgot password'.");
    const sb = getSupabase()!;
    const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/login/` });
    if (error) setError(error.message);
    else setInfo("If an account exists for that email, a reset link is on its way.");
  }

  return (
    <section className="container-page max-w-md py-16 sm:py-24">
      <h1 className="text-3xl font-bold">{mode === "signin" ? "Sign in" : "Create a free account"}</h1>
      <p className="muted mt-2">Sync your assessment, shortlist and roadmap across devices, and use the AI advisor. Anything already saved on this device is kept.</p>
      <form className="mt-8 space-y-4" onSubmit={submit} noValidate>
        <div><label className="label" htmlFor="email">Email</label><input id="email" className="input" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
        <div><label className="label" htmlFor="password">Password</label><input id="password" className="input" type="password" autoComplete={mode === "signin" ? "current-password" : "new-password"} value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} /></div>
        {error && <Notice tone="warn">{error}</Notice>}
        {info && <Notice>{info}</Notice>}
        <button className="btn-primary w-full" disabled={busy}>{busy ? "Please wait…" : mode === "signin" ? "Sign in" : "Create account"}</button>
      </form>
      <div className="mt-5 flex justify-between text-sm">
        <button className="text-brand" onClick={() => { setMode(mode === "signin" ? "signup" : "signin"); setError(null); setInfo(null); }}>{mode === "signin" ? "New here? Create an account" : "Have an account? Sign in"}</button>
        {mode === "signin" && <button className="text-navy-500" onClick={reset}>Forgot password</button>}
      </div>
    </section>
  );
}

export default function LoginPage() {
  return <Suspense fallback={<div className="container-page py-24"><p className="muted">Loading…</p></div>}><Login /></Suspense>;
}
