import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { formatNepalTime } from "@/lib/admin/application-status";
import { listArticlesForAdmin } from "@/lib/admin/data";
import { adminMetadata } from "@/lib/admin/metadata";

export const generateMetadata = () => adminMetadata("Articles");

const SOURCE_LABEL = { code: "Built-in", override: "Built-in, edited", stored: "Written here" } as const;

export default async function AdminArticles(props: PageProps<"/admin/articles">) {
  await requireAdmin();
  const { deleted } = await props.searchParams;
  const rows = await listArticlesForAdmin();

  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 12, flexWrap: "wrap" }}>
        <div>
          <p className="mono-label">05 · Insights</p>
          <h1 className="admin-title">Articles</h1>
        </div>
        <Link className="btn btn-crimson" href="/admin/articles/new">
          New article
        </Link>
      </div>
      <p style={{ marginTop: 10, color: "var(--neutral)", fontSize: 14 }}>
        Built-in articles come with the site. Editing one saves your version here; publish it to replace the built-in
        text, or delete your version to go back to it.
      </p>
      {deleted ? (
        <p className="admin-flash ok" style={{ marginTop: 16 }}>
          {deleted === "restored" ? "Your version was deleted; the built-in article is live again." : "Article deleted."}
        </p>
      ) : null}

      <div className="admin-table-wrap" style={{ marginTop: 20 }}>
        <table className="admin-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Title</th>
              <th>Source</th>
              <th>Status</th>
              <th>Edited</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.slug}>
                <td style={{ whiteSpace: "nowrap" }}>{r.publishedAt}</td>
                <td>
                  <Link href={`/admin/articles/${r.slug}`} style={{ fontWeight: 600 }}>
                    {r.title}
                  </Link>
                  <div style={{ fontSize: 13, color: "var(--neutral)" }}>{r.category}</div>
                </td>
                <td>{SOURCE_LABEL[r.source]}</td>
                <td>
                  <span className={r.status === "published" ? "pill pill-accent" : "pill"}>{r.status}</span>
                  {r.source === "override" && r.status === "draft" ? (
                    <div style={{ fontSize: 12, color: "var(--neutral)", marginTop: 4 }}>built-in version live</div>
                  ) : null}
                </td>
                <td style={{ whiteSpace: "nowrap" }}>{r.updatedAt ? formatNepalTime(r.updatedAt) : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
