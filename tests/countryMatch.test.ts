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
