import type { Metadata } from "next";
import Link from "next/link";
import { EnquiryCta, MetaArrow, PageHeader, RuledList } from "@/components/sections/PageBlocks";
import { audiences } from "@/lib/data/audiences";
import { pageMetadata } from "@/lib/seo";

const lead =
  "Every builder and organization brings different constraints on timeline, codebase complexity, compliance, and scale. Explore how our in-house engineers work across all six partner tracks worldwide.";

export const metadata: Metadata = pageMetadata({ title: "Who We Build For", description: lead, path: "/who-we-build-for" });

export default function AudiencesPage() {
  return (
    <>
      <PageHeader
        crumbs={[{ label: "Who We Build For" }]}
        idx="05"
        label="Partner Tracks"
        title="Software built for whoever needs it."
        lead={lead}
      />

      <section className="section">
        <div className="frame">
          <RuledList
            style={{ marginTop: 0 }}
            items={audiences.map((a) => ({
              href: `/who-we-build-for/${a.slug}`,
              name: a.name,
              summary: a.listSummary,
              meta: <MetaArrow>Track details</MetaArrow>,
            }))}
          />

          <div style={{ marginTop: 44 }}>
            <Link className="btn btn-crimson btn-lg" href="/contact">
              Have another build in mind? Tell us →
            </Link>
          </div>
        </div>
      </section>

      <EnquiryCta cta={{ label: "Tell us what you are building", stage: null }} soft />
    </>
  );
}
