import type { Metadata } from "next";
import { ApplyForm } from "@/components/forms/ApplyForm";
import { SplitHeading } from "@/components/motion/text";
import { Annotation, Breadcrumbs } from "@/components/sections/PageBlocks";
import { getJobBySlug } from "@/lib/cms/jobs";
import { requireUser } from "@/lib/auth";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = {
  ...pageMetadata({
    title: "Apply for a Role — Elifsi Technologies",
    absoluteTitle: true,
    description: "Apply for an engineering, AI or design role at Elifsi Technologies.",
    path: "/careers/apply",
  }),
  robots: { index: false },
};

// Sign-in required (docs/TECHNICAL-DESIGN.md §5.1): signed-out visitors go to
// /sign-in and come back here, job and all.
export default async function ApplyPage(props: PageProps<"/careers/apply">) {
  const { job: jobParam } = await props.searchParams;
  const user = await requireUser(
    typeof jobParam === "string" ? `/careers/apply?job=${encodeURIComponent(jobParam)}` : "/careers/apply",
  );
  const job = typeof jobParam === "string" ? await getJobBySlug(jobParam) : undefined;

  return (
    <section className="section">
      <div className="frame" id="careers-apply-root">
        <div style={{ maxWidth: 620, marginInline: "auto" }}>
          <Breadcrumbs items={[{ href: "/careers", label: "Careers" }, { label: "Apply" }]} />
          <Annotation idx="02">Candidate Application</Annotation>
          <SplitHeading as="h1" className="page-title" style={{ marginTop: 16, fontSize: "clamp(2.2rem, 4.2vw, 3.2rem)" }}>
            Tell us what you want to build.
          </SplitHeading>
          <p style={{ marginTop: 14, color: "var(--neutral)" }}>
            Signed in as <strong style={{ color: "var(--contrast)" }}>{user.email}</strong>. Submissions route directly
            into Elifsi&apos;s engineering hiring inbox.
          </p>
          <ApplyForm email={user.email} jobSlug={job?.slug} roleTitle={job?.title} department={job?.department} />
        </div>
      </div>
    </section>
  );
}
