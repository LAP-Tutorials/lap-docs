"use client";

import Image, { type ImageProps } from "next/image";
import { useSeason } from "./SeasonalTheme";

type SeasonalLogoProps = ImageProps & {
  variant?: "color" | "bg" | "white";
};

export default function SeasonalLogo({
  src,
  className,
  unoptimized,
  variant = "color",
  ...props
}: SeasonalLogoProps) {
  const season = useSeason();
  const isSeasonal = season !== "none";
  const seasonalPath = variant === "bg"
    ? `/logos/seasonal/bg/${season}.webp?v=9`
    : `/logos/seasonal/${variant === "white" ? "white/" : ""}${season}.svg`;

  const image = (
    <Image
      {...props}
      className={[isSeasonal ? "object-contain object-center" : "", className].filter(Boolean).join(" ")}
      src={isSeasonal ? seasonalPath : src}
      unoptimized={unoptimized || isSeasonal}
    />
  );

  if (!isSeasonal || variant !== "bg") return image;

  return (
    <picture className="contents">
      <source
        type="image/webp"
        srcSet={`/logos/seasonal/bg/768/${season}.webp?v=9 768w, ${seasonalPath} 2048w`}
        sizes="(max-width: 352px) calc(100vw - 2rem), 20rem"
      />
      {image}
    </picture>
  );
}
