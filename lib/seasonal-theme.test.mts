import assert from "node:assert/strict";
import { test } from "node:test";
import { SEASONS, getSeason, millisecondsToNextDay, parseSeasonPreview } from "./seasonal-theme.ts";

const season = (iso: string) => getSeason(new Date(iso));

test("Christmas, Farmers' Day, Hanukkah, New Year, and Constitution Day follow Ghana midnight", () => {
  assert.equal(season("2026-11-30T23:59:59Z"), "none");
  assert.equal(season("2026-12-01T00:00:00Z"), "christmas");
  assert.equal(season("2026-12-04T12:00:00Z"), "farmers-day");
  assert.equal(season("2026-12-05T12:00:00Z"), "hanukkah");
  assert.equal(season("2026-12-10T12:00:00Z"), "christmas");
  assert.equal(season("2026-12-26T23:59:59Z"), "christmas");
  assert.equal(season("2026-12-27T00:00:00Z"), "new-year");
  assert.equal(season("2027-01-06T23:59:59Z"), "new-year");
  assert.equal(season("2027-01-07T00:00:00Z"), "constitution-day");
  assert.equal(season("2027-01-07T23:59:59Z"), "constitution-day");
  assert.equal(season("2027-01-08T00:00:00Z"), "none");
  assert.equal(season("2026-12-27T01:00:00+02:00"), "christmas");
  assert.equal(millisecondsToNextDay(new Date("2026-12-31T23:59:59.999Z")), 1);
});

test("Ghanaian national and Pan-African celebrations cover the full year", () => {
  assert.equal(season("2028-02-29T23:59:59Z"), "none");
  assert.equal(season("2028-03-01T00:00:00Z"), "ghana-independence");
  assert.equal(season("2028-03-07T23:59:59Z"), "ghana-independence");
  assert.equal(season("2028-03-08T00:00:00Z"), "womens-day");
  assert.equal(season("2026-05-01T00:00:00Z"), "workers-day");
  assert.equal(season("2026-05-25T12:00:00Z"), "africa-day");
  assert.equal(season("2026-07-01T12:00:00Z"), "republic-day");
  assert.equal(season("2027-08-03T13:00:00Z"), "none");
  assert.equal(season("2027-08-04T00:00:00Z"), "founders-day");
  assert.equal(season("2026-09-21T12:00:00Z"), "nkrumah-day");
});

test("Global religious and cultural festivities resolve across lunar, lunisolar, and Gregorian calendars", () => {
  assert.equal(season("2026-02-14T12:00:00Z"), "valentines");
  assert.equal(season("2026-02-17T12:00:00Z"), "lunar-new-year");
  assert.equal(season("2027-03-22T12:00:00Z"), "holi");
  assert.equal(season("2026-03-20T12:00:00Z"), "eid-al-fitr");
  assert.equal(season("2026-04-02T23:59:59Z"), "none");
  assert.equal(season("2026-04-03T00:00:00Z"), "easter");
  assert.equal(season("2026-04-06T23:59:59Z"), "easter");
  assert.equal(season("2026-04-07T00:00:00Z"), "none");
  assert.equal(season("2026-04-22T12:00:00Z"), "earth-day");
  assert.equal(season("2026-05-27T12:00:00Z"), "eid-al-adha");
  assert.equal(season("2026-09-25T12:00:00Z"), "mid-autumn");
  assert.equal(season("2026-10-31T12:00:00Z"), "halloween");
  assert.equal(season("2026-11-09T12:00:00Z"), "diwali");
});

test("neutral days and preview parsing cover every registered season", () => {
  assert.equal(season("2028-07-09T00:00:00Z"), "none");
  assert.equal(getSeason(new Date(NaN)), "none");
  for (const s of SEASONS) {
    assert.equal(parseSeasonPreview(s), s);
  }
  assert.equal(parseSeasonPreview("none"), "none");
  assert.equal(parseSeasonPreview("not-a-season"), undefined);
  assert.equal(parseSeasonPreview(null), undefined);
});
