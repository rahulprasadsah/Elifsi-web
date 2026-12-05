import type { Metadata } from "next";
import Link from "next/link";
import { Annotation, EnquiryCta, PageHeader, RuledList } from "@/components/sections/PageBlocks";
import { audiences } from "@/lib/data/audiences";
import { services } from "@/lib/data/services";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Services",
  description:
    "Elifsi covers the five disciplines a modern software product needs—from first system architecture and UI/UX to AI integration, launch SEO, and ongoing production maintenance.",
  path: "/services",
});

export default function ServicesPage() {
  return (
    <>
      <PageHeader
        crumbs={[{ label: "Services" }]}
        idx="02"
        label="Capabilities"
        title="Full-stack software capability, under one roof."
        lead="Elifsi covers the five disciplines a modern software product needs—from first system architecture and UI/UX to AI integration, launch SEO, and ongoing production maintenance."
      />

      <section className="section">
        <div className="frame">
          <RuledList
            style={{ marginTop: 0 }}
            items={services.map((s) => ({
              id: s.anchor,
              href: `/services/${s.slug}`,
              name: s.listName,
              summary: s.listSummary,
              meta: s.headerLabel,
            }))}
          />
        </div>
      </section>

      <section className="section section-soft">
        <div className="frame">
          <Annotation idx="02" style={{ marginBottom: 28 }}>
            Partner Tracks
          </Annotation>
          <div className="split-cols">
            {audiences.map((a, i) => (
              <div className="split-col" id={a.slug} key={a.slug}>
                <span className="mono-label">Track {String(i + 1).padStart(2, "0")}</span>
                <h3 className="font-display" style={{ fontSize: 30, textTransform: "uppercase", marginTop: 10 }}>
                  {a.name}
                </h3>
                <p style={{ color: "var(--neutral)", marginTop: 12 }}>{a.trackText}</p>
                <p style={{ marginTop: 16 }}>
                  <Link className="text-link-line" href={`/who-we-build-for/${a.slug}`}>
                    View track →
                  </Link>
                </p>
              </div>
            ))}
          </div>

          <div style={{ marginTop: 44 }}>
            <Link className="btn btn-crimson btn-lg" href="/contact">
              Discuss your project scope →
            </Link>
          </div>
        </div>
      </section>

      <EnquiryCta cta={{ label: "Discuss your project scope", stage: null }} />
    </>
  );
}
