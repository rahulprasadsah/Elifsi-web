import type { Metadata } from "next";
import { siteConfig } from "./site-config";

// Per-page metadata (docs/PRD.md §5.6): title, description, canonical URL,
// Open Graph and Twitter tags. Next merges metadata shallowly, so pages must
// set openGraph themselves; this helper keeps that consistent. Adapted from IECHM.

export type PageSeo = {
  /** Page title; the root layout adds " — Elifsi Technologies". */
  title: string;
  /** Use the title exactly as given (no suffix). */
  absoluteTitle?: boolean;
  description: string;
  /** Path from the site root, e.g. "/services/web-mobile". */
  path: string;
  /** Unsplash photo id for the share image; defaults to the generated brand image. */
  photo?: string;
  type?: "website" | "article";
  noindex?: boolean;
  publishedTime?: string;
};

/** Search results show about 160 characters: cut longer text at a word. */
export function clampDescription(text: string, max = 160): string {
  const flat = text.replace(/\s+/g, " ").trim();
  if (flat.length <= max) return flat;
  return `${flat.slice(0, flat.lastIndexOf(" ", max - 1)).replace(/[,;:.\s—-]+$/, "")}…`;
}

export function pageMetadata(p: PageSeo): Metadata {
  const description = clampDescription(p.description);
  const fullTitle = p.absoluteTitle ? p.title : `${p.title} — ${siteConfig.name}`;
  // A page's own openGraph replaces the inherited one (Next merges shallowly),
  // so the generated app/opengraph-image must be named explicitly.
  const images = p.photo
    ? [{ url: `https://images.unsplash.com/photo-${p.photo}?auto=format&fit=crop&w=1200&h=630&q=80`, width: 1200, height: 630, alt: p.title }]
    : [{ url: "/opengraph-image", width: 1200, height: 630, alt: `${siteConfig.name}: Engineering software that scales with you.` }];
  return {
    title: p.absoluteTitle ? { absolute: p.title } : p.title,
    description,
    alternates: { canonical: p.path },
    ...(p.noindex ? { robots: { index: false, follow: true } } : {}),
    openGraph: {
      title: fullTitle,
      description,
      url: p.path,
      siteName: siteConfig.name,
      locale: "en_US",
      type: p.type ?? "website",
      ...(p.publishedTime ? { publishedTime: p.publishedTime } : {}),
      images,
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: images.map((i) => i.url),
    },
  };
}
