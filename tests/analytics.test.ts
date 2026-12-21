import { test } from "node:test";
import assert from "node:assert/strict";
import { countryFromTimeZone, detectSource } from "../src/lib/analytics.ts";

test("time zones map to countries", () => {
  assert.equal(countryFromTimeZone("Asia/Kathmandu"), "NP");
  assert.equal(countryFromTimeZone("Australia/Sydney"), "AU");
  assert.equal(countryFromTimeZone("America/Chicago"), "US");
  assert.equal(countryFromTimeZone("America/Toronto"), "CA");
  assert.equal(countryFromTimeZone("Africa/Lagos"), "XX");
  assert.equal(countryFromTimeZone(undefined), "XX");
});

test("traffic sources from tags, apps and referrers", () => {
  assert.equal(detectSource("?utm_source=instagram", "", ""), "instagram");
  assert.equal(detectSource("?utm_source=yt", "", ""), "youtube");
  assert.equal(detectSource("", "", "Mozilla/5.0 [FBAN/FBIOS;FBAV/400]"), "facebook");
  assert.equal(detectSource("", "https://l.facebook.com/", ""), "facebook");
  assert.equal(detectSource("", "https://m.youtube.com/watch", ""), "youtube");
  assert.equal(detectSource("", "https://www.google.com/", ""), "google");
  assert.equal(detectSource("", "https://avinashdangol.github.io/", ""), "portfolio");
  assert.equal(detectSource("", "https://avinashdangol.github.io/nextstep/careers/", ""), "direct");
  assert.equal(detectSource("", "https://example.org/x", ""), "other-site");
  assert.equal(detectSource("", "", ""), "direct");
});
