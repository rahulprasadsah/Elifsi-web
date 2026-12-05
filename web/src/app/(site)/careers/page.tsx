import type { Metadata } from "next";
import Link from "next/link";
import { Annotation, EnquiryCta, PageHeader } from "@/components/sections/PageBlocks";
import { getOpenJobs } from "@/lib/cms/jobs";
import { pageMetadata } from "@/lib/seo";

const lead =
  "We recruit full-stack developers, AI engineers, and product designers who take pride in shipping clean, reliable software for individuals, startups, SMBs, agencies, governments, and enterprise teams.";

export const metadata: Metadata = pageMetadata({ title: "Careers", description: lead, path: "/careers", photo: "1517245386807-bb43f82c33c4" });

// Jobs come from Firestore: rebuilt every 5 minutes and on admin saves (Phase 4).
export const revalidate = 300;

const hiringSteps = [
  ["Portfolio & Code Review", "Share your GitHub, live shipped apps, or design work—we review real craft before scheduling calls."],
  ["Technical Walkthrough", "A focused conversation on architecture, debugging, APIs, and product trade-offs—no trivia puzzles."],
  ["Practical Collaboration", "A realistic feature or architecture exercise followed by a transparent offer and onboarding plan."],
];

export default async function CareersPage() {
  const jobs = await getOpenJobs();

  return (
    <>
      <PageHeader
        crumbs={[{ label: "Careers" }]}
        idx="01"
        label="Hiring Builders"
        title="Join our full-stack software engineering team."
        lead={lead}
        photo="1517245386807-bb43f82c33c4"
        photoLayout="full"
      />

      <section className="section">
        <div className="frame">
          <Annotation idx="02" style={{ marginBottom: 24 }}>
            Open Positions
          </Annotation>
          <div id="careers-jobs-list">
            {jobs.length === 0 ? (
              <div className="faq-item" style={{ padding: 26 }}>
                <h3>No open roles right now.</h3>
                <p style={{ marginTop: 8 }}>Register your interest with an Elifsi account and tell us what you build.</p>
                <div style={{ marginTop: 16 }}>
                  <Link className="pill-btn" href="/careers/apply">
                    Register Your Interest →
                  </Link>
                </div>
              </div>
            ) : (
              <div style={{ borderTop: "1px solid var(--contrast)" }}>
                {jobs.map((job) => (
                  <div className="ruled-row" key={job.slug}>
                    <span className="row-idx">{job.code}</span>
                    <Link className="row-title" href={`/careers/${job.slug}`}>
                      {job.title}
                    </Link>
                    <p className="row-desc">
                      {job.summary} {job.location} · {job.employmentType}.
                    </p>
                    <Link className="row-link" href={`/careers/apply?job=${job.slug}`} style={{ color: "var(--accent)" }}>
                      Apply →
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
          <p style={{ marginTop: 20, fontSize: 13, color: "var(--neutral)" }}>
            Applying requires a free Elifsi account so you can submit with a verified email.{" "}
            <Link
              href="/sign-in?redirect=/careers/apply"
              style={{ color: "var(--accent)", fontWeight: 600, textDecoration: "underline" }}
            >
              Sign in or create account →
            </Link>
          </p>
        </div>
      </section>

      <section className="section section-soft">
        <div className="frame">
          <Annotation idx="03" style={{ marginBottom: 28 }}>
            Hiring Process
          </Annotation>
          <div className="split-cols">
            {hiringSteps.map(([title, text], i) => (
              <div className="split-col" key={title}>
                <span className="mono-label">Step {String(i + 1).padStart(2, "0")}</span>
                <h3 className="font-display" style={{ fontSize: 28, textTransform: "uppercase", marginTop: 10 }}>
                  {title}
                </h3>
                <p style={{ color: "var(--neutral)", marginTop: 10 }}>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <EnquiryCta cta={{ label: "Apply for a role", stage: null, href: "/careers/apply" }} />
    </>
  );
}
