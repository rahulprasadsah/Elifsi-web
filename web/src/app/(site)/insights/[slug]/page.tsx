import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleBody } from "@/components/sections/ArticleBody";
import { contactHref, EnquiryCta, PageHeader } from "@/components/sections/PageBlocks";
import { codeArticles, getArticle } from "@/lib/data/articles";

export const dynamicParams = false;

export function generateStaticParams() {
  return codeArticles.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata(props: PageProps<"/insights/[slug]">): Promise<Metadata> {
  const article = getArticle((await props.params).slug);
  return article
    ? { title: article.metaTitle ? { absolute: article.metaTitle } : article.title, description: article.lead ?? article.summary }
    : {};
}

export default async function ArticlePage(props: PageProps<"/insights/[slug]">) {
  const article = getArticle((await props.params).slug);
  if (!article) notFound();
  const position = codeArticles.indexOf(article) + 1;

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
