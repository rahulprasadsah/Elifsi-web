import { describe, expect, it } from "vitest";
import { isSafeHref, markdownToBlocks, parseInline } from "@/lib/markdown";

describe("markdownToBlocks", () => {
  it("parses headings, paragraphs, lists and callouts", () => {
    const md = "## Title\n\nFirst line\nsecond line\n\n- **A:** one\n- two\n\n1. x\n2. y\n\n> Pull quote\n> continues";
    expect(markdownToBlocks(md)).toEqual([
      { type: "h2", text: "Title" },
      { type: "p", text: "First line second line" },
      { type: "list", items: ["**A:** one", "two"], ordered: false },
      { type: "list", items: ["x", "y"], ordered: true },
      { type: "callout", text: "Pull quote continues" },
    ]);
  });

  it("starts a new block when a list follows a paragraph without a blank line", () => {
    expect(markdownToBlocks("Intro\n- item")).toEqual([
      { type: "p", text: "Intro" },
      { type: "list", items: ["item"], ordered: false },
    ]);
  });

  it("keeps unknown syntax as text", () => {
    expect(markdownToBlocks("Uses `sitemap.xml` # not a heading")).toEqual([
      { type: "p", text: "Uses `sitemap.xml` # not a heading" },
    ]);
  });
});

describe("parseInline", () => {
  it("splits bold and links", () => {
    expect(parseInline("**Bold:** see [docs](/process) now")).toEqual([
      { type: "bold", text: "Bold:" },
      { type: "text", text: " see " },
      { type: "link", text: "docs", href: "/process" },
      { type: "text", text: " now" },
    ]);
  });
});

describe("isSafeHref", () => {
  it("allows site paths, http(s), mailto and anchors only", () => {
    expect(isSafeHref("/contact")).toBe(true);
    expect(isSafeHref("https://elifsi.com.np")).toBe(true);
    expect(isSafeHref("mailto:contact@elifsi.com.np")).toBe(true);
    expect(isSafeHref("javascript:alert(1)")).toBe(false);
    expect(isSafeHref("//evil.example")).toBe(false);
  });
});
