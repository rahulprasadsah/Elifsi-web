import type { Metadata } from "next";
import Link from "next/link";
import { EnquiryCta, PageHeader, RuledList } from "@/components/sections/PageBlocks";
import { processSteps } from "@/lib/data/process";
import { pageMetadata } from "@/lib/seo";

const lead =
  "Software applications follow the same discipline: understand the operational problem, architect the data and interfaces, build in verifiable weekly sprints, launch with technical SEO, and maintain reliability over time.";

export const metadata: Metadata = pageMetadata({ title: "Process", description: lead, path: "/process" });

export default function ProcessPage() {
  return (
    <>
      <PageHeader crumbs={[{ label: "Process" }]} idx="04" label="Process" title="Eight steps from brief to production." lead={lead} />
      <section className="section">
        <div className="frame">
          <RuledList
            style={{ marginTop: 0 }}
            items={processSteps.map((s) => ({ name: s.title, summary: s.summary, meta: s.meta }))}
          />
          <div style={{ marginTop: 44 }}>
            <Link className="btn btn-crimson btn-lg" href="/contact">
              Start from where you are →
            </Link>
          </div>
        </div>
      </section>
      <EnquiryCta cta={{ label: "Start from where you are", stage: null }} soft />
    </>
  );
}
