import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleBody } from "@/components/sections/ArticleBody";
import { EnquiryCta, PageHeader } from "@/components/sections/PageBlocks";
import { getJobBySlug, getOpenJobs } from "@/lib/cms/jobs";
import { jobPostingJsonLd, jsonLdString } from "@/lib/job-posting";
import { pageMetadata } from "@/lib/seo";

// Job detail (docs/PAGE-MAP.md): static, refreshed every 5 minutes and on
// admin saves (Phase 4). Draft or closed roles 404.

export const revalidate = 300;

export async function generateStaticParams() {
  return (await getOpenJobs()).map((j) => ({ slug: j.slug }));
}

export async function generateMetadata(props: PageProps<"/careers/[slug]">): Promise<Metadata> {
  const job = await getJobBySlug((await props.params).slug);
  return job ? pageMetadata({ title: `${job.title} — Careers`, description: job.summary, path: `/careers/${job.slug}` }) : {};
}

function closingDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

export default async function JobPage(props: PageProps<"/careers/[slug]">) {
  const job = await getJobBySlug((await props.params).slug);
  if (!job) notFound();
  const applyHref = `/careers/apply?job=${encodeURIComponent(job.slug)}`;

  const facts: [string, string][] = [
    ["Area", job.department],
    ["Location", job.location],
    ["Type", job.employmentType],
  ];
  if (job.closesAt) facts.push(["Closes", closingDate(job.closesAt)]);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(jobPostingJsonLd(job)) }} />
      <PageHeader
        crumbs={[{ href: "/careers", label: "Careers" }, { label: job.title }]}
        idx="01"
        label={[job.code, job.department].filter(Boolean).join(" · ")}
        title={job.title}
        lead={job.summary}
      />
      <section className="section">
        <div className="frame grid-12">
          <aside className="col-3">
            {facts.map(([label, value]) => (
              <div key={label} style={{ marginBottom: 18 }}>
                <p className="mono-label">{label}</p>
                <p style={{ marginTop: 6, fontSize: 15, color: "var(--contrast)" }}>{value}</p>
              </div>
            ))}
            <Link className="btn btn-crimson" href={applyHref} style={{ marginTop: 8 }}>
              Apply for this role →
            </Link>
          </aside>
          <article className="col-9 article-prose">
            {job.descriptionMd ? <ArticleBody markdown={job.descriptionMd} /> : <p>{job.summary}</p>}
            <div style={{ marginTop: 40 }}>
              <Link className="btn btn-crimson" href={applyHref}>
                Apply for this role →
              </Link>
              <p style={{ marginTop: 14, fontSize: 13, color: "var(--neutral)" }}>
                Applying needs a free Elifsi account, so we can reply to a verified email.
              </p>
            </div>
          </article>
        </div>
      </section>
      <EnquiryCta cta={{ label: "Apply for this role", stage: null, href: applyHref }} soft />
    </>
  );
}
