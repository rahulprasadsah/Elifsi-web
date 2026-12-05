import type { Metadata } from "next";
import { ArticleBody } from "@/components/sections/ArticleBody";
import { PageHeader } from "@/components/sections/PageBlocks";
import { LEGAL_UPDATED, termsMd } from "@/lib/data/legal";
import { pageMetadata } from "@/lib/seo";

const lead = "The rules for using elifsi.com.np, its accounts, contact forms and job applications.";

export const metadata: Metadata = pageMetadata({ title: "Terms of Use", description: lead, path: "/terms" });

const updated = new Date(`${LEGAL_UPDATED}T12:00:00+05:45`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

export default function Page() {
  return (
    <>
      <PageHeader crumbs={[{ label: "Terms of Use" }]} idx="02" label="Using This Site" title="Terms of Use" lead={lead} />
      <section className="section">
        <div className="frame grid-12">
          <aside className="col-3">
            <p className="mono-label">Last updated</p>
            <p style={{ marginTop: 8, fontSize: 14, color: "var(--neutral)" }}>{updated}</p>
          </aside>
          <article className="col-9 article-prose">
            <ArticleBody markdown={termsMd} />
          </article>
        </div>
      </section>
    </>
  );
}
