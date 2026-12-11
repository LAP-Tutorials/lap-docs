"use client";

import Image, { type ImageProps } from "next/image";
import { useSeason } from "./SeasonalTheme";

type SeasonalLogoProps = ImageProps & {
  withBackground?: boolean;
};

export default function SeasonalLogo({
  src,
  alt,
  className,
  unoptimized,
  withBackground = false,
  ...props
}: SeasonalLogoProps) {
  const season = useSeason();
  const isSeasonal = season !== "none";
  // The service worker caches images by URL, so a new artwork batch needs a new URL.
  const seasonalPath = `/logos/seasonal/${withBackground ? "bg/" : ""}${season}.webp?v=7`;

  return (
    <Image
      {...props}
      alt={alt}
      className={[isSeasonal ? "object-contain object-center" : "", className].filter(Boolean).join(" ")}
      src={isSeasonal ? seasonalPath : src}
      unoptimized={unoptimized || isSeasonal}
    />
  );
}
