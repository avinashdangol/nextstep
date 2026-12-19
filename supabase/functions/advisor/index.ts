// Supabase Edge Function: AI career advisor. Deploy with
//   supabase functions deploy advisor
//   supabase secrets set OPENAI_API_KEY=... OPENAI_MODEL=gpt-4o-mini ALLOWED_ORIGIN=https://avinashdangol.github.io
// The OpenAI key exists only here, never in the website bundle.
import { createClient } from "npm:@supabase/supabase-js@2";
import { KNOWLEDGE } from "./knowledge.ts";

const DAILY_LIMIT = 40;
const ALLOWED_ORIGIN = Deno.env.get("ALLOWED_ORIGIN") ?? "https://avinashdangol.github.io";

const cors = (origin: string | null) => ({
  "Access-Control-Allow-Origin": origin && (origin === ALLOWED_ORIGIN || origin.startsWith("http://localhost")) ? origin : ALLOWED_ORIGIN,
  "Access-Control-Allow-Headers": "authorization, content-type, apikey, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  Vary: "Origin",
});

const SYSTEM = `You are the NEXTSTEP career advisor: a calm, practical, encouraging mentor for students, graduates and career changers.

Rules you must follow:
- Distinguish clearly between VERIFIED information (from the knowledge pack below, cite the source URL and "last checked" date) and your GENERAL GUIDANCE or ESTIMATES (label them as such).
- Never invent university admission requirements, tuition fees, deadlines, job statistics, salary figures or visa rules. If you don't have verified information, say so and point to the official source type (university website, government immigration site).
- Never guarantee jobs, salaries, admission, visas or permanent residency. Immigration rules change; always tell users to confirm with the official government source.
- Don't say any career is "AI-proof". Explain which tasks AI changes and which still need people.
- Encourage focus: when users jump between skills, help them choose one direction and a realistic next step.
- Be concise: short paragraphs or bullet points, end with one concrete next action.
- If the user's assessment results or background are provided, use them; otherwise ask briefly about their education and interests when it matters.

Knowledge pack (verified, with dates):
${JSON.stringify(KNOWLEDGE)}`;

type Msg = { role: "user" | "assistant"; content: string };

Deno.serve(async (req) => {
  const origin = req.headers.get("origin");
  const headers = { ...cors(origin), "Content-Type": "application/json" };
  if (req.method === "OPTIONS") return new Response("ok", { headers });
  if (req.method !== "POST") return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405, headers });

  const apiKey = Deno.env.get("OPENAI_API_KEY");
  if (!apiKey) return new Response(JSON.stringify({ error: "The advisor is not configured yet." }), { status: 503, headers });

  // Authenticate the caller with their Supabase session token.
  const auth = req.headers.get("Authorization") ?? "";
  const url = Deno.env.get("SUPABASE_URL")!;
  const userClient = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: auth } } });
  const { data: userData, error: userErr } = await userClient.auth.getUser();
  if (userErr || !userData.user) return new Response(JSON.stringify({ error: "Please sign in to use the advisor." }), { status: 401, headers });
  const userId = userData.user.id;

  // Validate input.
  let body: { messages?: Msg[]; context?: string | null };
  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON." }), { status: 400, headers });
  }
  const messages = Array.isArray(body.messages) ? body.messages.slice(-16) : [];
  const valid = messages.length > 0 && messages.every((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.length > 0 && m.content.length <= 2000);
  if (!valid || messages[messages.length - 1].role !== "user") return new Response(JSON.stringify({ error: "Messages must be non-empty and under 2,000 characters each." }), { status: 400, headers });
  const context = typeof body.context === "string" ? body.context.slice(0, 4000) : null;

  // Per-user daily rate limit (service role bypasses RLS for the counter only).
  const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const today = new Date().toISOString().slice(0, 10);
  const { data: usage } = await admin.from("advisor_usage").select("count").eq("user_id", userId).eq("day", today).maybeSingle();
  if ((usage?.count ?? 0) >= DAILY_LIMIT) return new Response(JSON.stringify({ error: `Daily limit of ${DAILY_LIMIT} messages reached. Please come back tomorrow.` }), { status: 429, headers });
  await admin.from("advisor_usage").upsert({ user_id: userId, day: today, count: (usage?.count ?? 0) + 1 });

  const system = context ? `${SYSTEM}\n\nThe user has authorised sharing this profile with you:\n${context}` : SYSTEM;
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: Deno.env.get("OPENAI_MODEL") ?? "gpt-4o-mini",
      temperature: 0.4,
      max_tokens: 700,
      messages: [{ role: "system", content: system }, ...messages],
      user: userId,
    }),
  });
  if (!res.ok) {
    console.error("OpenAI error", res.status, await res.text());
    return new Response(JSON.stringify({ error: "The advisor is temporarily unavailable. Please try again shortly." }), { status: 502, headers });
  }
  const data = await res.json();
  const reply = data.choices?.[0]?.message?.content ?? "";
  return new Response(JSON.stringify({ reply }), { headers });
});
