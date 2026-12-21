import { test } from "node:test";
import assert from "node:assert/strict";
import { applyAnswer, buildReport, initialState, nextQuestion, replay } from "../src/lib/engine.ts";
import { QUESTIONS } from "../src/lib/data/questions.ts";
import { CAREERS } from "../src/lib/data/careers.ts";
import { SEED_PROGRAMMES } from "../src/lib/data/programmes.ts";
import type { Choice } from "../src/lib/types.ts";

function runAll(pick: (id: string) => Choice) {
  let s = initialState();
  for (let q = nextQuestion(s); q; q = nextQuestion(s)) s = applyAnswer(s, q, pick(q.id));
  return s;
}

test("first question is background and assessment terminates", () => {
  assert.equal(nextQuestion(initialState())?.id, "background");
  const s = runAll(() => "unsure");
  assert.ok(Object.keys(s.answers).length >= 15);
  assert.equal(nextQuestion(s), null);
});

test("adaptive follow-up appears only when relevant", () => {
  const infra = runAll((id) => (id === "day" || id === "problem" ? "A" : "neither"));
  assert.ok("infra-deep" in infra.answers);
  const biz = runAll((id) => (["day", "problem"].includes(id) ? "B" : "neither"));
  assert.ok(!("infra-deep" in biz.answers));
  assert.ok("business-deep" in biz.answers);
});

test("many unsure answers trigger the helper question", () => {
  const s = runAll(() => "unsure");
  assert.ok("unsure-help" in s.answers);
});

test("business-minded, low-coding profile ranks BA-type roles above AI Engineer", () => {
  const s = runAll((id) => {
    if (id === "coding") return "B";
    if (id === "day" || id === "problem") return "B";
    if (["people", "lead", "business-deep"].includes(id)) return "A";
    return "neither";
  });
  const r = buildReport(s);
  const rank = (slug: string) => r.matches.findIndex((m) => m.slug === slug);
  assert.ok(rank("it-business-analyst") < rank("ai-engineer"));
  assert.ok(r.matches.find((m) => m.slug === "ai-engineer")!.cautions.length > 0);
});

test("security-minded profile ranks cybersecurity in top 3", () => {
  const s = runAll((id) => (["problem", "build-vs-protect", "security-deep", "pace"].includes(id) ? (id === "build-vs-protect" ? "B" : "A") : "neither"));
  const top = buildReport(s).matches.slice(0, 3).map((m) => m.slug);
  assert.ok(top.includes("cybersecurity-analyst"), top.join(","));
});

test("replay reproduces state", () => {
  const s = runAll((id) => (id.length % 2 ? "A" : "both"));
  assert.deepEqual(replay(s.answers).scores, s.scores);
});

test("fits stay within 0-100 and every career has a 6-month roadmap", () => {
  const r = buildReport(runAll(() => "both"));
  for (const m of r.matches) assert.ok(m.fit >= 0 && m.fit <= 100);
  for (const c of CAREERS) assert.equal(c.roadmap.length, 6, c.slug);
});

test("seed programmes carry sources and a last-checked date", () => {
  for (const p of SEED_PROGRAMMES) {
    assert.ok(p.sources.length > 0, p.id);
    assert.match(p.lastChecked, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(p.programmeUrl.startsWith("https://"));
  }
});

test("management-minded answers lead to management careers", async () => {
  const { buildReport } = await import("../src/lib/engine.ts");
  const base = { infrastructure: 0, security: 0, software: 0, data: 0, ai: 0, business: 0, people: 0, leadership: 0, creativity: 0, analytical: 0 };
  const top = (s: Partial<typeof base>) => buildReport({ answers: {}, scores: { ...base, ...s }, prefs: {} }).matches[0].slug;
  assert.equal(top({ people: 8, leadership: 7, business: 5 }), "hr-specialist");
  assert.equal(top({ creativity: 8, business: 6, people: 5 }), "digital-marketing-specialist");
  assert.ok(["accountant", "financial-analyst"].includes(top({ analytical: 8, business: 6, data: 5 })));
  assert.equal(top({ software: 8, ai: 6, analytical: 6 }), "software-developer");
});
