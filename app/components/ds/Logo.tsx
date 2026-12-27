import { useId } from "react";
import { cn } from "@/app/lib/utils";
import { BRAND_LOGO_SVG } from "@/app/lib/brand-logo";

/** Corner radius of the logo's square, and of every app tile beside it, as a share of its size. */
export const LOGO_RADIUS = 0.28;

const INNER = BRAND_LOGO_SVG.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "");

/**
 * `shadow={false}` leaves off the logo's own drop shadow (a CSS filter), for a box that draws the
 * same shadow itself. A filter gets its own render surface, which shakes while it is scaled.
 */
export function LogoMark({ size = 32, badge = true, shadow = true, className }: { size?: number; badge?: boolean; shadow?: boolean; className?: string }) {
  const id = "brand-" + useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const svg = INNER
    .replace(/id="([^"]+)"/g, `id="${id}-$1"`)
    .replace(/url\(#([^)]+)\)/g, `url(#${id}-$1)`);
  return (
    <svg width={size} height={size} viewBox="0 0 1024 1024" aria-hidden className={cn("shrink-0", badge && shadow && "logo-badge", className)}>
      {badge ? (
        <g dangerouslySetInnerHTML={{ __html: svg }} />
      ) : (
        <MarkPaths ink="rgb(var(--brand))" />
      )}
    </svg>
  );
}

export function MarkPaths({ ink }: { ink: string; hole?: string }) {
  return (
    <g fill="none" stroke={ink} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M28 14 H60 L80 34 V80 Q80 86 74 86 H28 Q22 86 22 80 V20 Q22 14 28 14 Z M60 14 V34 H80" />
      <path d="M34 68 L46 55 L55 62 L68 46 M57 46 H68 V57" />
    </g>
  );
}
