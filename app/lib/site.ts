import { BRAND_LOGO_SVG } from "./brand-logo";

/** Production address. Set NEXT_PUBLIC_SITE_URL to change it (no trailing slash). */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3001").replace(/\/+$/, "");

/** Where company logos live. Set NEXT_PUBLIC_ASSETS_URL to change it. */
export const ASSETS_URL = (process.env.NEXT_PUBLIC_ASSETS_URL ?? "http://127.0.0.1:3003").replace(/\/+$/, "");

/** A stock's logo. A symbol with no logo answers 404. */
export function logoUrl(symbol: string): string {
  return `${ASSETS_URL}/logos/${encodeURIComponent(symbol)}`;
}

export const SITE_NAME = "MyTradePaper";
export const SITE_AUTHOR = "Prince Dubey";

/** Names Google may fall back to if it won't show the main one. Most preferred first. */
export const ALT_NAMES = ["MyTradePaper India", "MyTradePaper paper trading"];

/** Short line that goes after the name in titles and cards. */
export const TAGLINE = "Learn the Indian stock market by trading virtually";

export const DESCRIPTION =
  "Build your trading skills on the Indian stock market. Start with ₹2.5 lakh in virtual funds, research NSE companies, and follow your portfolio using market prices.";

export const BRAND_COLOR = "#037a68";


/** Absolute URL for a path on the site. */
export function absolute(path = "/"): string {
  return SITE_URL + (path.startsWith("/") ? path : `/${path}`);
}

/** The mark as an SVG data URL, for images drawn on the server (OG cards). */
export const LOGO_SVG_DATA_URL = "data:image/svg+xml;base64," + btoa(BRAND_LOGO_SVG);
