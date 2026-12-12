const PRODUCTION_URL = "https://elifsi.com.np";

export type SiteUrlEnv = {
  NEXT_PUBLIC_SITE_URL?: string;
  VERCEL_ENV?: string;
  NEXT_PUBLIC_VERCEL_ENV?: string;
  VERCEL_URL?: string;
  NEXT_PUBLIC_VERCEL_URL?: string;
};

function parseOriginUrl(value: string | undefined): { url: string; isLocal: boolean } | null {
  const trimmed = value?.trim().replace(/\/+$/, "");
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
    const isLocal = parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1" || parsed.hostname === "[::1]";
    return { url: trimmed, isLocal };
  } catch {
    return null;
  }
}

/**
 * Resolves the canonical site origin.
 * In Vercel production, local or empty overrides are ignored so sitemap.xml,
 * robots.txt, canonical links, and JSON-LD always resolve to https://elifsi.com.np.
 */
export function resolveSiteUrl(env: SiteUrlEnv): string {
  const vercelEnv = env.VERCEL_ENV || env.NEXT_PUBLIC_VERCEL_ENV;
  const parsed = parseOriginUrl(env.NEXT_PUBLIC_SITE_URL);

  if (vercelEnv === "production") {
    return parsed && !parsed.isLocal ? parsed.url : PRODUCTION_URL;
  }
  if (vercelEnv === "preview") {
    if (parsed && !parsed.isLocal) return parsed.url;
    const rawVercelUrl = (env.VERCEL_URL || env.NEXT_PUBLIC_VERCEL_URL)?.trim();
    const previewParsed = rawVercelUrl ? parseOriginUrl(`https://${rawVercelUrl.replace(/^https?:\/\//, "")}`) : null;
    return previewParsed ? previewParsed.url : PRODUCTION_URL;
  }
  return parsed ? parsed.url : PRODUCTION_URL;
}

// Company facts used across the site (metadata, footer, structured data).
export const siteConfig = {
  name: "Elifsi Technologies",
  legalName: "Elifsi Technologies Private Limited",
  url: resolveSiteUrl({
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
    VERCEL_ENV: process.env.VERCEL_ENV,
    NEXT_PUBLIC_VERCEL_ENV: process.env.NEXT_PUBLIC_VERCEL_ENV,
    VERCEL_URL: process.env.VERCEL_URL,
    NEXT_PUBLIC_VERCEL_URL: process.env.NEXT_PUBLIC_VERCEL_URL,
  }),
  email: "contact@elifsi.com.np",
  careersEmail: "careers@elifsi.com.np",
  location: "Janakpur, Nepal",
  tagline: "Building Software. Creating Possibilities.",
  title: "Elifsi Technologies — Custom Software, AI Systems & Automation",
  description:
    "Digital products, AI systems, automation, and custom coding built in-house for individuals, startups, SMBs, agencies, governments, institutions, and enterprises everywhere.",
} as const;
