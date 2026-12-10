"use client";

import { useEffect } from "react";
import { getSeason, millisecondsToNextDay, parseSeasonPreview } from "@/lib/seasonal-theme";

// Decorate the already-rendered page. No date-dependent server markup, cookies,
// network requests, or route cache changes, including on pre-rendered pages.
export default function SeasonalTheme() {
  useEffect(() => {
    const body = document.body;
    let timer: number | undefined;

    const syncSeason = () => {
      window.clearTimeout(timer);
      const now = new Date();
      const preview = process.env.NODE_ENV === "development"
        ? parseSeasonPreview(new URLSearchParams(window.location.search).get("season"))
        : undefined;
      const season = preview ?? getSeason(now);

      if (season === "none") body.removeAttribute("data-lap-season");
      else body.dataset.lapSeason = season;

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

  return null;
}
