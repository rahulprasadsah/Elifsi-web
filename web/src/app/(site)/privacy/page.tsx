import type { Metadata } from "next";
import { ArticleBody } from "@/components/sections/ArticleBody";
import { PageHeader } from "@/components/sections/PageBlocks";
import { LEGAL_UPDATED, privacyMd } from "@/lib/data/legal";
import { pageMetadata } from "@/lib/seo";

const lead = "What personal data elifsi.com.np collects, why, who processes it, how long we keep it, and how to ask us to change or delete it.";

export const metadata: Metadata = pageMetadata({ title: "Privacy Policy", description: lead, path: "/privacy" });

const updated = new Date(`${LEGAL_UPDATED}T12:00:00+05:45`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

export default function Page() {
  return (
    <>
      <PageHeader crumbs={[{ label: "Privacy Policy" }]} idx="01" label="Your Data" title="Privacy Policy" lead={lead} />
      <section className="section">
        <div className="frame grid-12">
          <aside className="col-3">
            <p className="mono-label">Last updated</p>
            <p style={{ marginTop: 8, fontSize: 14, color: "var(--neutral)" }}>{updated}</p>
          </aside>
          <article className="col-9 article-prose">
            <ArticleBody markdown={privacyMd} />
          </article>
        </div>
      </section>
    </>
  );
}
