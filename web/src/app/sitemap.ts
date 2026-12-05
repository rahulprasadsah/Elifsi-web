import type { MetadataRoute } from "next";
import { getArticles } from "@/lib/cms/articles";
import { getOpenJobs } from "@/lib/cms/jobs";
import { audiences } from "@/lib/data/audiences";
import { services } from "@/lib/data/services";
import { siteConfig } from "@/lib/site-config";

// sitemap.xml (docs/PRD.md §5.6): every public page, open jobs and live
// articles. Sign-in, apply and admin are left out (nothing to index there).
// Rebuilt every 5 minutes, like the job and article pages.

export const revalidate = 300;

const url = (path: string) => new URL(path, siteConfig.url).toString();

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [articles, jobs] = await Promise.all([getArticles(), getOpenJobs()]);
  const fixed = ["/", "/services", "/who-we-build-for", "/products/evrry", "/process", "/insights", "/careers", "/company", "/contact", "/privacy", "/terms"];
  return [
    ...fixed.map((p) => ({ url: url(p), changeFrequency: "monthly" as const, priority: p === "/" ? 1 : 0.7 })),
    ...services.map((s) => ({ url: url(`/services/${s.slug}`), changeFrequency: "monthly" as const, priority: 0.8 })),
    ...audiences.map((a) => ({ url: url(`/who-we-build-for/${a.slug}`), changeFrequency: "monthly" as const, priority: 0.6 })),
    ...articles.map((a) => ({ url: url(`/insights/${a.slug}`), lastModified: a.publishedAt, changeFrequency: "yearly" as const, priority: 0.6 })),
    ...jobs.map((j) => ({
      url: url(`/careers/${j.slug}`),
      ...(j.openedAt ? { lastModified: j.openedAt } : {}),
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
  ];
}
