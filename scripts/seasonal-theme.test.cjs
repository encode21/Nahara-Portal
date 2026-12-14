const { test } = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const vm = require("node:vm");
const ts = require("typescript");

const source = readFileSync(require.resolve("../lib/seasonal.ts"), "utf8");
const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } });
const context = { exports: {} };
vm.runInNewContext(outputText, context);
const { isYearEndActive, nextSeasonalBoundary, YEAR_END_THEME } = context.exports;

test("campaign starts at midnight WIB and ends exclusively at 6 January midnight WIB", () => {
  assert.equal(isYearEndActive(Date.parse("2026-12-13T16:59:59.999Z")), false);
  assert.equal(isYearEndActive(Date.parse("2026-12-13T17:00:00.000Z")), true);
  assert.equal(isYearEndActive(Date.parse("2027-01-05T16:59:59.999Z")), true);
  assert.equal(isYearEndActive(Date.parse("2027-01-05T17:00:00.000Z")), false);
});

test("one combined greeting through Christmas and New Year, without annual recurrence", () => {
  for (const date of ["2026-12-25", "2026-12-26", "2027-01-01", "2027-01-05"]) {
    assert.equal(isYearEndActive(Date.parse(`${date}T12:00:00+07:00`)), true);
  }
  assert.equal(YEAR_END_THEME.greeting, "Selamat Natal 2026 & Tahun Baru 2027");
  assert.equal(isYearEndActive(Date.parse("2027-12-25T12:00:00+07:00")), false);
});

test("manual off overrides dates, and boundary scheduling stops after expiry", () => {
  const now = Date.parse("2026-12-20T12:00:00+07:00");
  assert.equal(isYearEndActive(now, false), false);
  assert.equal(nextSeasonalBoundary(now), Date.parse(YEAR_END_THEME.endsAt));
  assert.equal(nextSeasonalBoundary(Date.parse("2026-12-01T00:00:00Z")), Date.parse(YEAR_END_THEME.startsAt));
  assert.equal(nextSeasonalBoundary(Date.parse(YEAR_END_THEME.endsAt)), undefined);
});
