export const SEASONS = [
  "christmas",
  "new-year",
  "constitution-day",
  "lunar-new-year",
  "valentines",
  "ghana-independence",
  "womens-day",
  "holi",
  "eid-al-fitr",
  "easter",
  "earth-day",
  "workers-day",
  "africa-day",
  "eid-al-adha",
  "republic-day",
  "founders-day",
  "nkrumah-day",
  "mid-autumn",
  "halloween",
  "diwali",
  "hanukkah",
  "farmers-day",
] as const;

export type Season = (typeof SEASONS)[number];
export type SeasonChoice = Season | "none";

const DAY = 24 * 60 * 60 * 1000;
const IST_OFFSET = 5.5 * 60 * 60 * 1000;

type TemporalPlainDateLike = {
  monthCode: string;
  day: number;
  withCalendar(calendar: string): TemporalPlainDateLike;
};

type TemporalGlobal = {
  PlainDate: {
    from(item: { year: number; month: number; day: number }): TemporalPlainDateLike;
  };
};

function isCalendarSupported(calendarId: string): boolean {
  try {
    return typeof Intl !== "undefined"
      && typeof Intl.supportedValuesOf === "function"
      && Intl.supportedValuesOf("calendar").includes(calendarId);
  } catch {
    return false;
  }
}

function getCalendarMonthDay(
  year: number,
  monthZero: number,
  day: number,
  calendarId: string,
  monthStyle: "numeric" | "short" = "numeric",
): { monthCode?: string; month: string; day: number } | undefined {
  const temporal = (globalThis as { Temporal?: TemporalGlobal }).Temporal;
  if (temporal && isCalendarSupported(calendarId)) {
    try {
      const plain = temporal.PlainDate
        .from({ year, month: monthZero + 1, day })
        .withCalendar(calendarId);
      return { monthCode: plain.monthCode, month: plain.monthCode, day: plain.day };
    } catch {
      // Fall through to Intl.DateTimeFormat below.
    }
  }

  try {
    const parts = new Intl.DateTimeFormat(`en-u-ca-${calendarId}`, {
      timeZone: "UTC",
      month: monthStyle,
      day: "numeric",
    }).formatToParts(new Date(Date.UTC(year, monthZero, day)));
    const m = parts.find((p) => p.type === "month")?.value;
    const d = Number(parts.find((p) => p.type === "day")?.value);
    if (m && !Number.isNaN(d)) return { month: m, day: d };
  } catch {
    return undefined;
  }
  return undefined;
}

// Gregorian Easter Sunday (Meeus/Jones/Butcher), at midnight in Ghana/UTC.
function easterSunday(year: number): number {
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

// Meeus Ch. 49 lunar phase epoch in UTC milliseconds (k integer = New Moon, k + 0.5 = Full Moon).
function lunarPhaseUtcMs(k: number): number {
  const T = k / 1236.85;
  const rad = Math.PI / 180;
  let jde = 2451550.09766 + 29.530588861 * k + 0.00015437 * T * T;
  const M = (2.5534 + 29.1053567 * k - 0.0000014 * T * T) * rad;
  const Mp = (201.5643 + 385.81693528 * k + 0.0107582 * T * T) * rad;
  const F = (160.7108 + 390.67050284 * k - 0.0016118 * T * T) * rad;
  if (Math.abs(k % 1) < 0.01) {
    jde += -0.4072 * Math.sin(Mp) + 0.17241 * Math.sin(M) + 0.01608 * Math.sin(2 * Mp)
      + 0.01039 * Math.sin(2 * F) + 0.00739 * Math.sin(Mp - M) - 0.00514 * Math.sin(Mp + M);
  } else {
    jde += -0.40614 * Math.sin(Mp) + 0.17302 * Math.sin(M) + 0.01614 * Math.sin(2 * Mp)
      + 0.01043 * Math.sin(2 * F) + 0.00734 * Math.sin(Mp - M) - 0.00515 * Math.sin(Mp + M);
  }
  return (jde - 2440587.5) * DAY;
}

function findHinduPhaseDayUtc(year: number, isFullMoon: boolean): number | undefined {
  const k0 = Math.round((year - 2000) * 12.3685);
  for (let k = k0 - 2; k <= k0 + 14; k++) {
    const istDate = new Date(lunarPhaseUtcMs(isFullMoon ? k + 0.5 : k) + IST_OFFSET);
    if (istDate.getUTCFullYear() !== year) continue;
    const m = istDate.getUTCMonth();
    const d = istDate.getUTCDate();
    if (isFullMoon && ((m === 1 && d >= 28) || (m === 2 && d <= 30))) {
      return Date.UTC(year, m, d);
    }
    if (!isFullMoon && ((m === 9 && d >= 17) || (m === 10 && d <= 15))) {
      return Date.UTC(year, m, d);
    }
  }
  return undefined;
}

export function getSeason(date: Date): SeasonChoice {
  if (Number.isNaN(date.getTime())) return "none";
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth();
  const day = date.getUTCDate();
  const todayUtc = Date.UTC(year, month, day);

  // 1. Ghanaian National & Statutory Celebrations (Ghana/UTC calendar)
  if (month === 2 && day <= 7) return "ghana-independence";
  if (month === 0 && day === 7) return "constitution-day";
  if (month === 4 && day <= 2) return "workers-day";
  if (month === 4 && day >= 24 && day <= 26) return "africa-day";
  if (month === 6 && day <= 2) return "republic-day";
  if (month === 7 && (day === 4 || day === 5)) return "founders-day";
  if (month === 8 && day >= 20 && day <= 22) return "nkrumah-day";
  if (month === 11 && day <= 7 && date.getUTCDay() === 5) return "farmers-day";

  // 2. Movable Global & Statutory Faith/Cultural Celebrations
  const sunday = easterSunday(year);
  if (date.getTime() >= sunday - 2 * DAY && date.getTime() < sunday + 2 * DAY) {
    return "easter";
  }

  const hijri = getCalendarMonthDay(year, month, day, "islamic-umalqura")
    ?? getCalendarMonthDay(year, month, day, "islamic-civil");
  if (hijri) {
    const isShawwal = hijri.monthCode ? hijri.monthCode === "M10" : hijri.month === "10";
    const isDhulHijjah = hijri.monthCode ? hijri.monthCode === "M12" : hijri.month === "12";
    if (isShawwal && hijri.day >= 1 && hijri.day <= 3) return "eid-al-fitr";
    if (isDhulHijjah && hijri.day >= 10 && hijri.day <= 12) return "eid-al-adha";
  }

  if (month === 0 || month === 1 || month === 8 || month === 9) {
    const chinese = getCalendarMonthDay(year, month, day, "chinese");
    if (chinese) {
      const isMonth1 = chinese.monthCode ? chinese.monthCode === "M01" : chinese.month === "1";
      const isMonth8 = chinese.monthCode ? chinese.monthCode === "M08" : chinese.month === "8";
      if (isMonth1 && chinese.day >= 1 && chinese.day <= 4) return "lunar-new-year";
      if (isMonth8 && chinese.day >= 14 && chinese.day <= 16) return "mid-autumn";
    }
  }

  if (month === 1 || month === 2) {
    const holiUtc = findHinduPhaseDayUtc(year, true);
    if (holiUtc !== undefined && todayUtc >= holiUtc && todayUtc <= holiUtc + DAY) {
      return "holi";
    }
  }

  if (month === 9 || month === 10) {
    const diwaliUtc = findHinduPhaseDayUtc(year, false);
    if (diwaliUtc !== undefined && todayUtc >= diwaliUtc - DAY && todayUtc <= diwaliUtc + DAY) {
      return "diwali";
    }
  }

  if (month === 10 || (month === 11 && day <= 22)) {
    const hebrew = getCalendarMonthDay(year, month, day, "hebrew", "short");
    if (hebrew) {
      const isKislev = hebrew.monthCode ? hebrew.monthCode === "M03" : hebrew.month === "Kislev";
      if (isKislev && hebrew.day >= 25 && hebrew.day <= 27) return "hanukkah";
    }
  }

  // 3. Global Fixed Festivities & Year-End Seasons
  if (month === 1 && day >= 13 && day <= 15) return "valentines";
  if (month === 2 && (day === 8 || day === 9)) return "womens-day";
  if (month === 3 && day >= 21 && day <= 23) return "earth-day";
  if ((month === 9 && day >= 30) || (month === 10 && day === 1)) return "halloween";
  if (month === 11) return day <= 26 ? "christmas" : "new-year";
  if (month === 0 && day <= 6) return "new-year";

  return "none";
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
