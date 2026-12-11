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
    const body = document.body;
    let timer: number | undefined;

    const syncSeason = () => {
      window.clearTimeout(timer);
      const now = new Date();
      const preview = process.env.NODE_ENV === "development"
        ? parseSeasonPreview(new URLSearchParams(window.location.search).get("season"))
        : undefined;
      const activeSeason = preview ?? getSeason(now);

      if (activeSeason === "none") body.removeAttribute("data-lap-season");
      else body.dataset.lapSeason = activeSeason;
      setSeason(activeSeason);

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
      body.removeAttribute("data-lap-season");
    };
  }, []);

  return <SeasonContext.Provider value={season}>{children}</SeasonContext.Provider>;
}
