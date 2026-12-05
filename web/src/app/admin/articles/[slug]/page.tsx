import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteArticle } from "@/app/admin/actions";
import { ArticleEditor } from "@/components/admin/ArticleEditor";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { requireAdmin } from "@/lib/auth";
import { getArticleForEdit } from "@/lib/admin/data";
import { adminMetadata } from "@/lib/admin/metadata";

export const generateMetadata = () => adminMetadata("Edit article");

export default async function EditArticle(props: PageProps<"/admin/articles/[slug]">) {
  await requireAdmin();
  const { slug } = await props.params;
  const { saved } = await props.searchParams;
  const found = await getArticleForEdit(slug);
  if (!found) notFound();
  const { article, source } = found;

  return (
    <>
      <Link href="/admin/articles" style={{ fontSize: 13.5, color: "var(--neutral)" }}>
        ← Articles
      </Link>
      <h1 className="admin-title">{article.title}</h1>
      {saved ? <p className="admin-flash ok" style={{ marginTop: 16 }}>Article created.</p> : null}
      {source === "code" ? (
        <p className="admin-flash ok" style={{ marginTop: 16, borderColor: "var(--border-strong)", background: "#fff", color: "var(--neutral)" }}>
          This is a built-in article. Saving stores your edited copy; it replaces the built-in text only once published.
        </p>
      ) : null}
      <ArticleEditor article={article} source={source} />
      {source !== "code" ? (
        <form action={deleteArticle} className="admin-panel" style={{ marginTop: 18 }}>
          <input type="hidden" name="slug" value={article.slug} />
          <p className="mono-label">Danger zone</p>
          <p style={{ margin: "8px 0 14px", fontSize: 14, color: "var(--neutral)" }}>
            {source === "override"
              ? "Deleting your version brings back the built-in article text."
              : "Deleting removes the article from the site for good."}
          </p>
          <ConfirmButton message={source === "override" ? "Delete your version and restore the built-in article?" : `Delete “${article.title}”? This can't be undone.`}>
            {source === "override" ? "Delete my version" : "Delete article"}
          </ConfirmButton>
        </form>
      ) : null}
    </>
  );
}
