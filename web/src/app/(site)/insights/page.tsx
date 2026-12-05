import type { Metadata } from "next";
import Link from "next/link";
import { WithArrow } from "@/components/motion/text";
import { EnquiryCta, PageHeader } from "@/components/sections/PageBlocks";
import { getArticles } from "@/lib/cms/articles";
import { pageMetadata } from "@/lib/seo";

const lead =
  "Practical technical notes on full-stack architecture, permission-safe AI systems, workflow automation, and shipping fast, search-ready web applications.";

export const metadata: Metadata = pageMetadata({ title: "Engineering Notes & Insights", description: lead, path: "/insights" });

// Code articles + published Firestore articles: rebuilt every 5 minutes and on admin saves.
export const revalidate = 300;

export default async function InsightsPage() {
  const articles = await getArticles();
  return (
    <>
      <PageHeader crumbs={[{ label: "Insights" }]} idx="05" label="Engineering Notes" title="Guides from our engineers." lead={lead} />
      <section className="section">
        <div className="frame">
          <ol className="notes-list" style={{ marginTop: 0, borderTop: "1px solid var(--contrast)" }}>
            {articles.map((a) => (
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
