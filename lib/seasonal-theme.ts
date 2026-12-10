export const SEASONS = ["christmas", "new-year", "ghana-independence", "easter"] as const;
export type Season = (typeof SEASONS)[number];
export type SeasonChoice = Season | "none";

const DAY = 24 * 60 * 60 * 1000;

// Gregorian Easter Sunday (Meeus/Jones/Butcher), at midnight in Ghana/UTC.
function easterSunday(year: number) {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const n = h + l - 7 * m + 114;
  return Date.UTC(year, Math.floor(n / 31) - 1, (n % 31) + 1);
}

export function getSeason(date: Date): SeasonChoice {
  if (Number.isNaN(date.getTime())) return "none";
  const month = date.getUTCMonth();
  const day = date.getUTCDate();

  if (month === 11) return day <= 26 ? "christmas" : "new-year";
  if (month === 0 && day <= 7) return "new-year";
  if (month === 2 && day <= 7) return "ghana-independence";

  const sunday = easterSunday(date.getUTCFullYear());
  return date.getTime() >= sunday - 2 * DAY && date.getTime() < sunday + 2 * DAY
    ? "easter"
    : "none";
}

export function parseSeasonPreview(value: string | null): SeasonChoice | undefined {
  return value === "none" ? value : SEASONS.find((season) => season === value);
}

export function millisecondsToNextDay(date: Date) {
  return Date.UTC(
    date.getUTCFullYear(),
    date.getUTCMonth(),
    date.getUTCDate() + 1,
  ) - date.getTime();
}
