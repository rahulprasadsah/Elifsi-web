import Link from "next/link";
import { ArticleEditor } from "@/components/admin/ArticleEditor";
import { requireAdmin } from "@/lib/auth";
import { adminMetadata } from "@/lib/admin/metadata";

export const generateMetadata = () => adminMetadata("New article");

export default async function NewArticle() {
  await requireAdmin();
  return (
    <>
      <Link href="/admin/articles" style={{ fontSize: 13.5, color: "var(--neutral)" }}>
        ← Articles
      </Link>
      <h1 className="admin-title">New article</h1>
      <ArticleEditor article={null} source="stored" />
    </>
  );
}
