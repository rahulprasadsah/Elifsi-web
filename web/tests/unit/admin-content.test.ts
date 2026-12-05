// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
import { articleSchema, publishDateToDate, readingMinutes } from "@/lib/admin/article-schema";
import { filterInquiries, replyMailto, type InquiryRow } from "@/lib/admin/inquiry-status";
import { codeArticles, type Article } from "@/lib/data/articles";
import { fieldErrors } from "@/lib/careers/application";

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ unstable_cache: <T>(fn: T) => fn }));
const { mergeArticles, toArticle } = await import("@/lib/cms/articles");

function editorFields(a: Article) {
  return {
    slug: a.slug,
    title: a.title,
    metaTitle: a.metaTitle ?? "",
    category: a.category,
    summary: a.summary,
    lead: a.lead ?? "",
    photo: a.photo ?? "",
    takeawayLabel: a.takeawayLabel ?? "",
    keyTakeaways: a.keyTakeaways.join("\n"),
    bodyMd: a.bodyMd,
    readMinutes: String(a.readMinutes),
    inlineCtaLabel: a.inlineCta?.label ?? "",
    inlineCtaStage: a.inlineCta?.stage ?? "",
    closingCtaLabel: a.closingCta?.label ?? "",
    closingCtaStage: a.closingCta?.stage ?? "",
    status: "draft",
    publishedAt: a.publishedAt,
  };
}

describe("articleSchema", () => {
  it("accepts every built-in article unchanged (editing one never fails validation)", () => {
    for (const a of codeArticles) {
      const r = articleSchema.safeParse(editorFields(a));
      expect(r.success, a.slug).toBe(true);
    }
  });
  it("turns takeaways into a list and blanks into null", () => {
    const r = articleSchema.parse({ ...editorFields(codeArticles[0]), keyTakeaways: " one \n\n two ", lead: "  ", inlineCtaLabel: "" });
    expect(r.keyTakeaways).toEqual(["one", "two"]);
    expect(r.lead).toBeNull();
    expect(r.inlineCtaLabel).toBeNull();
    expect(r.readMinutes).toBe(codeArticles[0].readMinutes);
  });
  it("rejects bad photo ids, unknown button types and thin bodies", () => {
    const r = articleSchema.safeParse({
      ...editorFields(codeArticles[0]),
      photo: "https://images.unsplash.com/photo-1",
      inlineCtaStage: "spam",
      bodyMd: "too short",
      readMinutes: "0",
    });
    expect(Object.keys(fieldErrors(r.error!)).sort()).toEqual(["bodyMd", "inlineCtaStage", "photo", "readMinutes"]);
  });
  it("estimates reading time and keeps the date in Nepal", () => {
    expect(readingMinutes("word ".repeat(1000))).toBe(5);
    expect(readingMinutes("")).toBe(1);
    expect(publishDateToDate("2026-12-05").toISOString().slice(0, 10)).toBe("2026-12-05");
  });
});

describe("article merge", () => {
  const stored = (over: Record<string, unknown>) =>
    toArticle({ id: (over.slug as string) ?? "new-note", data: () => ({ title: "T", bodyMd: "Body", status: "published", ...over }) } as never)!;

  it("keeps the built-in articles in the prototype's order", () => {
    expect(mergeArticles(codeArticles, []).map((a) => a.slug)).toEqual(codeArticles.map((a) => a.slug));
  });
  it("lets a published stored article replace a built-in one, but not a draft", () => {
    const slug = codeArticles[1].slug;
    const pub = { ...stored({ title: "Edited" }), slug, publishedAt: codeArticles[1].publishedAt };
    expect(mergeArticles(codeArticles, [pub]).find((a) => a.slug === slug)?.title).toBe("Edited");
    const draft = { ...pub, status: "draft" as const };
    expect(mergeArticles(codeArticles, [draft]).find((a) => a.slug === slug)?.title).toBe(codeArticles[1].title);
  });
  it("adds new published articles by date and never leaks the status field", () => {
    const fresh = { ...stored({}), slug: "new-note", publishedAt: "2026-12-01" };
    const merged = mergeArticles(codeArticles, [fresh]);
    expect(merged.at(-1)?.slug).toBe("new-note");
    expect("status" in merged.at(-1)!).toBe(false);
  });
  it("maps Firestore docs with safe defaults", () => {
    const a = toArticle({ id: "x", data: () => ({ title: "T", bodyMd: "B", readMinutes: -3, keyTakeaways: ["a", 5, " "], inlineCta: { label: " " } }) } as never);
    expect(a).toMatchObject({ slug: "x", category: "Engineering", readMinutes: 1, keyTakeaways: ["a"], status: "draft" });
    expect(a?.inlineCta).toBeUndefined();
    expect(toArticle({ id: "y", data: () => ({ title: "T" }) } as never)).toBeNull();
  });
});

describe("enquiries", () => {
  const rows: InquiryRow[] = [
    { id: "1", type: "idea", name: "Sita", email: "sita@example.com", company: "Acme", status: "new", createdAt: null, preview: "" },
    { id: "2", type: "evrry", name: "Ram", email: "ram@example.com", company: null, status: "replied", createdAt: null, preview: "" },
    { id: "3", type: "idea", name: "Gita", email: "gita@example.com", company: null, status: "archived", createdAt: null, preview: "" },
  ];
  const ids = (f: Parameters<typeof filterInquiries>[1]) => filterInquiries(rows, f).map((r) => r.id);
  it("hide archived unless asked, and filter by type, status and search", () => {
    expect(ids({})).toEqual(["1", "2"]);
    expect(ids({ status: "archived" })).toEqual(["3"]);
    expect(ids({ type: "idea" })).toEqual(["1"]);
    expect(ids({ q: "acme" })).toEqual(["1"]);
  });
  it("build a reply link that can't add headers", () => {
    const href = replyMailto("a@b.com?bcc=x@y.com", "idea");
    expect(href.startsWith("mailto:a@b.com%3Fbcc%3Dx@y.com?subject=")).toBe(true);
    expect(href).toContain("Startup%20MVP");
  });
});
