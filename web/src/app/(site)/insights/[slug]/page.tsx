import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleBody } from "@/components/sections/ArticleBody";
import { contactHref, EnquiryCta, PageHeader } from "@/components/sections/PageBlocks";
import { getArticleBySlug, getArticles } from "@/lib/cms/articles";

// Static, rebuilt every 5 minutes and on admin saves; new slugs render on first visit.
export const revalidate = 300;

export async function generateStaticParams() {
  return (await getArticles()).map((a) => ({ slug: a.slug }));
}

export async function generateMetadata(props: PageProps<"/insights/[slug]">): Promise<Metadata> {
  const article = (await getArticleBySlug((await props.params).slug))?.article;
  return article
    ? { title: article.metaTitle ? { absolute: article.metaTitle } : article.title, description: article.lead ?? article.summary }
    : {};
}

export default async function ArticlePage(props: PageProps<"/insights/[slug]">) {
  const found = await getArticleBySlug((await props.params).slug);
  if (!found) notFound();
  const { article, position } = found;

  return (
    <>
      <PageHeader
        crumbs={[{ href: "/insights", label: "Insights" }, { label: article.category }]}
        idx={String(position).padStart(2, "0")}
        label={`${article.category} · ${article.readMinutes} min read`}
        title={article.title}
        lead={article.lead ?? article.summary}
        photo={article.photo}
      />
      <section className="section">
        <div className="frame grid-12">
          <aside className="col-3">
            <p className="mono-label">{article.takeawayLabel ?? "Key Takeaway"}</p>
            {article.keyTakeaways.map((t) => (
              <p key={t} style={{ marginTop: 10, fontSize: 14, color: "var(--neutral)" }}>
                {t}
              </p>
            ))}
          </aside>
          <article className="col-9 article-prose">
            <ArticleBody markdown={article.bodyMd} />
            <div style={{ marginTop: 40 }}>
              <Link className="btn btn-crimson" href={contactHref(article.inlineCta?.stage)}>
                {article.inlineCta?.label ?? "Discuss your project"} →
              </Link>
            </div>
          </article>
        </div>
      </section>
      <EnquiryCta cta={article.closingCta ?? { label: "Tell us what you are building", stage: null }} soft />
    </>
  );
}
