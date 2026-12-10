import assert from "node:assert/strict";
import { test } from "node:test";
import { getSeason, millisecondsToNextDay, parseSeasonPreview } from "./seasonal-theme.ts";

const season = (iso: string) => getSeason(new Date(iso));

test("Christmas and New Year turn over at Ghana midnight, including year-end", () => {
  assert.equal(season("2026-11-30T23:59:59Z"), "none");
  assert.equal(season("2026-12-01T00:00:00Z"), "christmas");
  assert.equal(season("2026-12-26T23:59:59Z"), "christmas");
  assert.equal(season("2026-12-27T00:00:00Z"), "new-year");
  assert.equal(season("2027-01-07T23:59:59Z"), "new-year");
  assert.equal(season("2027-01-08T00:00:00Z"), "none");
  assert.equal(season("2026-12-27T01:00:00+02:00"), "christmas");
  assert.equal(millisecondsToNextDay(new Date("2026-12-31T23:59:59.999Z")), 1);
});

test("Ghana Independence accents begin on March 1 and end after March 7", () => {
  assert.equal(season("2028-02-29T23:59:59Z"), "none");
  assert.equal(season("2028-03-01T00:00:00Z"), "ghana-independence");
  assert.equal(season("2028-03-07T23:59:59Z"), "ghana-independence");
  assert.equal(season("2028-03-08T00:00:00Z"), "none");
});

test("Easter follows the calendar from Good Friday to Easter Monday", () => {
  assert.equal(season("2026-04-02T23:59:59Z"), "none");
  assert.equal(season("2026-04-03T00:00:00Z"), "easter");
  assert.equal(season("2026-04-06T23:59:59Z"), "easter");
  assert.equal(season("2026-04-07T00:00:00Z"), "none");
  assert.equal(season("2027-03-26T00:00:00Z"), "easter");
  assert.equal(season("2027-03-30T00:00:00Z"), "none");
});

test("neutral days and unrecognized preview values are safe", () => {
  assert.equal(season("2027-08-03T13:00:00Z"), "none");
  assert.equal(getSeason(new Date(NaN)), "none");
  assert.equal(parseSeasonPreview("easter"), "easter");
  assert.equal(parseSeasonPreview("none"), "none");
  assert.equal(parseSeasonPreview("not-a-season"), undefined);
  assert.equal(parseSeasonPreview(null), undefined);
});
