import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site-config";

// robots.txt (docs/PRD.md §5.6): public pages open to search engines and AI
// search; private routes closed; sitemap listed. Non-production deployments
// (previews) are closed entirely so they never compete with the real site.

const privatePaths = ["/admin", "/api/", "/sign-in", "/careers/apply", "/__/"];

export default function robots(): MetadataRoute.Robots {
  if (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production") {
    return { rules: [{ userAgent: "*", disallow: "/" }] };
  }
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: privatePaths }],
    sitemap: `${siteConfig.url}/sitemap.xml`,
    host: siteConfig.url,
  };
}
