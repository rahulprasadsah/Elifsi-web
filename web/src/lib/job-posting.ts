import type { Job } from "@/lib/data/jobs-seed";
import { siteConfig } from "@/lib/site-config";

// schema.org JobPosting for /careers/[slug] (Google Jobs). Only for open jobs.

const EMPLOYMENT_TYPE: Record<Job["employmentType"], string> = {
  "Full-time": "FULL_TIME",
  "Part-time": "PART_TIME",
  Contract: "CONTRACTOR",
  Internship: "INTERN",
};

/** Markdown → plain text with line breaks, enough for the `description` field. */
function plainText(md: string): string {
  return md
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/^#{2,3}\s+/gm, "")
    .replace(/^>\s?/gm, "")
    .trim();
}

export function jobPostingJsonLd(job: Job, now = new Date()) {
  const remote = /remote/i.test(job.location);
  return {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: job.title,
    description: [job.summary, plainText(job.descriptionMd)].filter(Boolean).join("\n\n"),
    identifier: { "@type": "PropertyValue", name: siteConfig.legalName, value: job.code || job.slug },
    datePosted: (job.openedAt ?? now.toISOString()).slice(0, 10),
    ...(job.closesAt ? { validThrough: job.closesAt } : {}),
    employmentType: EMPLOYMENT_TYPE[job.employmentType],
    hiringOrganization: { "@type": "Organization", name: siteConfig.legalName, sameAs: siteConfig.url },
    jobLocation: {
      "@type": "Place",
      address: { "@type": "PostalAddress", addressLocality: "Janakpur", addressCountry: "NP" },
    },
    ...(remote ? { jobLocationType: "TELECOMMUTE" } : {}),
    url: `${siteConfig.url}/careers/${job.slug}`,
  };
}

/** JSON for a <script type="application/ld+json">, safe against "</script>" in the text. */
export function jsonLdString(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
