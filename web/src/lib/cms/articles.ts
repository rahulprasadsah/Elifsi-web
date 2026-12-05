import "server-only";

import { unstable_cache } from "next/cache";
import type { DocumentSnapshot, Timestamp } from "firebase-admin/firestore";
import { codeArticles, type Article } from "@/lib/data/articles";
import type { PageCta } from "@/lib/data/page-blocks";
import { adminDb, isAdminConfigured } from "@/lib/firebase/admin";

// Insights articles = the code-written defaults (lib/data/articles.ts) merged
// with Firestore `articles/{slug}` (docs/DATA-MODEL.md). A *published* document
// with the same slug as a code article replaces it; a draft doesn't, so the
// code version stays live while an edit is being prepared. Cached under the
// "articles" tag (5 min); admin saves call updateTag("articles").

export const ARTICLES_TAG = "articles";

export type StoredArticle = Article & { status: "draft" | "published" };

const iso = (v: unknown): string | null =>
  v && typeof (v as Timestamp).toDate === "function" ? (v as Timestamp).toDate().toISOString() : null;
const str = (v: unknown) => (typeof v === "string" && v.trim() ? v : undefined);

function cta(v: unknown): PageCta | undefined {
  if (!v || typeof v !== "object") return undefined;
  const { label, stage } = v as { label?: unknown; stage?: unknown };
  return typeof label === "string" && label.trim() ? { label, stage: typeof stage === "string" && stage ? stage : null } : undefined;
}

/** Firestore document → article, or null if it lacks the essentials. */
export function toArticle(snap: Pick<DocumentSnapshot, "id" | "data">): StoredArticle | null {
  const d = snap.data();
  if (!d || typeof d.title !== "string" || typeof d.bodyMd !== "string") return null;
  return {
    slug: snap.id,
    title: d.title,
    category: str(d.category) ?? "Engineering",
    readMinutes: typeof d.readMinutes === "number" && d.readMinutes > 0 ? Math.round(d.readMinutes) : 1,
    summary: str(d.summary) ?? "",
    lead: str(d.lead),
    metaTitle: str(d.metaTitle),
    photo: str(d.photo),
    takeawayLabel: str(d.takeawayLabel),
    keyTakeaways: Array.isArray(d.keyTakeaways) ? d.keyTakeaways.filter((t: unknown): t is string => typeof t === "string" && !!t.trim()) : [],
    bodyMd: d.bodyMd,
    inlineCta: cta(d.inlineCta),
    closingCta: cta(d.closingCta),
    publishedAt: (iso(d.publishedAt) ?? iso(d.createdAt) ?? new Date(0).toISOString()).slice(0, 10),
    status: d.status === "published" ? "published" : "draft",
  };
}

/** Code articles with published Firestore articles laid over them, oldest first (as the prototype lists them). */
export function mergeArticles(code: Article[], stored: StoredArticle[]): Article[] {
  const bySlug = new Map<string, Article>(code.map((a) => [a.slug, a]));
  for (const a of stored) {
    if (a.status !== "published") continue;
    const { status: _status, ...article } = a;
    void _status;
    bySlug.set(a.slug, article);
  }
  return [...bySlug.values()].sort((a, b) => a.publishedAt.localeCompare(b.publishedAt) || a.title.localeCompare(b.title));
}

const loadPublished = unstable_cache(
  async (): Promise<StoredArticle[]> => {
    const snap = await adminDb().collection("articles").where("status", "==", "published").get();
    return snap.docs.map(toArticle).filter((a): a is StoredArticle => a !== null);
  },
  ["published-articles"],
  { tags: [ARTICLES_TAG], revalidate: 300 },
);

/** All live articles. Falls back to the code articles alone if Firestore can't be read. */
export async function getArticles(): Promise<Article[]> {
  if (!isAdminConfigured()) return mergeArticles(codeArticles, []);
  try {
    return mergeArticles(codeArticles, await loadPublished());
  } catch (err) {
    console.error("[cms/articles] could not load articles: %s", err instanceof Error ? err.message : err);
    return mergeArticles(codeArticles, []);
  }
}

export async function getArticleBySlug(slug: string): Promise<{ article: Article; position: number } | null> {
  const all = await getArticles();
  const i = all.findIndex((a) => a.slug === slug);
  return i === -1 ? null : { article: all[i], position: i + 1 };
}
