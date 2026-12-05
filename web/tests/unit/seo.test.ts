import { describe, expect, it } from "vitest";
import { contentSecurityPolicy } from "@/lib/csp";
import { codeArticles } from "@/lib/data/articles";
import { privacyMd, termsMd } from "@/lib/data/legal";
import { markdownToBlocks, parseInline, isSafeHref } from "@/lib/markdown";
import { clampDescription, pageMetadata } from "@/lib/seo";
import { articleLd, breadcrumbLd, jsonLdString, organizationLd } from "@/lib/structured-data";

describe("pageMetadata", () => {
  it("sets canonical, Open Graph and Twitter consistently", () => {
    const m = pageMetadata({ title: "Careers", description: "Join us.", path: "/careers", photo: "1517245386807-bb43f82c33c4" });
    expect(m.title).toBe("Careers");
    expect(m.alternates?.canonical).toBe("/careers");
    expect(m.openGraph).toMatchObject({ title: "Careers — Elifsi Technologies", url: "/careers", siteName: "Elifsi Technologies" });
    expect(JSON.stringify(m.openGraph)).toContain("photo-1517245386807-bb43f82c33c4");
    expect(m.twitter).toMatchObject({ card: "summary_large_image" });
  });
  it("keeps absolute titles as they are and falls back to the generated share image", () => {
    const m = pageMetadata({ title: "Evrry — AI Concierge", absoluteTitle: true, description: "x", path: "/products/evrry" });
    expect(m.title).toEqual({ absolute: "Evrry — AI Concierge" });
    expect(m.openGraph?.title).toBe("Evrry — AI Concierge");
    expect(JSON.stringify(m.openGraph)).toContain('"url":"/opengraph-image"');
  });
  it("can mark pages noindex", () => {
    expect(pageMetadata({ title: "Sign In", description: "x", path: "/sign-in", noindex: true }).robots).toEqual({ index: false, follow: true });
  });
  it("cuts long descriptions at a word", () => {
    const long = "word ".repeat(60);
    const d = clampDescription(long);
    expect(d.length).toBeLessThanOrEqual(161);
    expect(d.endsWith("…")).toBe(true);
    expect(clampDescription("Short.")).toBe("Short.");
  });
});

describe("structured data", () => {
  it("describes the organisation", () => {
    expect(organizationLd()).toMatchObject({ "@type": "Organization", legalName: "Elifsi Technologies Private Limited", email: "contact@elifsi.com.np" });
  });
  it("builds breadcrumbs with links except the current page", () => {
    const ld = breadcrumbLd([{ href: "/", label: "Home" }, { href: "/insights", label: "Insights" }, { label: "Architecture" }]);
    expect(ld.itemListElement).toEqual([
      { "@type": "ListItem", position: 1, name: "Home", item: "https://elifsi.com.np/" },
      { "@type": "ListItem", position: 2, name: "Insights", item: "https://elifsi.com.np/insights" },
      { "@type": "ListItem", position: 3, name: "Architecture" },
    ]);
  });
  it("describes articles", () => {
    const ld = articleLd(codeArticles[0]);
    expect(ld).toMatchObject({ "@type": "Article", datePublished: codeArticles[0].publishedAt });
    expect(ld.headline.length).toBeLessThanOrEqual(110);
  });
  it("can't break out of the script tag", () => {
    expect(jsonLdString({ x: "</script><script>alert(1)</script>" })).not.toContain("<");
  });
});

describe("Content-Security-Policy", () => {
  const prod = contentSecurityPolicy({ dev: false, authDomain: "elifsi.com.np" });
  const dev = contentSecurityPolicy({ dev: true, authDomain: "elifsi-np.firebaseapp.com" });
  it("allows exactly the services the site uses", () => {
    expect(prod).toContain("script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com https://apis.google.com;");
    expect(prod).toContain("img-src 'self' data: blob: https://images.unsplash.com");
    expect(prod).toContain("https://firebasestorage.googleapis.com");
    expect(prod).toContain("frame-src 'self' https://challenges.cloudflare.com https://elifsi.com.np");
  });
  it("locks down plugins, framing, base and form targets", () => {
    for (const d of ["object-src 'none'", "frame-ancestors 'none'", "base-uri 'self'", "form-action 'self'", "upgrade-insecure-requests"]) {
      expect(prod).toContain(d);
    }
  });
  it("allows the local emulators only in emulator test builds", () => {
    const e2e = contentSecurityPolicy({ dev: false, authDomain: "demo.firebaseapp.com", emulators: true });
    expect(e2e).toContain("http://127.0.0.1:9099");
    expect(e2e).not.toContain("upgrade-insecure-requests");
    expect(prod).not.toContain("127.0.0.1");
  });
  it("only loosens for the dev server", () => {
    expect(prod).not.toContain("unsafe-eval");
    expect(prod).not.toContain("ws:");
    expect(dev).toContain("'unsafe-eval'");
    expect(dev).not.toContain("upgrade-insecure-requests");
  });
});

describe("legal pages", () => {
  it("render in the article Markdown with safe links only", () => {
    for (const md of [privacyMd, termsMd]) {
      const blocks = markdownToBlocks(md);
      expect(blocks.filter((b) => b.type === "h2").length).toBeGreaterThan(5);
      const links = blocks
        .flatMap((b) => ("text" in b ? [b.text] : "items" in b ? b.items : []))
        .flatMap(parseInline)
        .filter((p) => p.type === "link");
      expect(links.length).toBeGreaterThan(0);
      for (const l of links) expect(isSafeHref((l as { href: string }).href)).toBe(true);
      expect(md).not.toContain("`");
    }
  });
  it("name the data and services the site really uses", () => {
    for (const word of ["Firebase", "Vercel", "Resend", "Cloudflare", "Unsplash", "__session", "12 months", "24 months"]) {
      expect(privacyMd).toContain(word);
    }
  });
});
