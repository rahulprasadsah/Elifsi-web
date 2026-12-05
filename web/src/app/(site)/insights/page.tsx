import type { Metadata } from "next";
import Link from "next/link";
import { WithArrow } from "@/components/motion/text";
import { EnquiryCta, PageHeader } from "@/components/sections/PageBlocks";
import { codeArticles } from "@/lib/data/articles";

const lead =
  "Practical technical notes on full-stack architecture, permission-safe AI systems, workflow automation, and shipping fast, search-ready web applications.";

export const metadata: Metadata = { title: "Engineering Notes & Insights", description: lead };

export default function InsightsPage() {
  return (
    <>
      <PageHeader crumbs={[{ label: "Insights" }]} idx="05" label="Engineering Notes" title="Guides from our engineers." lead={lead} />
      <section className="section">
        <div className="frame">
          <ol className="notes-list" style={{ marginTop: 0, borderTop: "1px solid var(--contrast)" }}>
            {codeArticles.map((a) => (
              <li className="note-item" key={a.slug}>
                <Link className="note-link" href={`/insights/${a.slug}`}>
                  <span className="mono-label" style={{ color: "var(--accent)" }}>
                    {a.category}
                  </span>
                  <span className="note-title">{a.title}</span>
                  <span className="mono-label" style={{ textAlign: "right" }}>
                    <WithArrow>{`${a.readMinutes} min read`}</WithArrow>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <EnquiryCta cta={{ label: "Discuss architecture with us", stage: null }} soft />
    </>
  );
}
