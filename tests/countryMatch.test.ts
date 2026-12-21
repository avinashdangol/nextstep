import { test } from "node:test";
import assert from "node:assert/strict";
import { matchCountries } from "../src/lib/countryMatch.ts";
import { STUDY_COUNTRIES } from "../src/lib/data/studyOptions.ts";

const base = { citizenship: "non-eu" as const, budget: 1 as const, priority: "cost" as const, englishOnly: false, preferred: [] };

test("twelve countries, each with universities and an https portal", () => {
  assert.equal(STUDY_COUNTRIES.length, 12);
  for (const c of STUDY_COUNTRIES) {
    assert.ok(c.universities.length >= 3, c.code);
    for (const u of c.universities) assert.match(u.url, /^https:\/\//);
    assert.ok(c.settlementSources.every((s) => s.url.startsWith("https://")));
  }
});

test("low budget non-EU student sees Germany first", () => {
  assert.equal(matchCountries(base)[0].country.code, "DE");
});

test("English-only settler gets an English-speaking country with long post-study rights on top", () => {
  const top = matchCountries({ ...base, budget: 3, priority: "settle", englishOnly: true })[0].country.code;
  assert.ok(["CA", "IE", "AU", "NZ"].includes(top), top);
});

test("EU citizens get home fees in EU countries", () => {
  const fi = matchCountries({ ...base, citizenship: "eu" }).find((m) => m.country.code === "FI")!;
  assert.equal(fi.tier, 1);
});

test("scores stay in range", () => {
  for (const m of matchCountries({ ...base, budget: 3, priority: "settle", englishOnly: true, preferred: ["Canada"] })) assert.ok(m.score >= 0 && m.score <= 100);
});

test("USA is included and never ranked first for an English-only settler", () => {
  const ms = matchCountries({ ...base, budget: 3, priority: "settle", englishOnly: true });
  assert.ok(ms.some((m) => m.country.code === "US"));
  assert.notEqual(ms[0].country.code, "US");
  assert.ok(ms.find((m) => m.country.code === "US")!.cautions.some((c) => c.includes("lottery")));
});

import { BACHELOR_COUNTRIES, BACHELOR_FIELDS, rankFields } from "../src/lib/data/bachelors.ts";
import { CAREERS } from "../src/lib/data/careers.ts";

test("bachelor's guide covers every study country with https sources", () => {
  assert.deepEqual(BACHELOR_COUNTRIES.map((c) => c.code).sort(), STUDY_COUNTRIES.map((c) => c.code).sort());
  for (const c of BACHELOR_COUNTRIES) {
    assert.match(c.apply.url, /^https:\/\//);
    assert.ok(c.sources.length > 0 && c.sources.every((s) => s.url.startsWith("https://")), c.code);
  }
});

test("bachelor's fields link only to real careers and rank by the report", () => {
  const slugs = new Set(CAREERS.map((c) => c.slug));
  for (const f of BACHELOR_FIELDS) for (const s of f.careerSlugs) assert.ok(slugs.has(s), `${f.id}: ${s}`);
  const report = {
    createdAt: "", strengths: [], gaps: [], prefs: {} as never, answeredCount: 20, unsureCount: 0,
    topDimensions: [{ dim: "security" as const, label: "Security mindset", score: 9 }, { dim: "infrastructure" as const, label: "Systems & infrastructure", score: 8 }],
    matches: [{ slug: "cybersecurity-analyst", title: "Cybersecurity Analyst", fit: 90, band: "strong" as const, reasons: [], cautions: [] }],
  };
  assert.equal(rankFields(report)[0].field.id, "cybersecurity");
  assert.equal(rankFields(null).length, BACHELOR_FIELDS.length);
});
