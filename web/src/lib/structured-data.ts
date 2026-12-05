import type { Article } from "@/lib/data/articles";
import { siteConfig } from "./site-config";

// schema.org JSON-LD (docs/PRD.md §5.6): Organization + WebSite site-wide,
// BreadcrumbList with the visible breadcrumbs, Article on article pages,
// JobPosting on job pages (lib/job-posting.ts). Pure builders, unit-tested.

const abs = (path: string) => new URL(path, siteConfig.url).toString();

/** JSON for a <script type="application/ld+json">, safe against "</script>" in the text. */
export function jsonLdString(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function organizationLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": abs("/#organization"),
    name: siteConfig.name,
    legalName: siteConfig.legalName,
    url: siteConfig.url,
    logo: abs("/assets/elifsi-logo.png"),
    slogan: siteConfig.tagline,
    description: siteConfig.description,
    email: siteConfig.email,
    address: { "@type": "PostalAddress", addressLocality: "Janakpur", addressCountry: "NP" },
    contactPoint: [
      { "@type": "ContactPoint", contactType: "sales", email: siteConfig.email, url: abs("/contact") },
      { "@type": "ContactPoint", contactType: "human resources", email: siteConfig.careersEmail, url: abs("/careers") },
    ],
  };
}

export function websiteLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": abs("/#website"),
    name: siteConfig.name,
    url: siteConfig.url,
    inLanguage: "en",
    publisher: { "@id": abs("/#organization") },
  };
}

/** From the same items the visible breadcrumbs use. The last (current) page has no link, as Google allows. */
export function breadcrumbLd(items: { label: string; href?: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.label,
      ...(c.href ? { item: abs(c.href) } : {}),
    })),
  };
}

export function articleLd(a: Article) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: a.title.length > 110 ? `${a.title.slice(0, 109)}…` : a.title,
    description: a.lead ?? a.summary,
    datePublished: a.publishedAt,
    articleSection: a.category,
    ...(a.photo ? { image: `https://images.unsplash.com/photo-${a.photo}?auto=format&fit=crop&w=1200&q=80` } : {}),
    mainEntityOfPage: abs(`/insights/${a.slug}`),
    author: { "@type": "Organization", name: siteConfig.name, url: siteConfig.url },
    publisher: { "@id": abs("/#organization") },
  };
}
