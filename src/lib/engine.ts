import { CAREERS } from "./data/careers.ts";
import { QUESTIONS } from "./data/questions.ts";
import {
  DIMENSIONS,
  DIMENSION_LABELS,
  type AssessmentState,
  type Career,
  type CareerMatch,
  type Choice,
  type Dimension,
  type Question,
  type Report,
} from "./types.ts";

export const emptyScores = (): Record<Dimension, number> =>
  Object.fromEntries(DIMENSIONS.map((d) => [d, 0])) as Record<Dimension, number>;

export const initialState = (): AssessmentState => ({ answers: {}, scores: emptyScores(), prefs: {} });

/** Apply one answer. "both" counts each side at 75% weight; neither/unsure add nothing. */
export function applyAnswer(state: AssessmentState, q: Question, choice: Choice): AssessmentState {
  const scores = { ...state.scores };
  const prefs = { ...state.prefs };
  const add = (effect: Question["a"]["effect"], factor: number) => {
    if (!effect) return;
    for (const [d, v] of Object.entries(effect)) scores[d as Dimension] += (v ?? 0) * factor;
  };
  if (choice === "A") {
    add(q.a.effect, 1);
    if (q.a.pref) prefs[q.a.pref[0]] = q.a.pref[1];
  } else if (choice === "B") {
    add(q.b.effect, 1);
    if (q.b.pref) prefs[q.b.pref[0]] = q.b.pref[1];
  } else if (choice === "both") {
    add(q.a.effect, 0.75);
    add(q.b.effect, 0.75);
    if (q.bothPref) prefs[q.bothPref[0]] = q.bothPref[1];
  } else if (choice === "neither" && q.neitherPref) {
    prefs[q.neitherPref[0]] = q.neitherPref[1];
  }
  return { answers: { ...state.answers, [q.id]: choice }, scores, prefs };
}

/** Rebuild state from saved answers (used for resume and for "go back"). */
export function replay(answers: Record<string, Choice>, questions: Question[] = QUESTIONS): AssessmentState {
  let s = initialState();
  for (const q of questions) {
    const c = answers[q.id];
    if (c) s = applyAnswer(s, q, c);
  }
  return s;
}

/** Next unanswered question whose adaptive rule passes, in declared order. */
export function nextQuestion(state: AssessmentState, questions: Question[] = QUESTIONS): Question | null {
  for (const q of questions) {
    if (state.answers[q.id]) continue;
    if (q.when && !q.when(state)) continue;
    return q;
  }
  return null;
}

/** Rough progress estimate: answered / (answered + remaining eligible now). */
export function progress(state: AssessmentState, questions: Question[] = QUESTIONS): number {
  const answered = Object.keys(state.answers).length;
  const remaining = questions.filter((q) => !state.answers[q.id] && (!q.when || q.when(state))).length;
  return answered + remaining === 0 ? 0 : answered / (answered + remaining);
}

function normalise(scores: Record<Dimension, number>) {
  const max = Math.max(1, ...Object.values(scores));
  return Object.fromEntries(DIMENSIONS.map((d) => [d, scores[d] / max])) as Record<Dimension, number>;
}

export function scoreCareer(career: Career, state: AssessmentState): CareerMatch {
  const n = normalise(state.scores);
  const weights = career.weights;
  const totalWeight = Object.values(weights).reduce((a, b) => a + (b ?? 0), 0);
  let raw = 0;
  const contributions: { dim: Dimension; value: number }[] = [];
  for (const [d, w] of Object.entries(weights)) {
    const v = (n[d as Dimension] ?? 0) * (w ?? 0);
    raw += v;
    contributions.push({ dim: d as Dimension, value: v });
  }
  let fit = totalWeight ? (raw / totalWeight) * 100 : 0;
  const cautions: string[] = [];
  const p = state.prefs;

  if (p.coding === "low" && career.codingLevel === "high") {
    fit -= 18;
    cautions.push("Involves regular coding, which you said you'd prefer to avoid.");
  } else if (p.coding === "low" && career.codingLevel === "medium") {
    fit -= 6;
    cautions.push("Needs some scripting, though not full-time programming.");
  } else if (p.coding === "high" && career.codingLevel === "low") {
    fit -= 4;
  }
  if ((p.background === "non-technical" || p.background === "early") && career.difficulty >= 4) {
    cautions.push("A steep path from a non-technical start; consider a stepping-stone role first.");
  }
  if (p.stability === "high" && career.difficulty === 5) {
    fit -= 5;
    cautions.push("Usually a longer route to a first job, which may conflict with your priority on stability.");
  }
  if (p.teamwork === "independent" && (career.weights.people ?? 0) >= 2) {
    fit -= 5;
    cautions.push("Involves a lot of meetings and stakeholder work.");
  }

  fit = Math.max(0, Math.min(100, Math.round(fit)));
  const reasons = contributions
    .filter((c) => c.value > 0.25)
    .sort((a, b) => b.value - a.value)
    .slice(0, 3)
    .map((c) => `Matches your interest in ${DIMENSION_LABELS[c.dim].toLowerCase()}.`);
  if (p.coding === "low" && career.codingLevel === "low") reasons.push("Doesn't require heavy coding.");
  if (p.mobility === "yes" && /transfer|internationally|worldwide|across countries/i.test(career.international))
    reasons.push("Skills in this field tend to transfer across countries.");

  const band: CareerMatch["band"] = fit >= 65 ? "strong" : fit >= 45 ? "explore" : "less";
  return { slug: career.slug, title: career.title, fit, band, reasons, cautions };
}

const GAP_HINTS: Partial<Record<Dimension, string>> = {
  software: "Programming fundamentals (most tech paths benefit from at least basic scripting).",
  data: "Data literacy: SQL and spreadsheets are useful in almost every role on this list.",
  people: "Communication and stakeholder skills, which matter more as AI automates routine work.",
  security: "Security basics: every technology role now needs them.",
  business: "Understanding how organisations make decisions and measure value.",
  ai: "Practical AI literacy: knowing what AI tools can and cannot do reliably.",
};

export function buildReport(state: AssessmentState, careers: Career[] = CAREERS): Report {
  const matches = careers.map((c) => scoreCareer(c, state)).sort((a, b) => b.fit - a.fit);
  const sorted = DIMENSIONS.map((d) => ({ dim: d, label: DIMENSION_LABELS[d], score: state.scores[d] })).sort(
    (a, b) => b.score - a.score,
  );
  const max = Math.max(1, sorted[0]?.score ?? 1);
  const topDimensions = sorted.map((s) => ({ ...s, score: Math.round((s.score / max) * 100) }));
  const strengths = topDimensions.filter((d) => d.score >= 60).slice(0, 4).map((d) => d.label);

  // Gaps: low-scoring dimensions that the top recommended careers rely on.
  const topCareers = matches.slice(0, 3).map((m) => careers.find((c) => c.slug === m.slug)!);
  const needed = new Set<Dimension>();
  topCareers.forEach((c) => Object.entries(c.weights).forEach(([d, w]) => (w ?? 0) >= 1 && needed.add(d as Dimension)));
  const gaps = topDimensions
    .filter((d) => d.score < 40 && needed.has(d.dim) && GAP_HINTS[d.dim])
    .slice(0, 3)
    .map((d) => GAP_HINTS[d.dim]!);
  if (state.prefs.pace === "needs-focus")
    gaps.push("Focus: you've switched skills before. Commit to one direction for at least 3 months before reassessing.");

  const choices = Object.values(state.answers);
  return {
    createdAt: new Date().toISOString(),
    topDimensions,
    strengths,
    gaps,
    matches,
    prefs: state.prefs,
    answeredCount: choices.length,
    unsureCount: choices.filter((c) => c === "unsure").length,
  };
}
