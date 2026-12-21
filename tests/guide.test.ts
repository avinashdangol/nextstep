import { test } from "node:test";
import assert from "node:assert/strict";
import { answer, GUIDE_SUGGESTIONS } from "../src/lib/guide.ts";

test("every suggested question gets a specific answer, not the fallback", () => {
  for (const q of GUIDE_SUGGESTIONS) {
    const a = answer(q, null);
    assert.ok(!a.text.startsWith("I'm the NEXTSTEP Career Guide"), `fell back for: ${q}`);
    assert.ok(a.links.length > 0, `no links for: ${q}`);
    for (const l of a.links) assert.ok(l.href.startsWith("/"), `internal links only: ${l.href}`);
  }
});

test("career, country and comparison questions use the site's data", () => {
  assert.match(answer("Will AI replace business analysts?", null).text, /IT Business Analyst and AI/);
  assert.match(answer("Study in Canada", null).text, /Canada/);
  assert.match(answer("Study in Canada", null).text, /Immigration rules change/);
  const cmp = answer("Data analyst or software developer?", null);
  assert.match(cmp.text, /Data Analyst/);
  assert.match(cmp.text, /Software Developer/);
  assert.ok(!/\$|€\d|salary of/i.test(answer("How much salary does a cloud engineer earn?", null).text.replace("€3k", "")));
});
