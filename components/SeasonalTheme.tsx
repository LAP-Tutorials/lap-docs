"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { getSeason, millisecondsToNextDay, parseSeasonPreview, type SeasonChoice } from "@/lib/seasonal-theme";

const SeasonContext = createContext<SeasonChoice>("none");

export function useSeason() {
  return useContext(SeasonContext);
}

export default function SeasonalTheme({ children }: { children: ReactNode }) {
  const [season, setSeason] = useState<SeasonChoice>("none");

  useEffect(() => {
    let timer: number | undefined;

    const syncSeason = () => {
      window.clearTimeout(timer);
      const now = new Date();
      const preview = process.env.NODE_ENV === "development"
        ? parseSeasonPreview(new URLSearchParams(window.location.search).get("season"))
        : undefined;
      setSeason(preview ?? getSeason(now));

      timer = window.setTimeout(syncSeason, millisecondsToNextDay(now));
    };

    const onVisibility = () => {
      if (document.visibilityState === "visible") syncSeason();
    };

    syncSeason();
    window.addEventListener("pageshow", syncSeason);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pageshow", syncSeason);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  useEffect(() => {
    const favicon = document.getElementById("lap-favicon");
    const href = season === "none" ? "/favicon.ico" : `/logos/seasonal/favicon/${season}.ico`;
    if (favicon && favicon.getAttribute("href") !== href) favicon.setAttribute("href", href);
    const png = document.getElementById("lap-favicon-png");
    if (png) {
      png.setAttribute("href", season === "none" ? "/favicon-32x32.png" : href);
      png.setAttribute("type", season === "none" ? "image/png" : "image/x-icon");
    }
    const svg = document.getElementById("lap-favicon-svg");
    if (svg) svg.setAttribute("href", season === "none" ? "/favicon.svg" : `/logos/seasonal/${season}.svg`);
  }, [season]);

  return <SeasonContext.Provider value={season}>{children}</SeasonContext.Provider>;
}
