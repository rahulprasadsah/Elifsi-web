// The small Markdown dialect used for Insights articles (code-written and, from
// Phase 4, written in the admin editor). Adapted from IECHM's lib/markdown.ts.
//
//   ## Heading / ### Subheading
//   - item / * item        → bulleted list
//   1. item                → numbered list
//   > text                 → callout (the prototype's crimson-ruled pull quote)
//   plain lines            → paragraph (consecutive lines are joined)
//
// Inline: **bold** and [links](/path). Everything else, backticks included, is
// kept as plain text, so nothing typed is ever silently dropped. The output is
// data, rendered by components/sections/ArticleBody.tsx without raw HTML.

export type ArticleBlock =
  | { type: "p"; text: string }
  | { type: "h2" | "h3"; text: string }
  | { type: "list"; items: string[]; ordered: boolean }
  | { type: "callout"; text: string };

export function markdownToBlocks(md: string): ArticleBlock[] {
  const lines = md.replace(/\r\n?/g, "\n").split("\n");
  const blocks: ArticleBlock[] = [];
  const startsBlock = (l: string) => /^#{2,3}\s/.test(l) || /^\s*([-*]|\d+\.)\s/.test(l) || /^>\s?/.test(l);
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i++;
      continue;
    }

    const heading = /^(#{2,3})\s+(.*)$/.exec(line);
    if (heading) {
      blocks.push({ type: heading[1].length === 2 ? "h2" : "h3", text: heading[2].trim() });
      i++;
      continue;
    }

    const listMatch = /^\s*([-*]|\d+\.)\s+/.exec(line);
    if (listMatch) {
      const ordered = /\d/.test(listMatch[1]);
      const items: string[] = [];
      while (i < lines.length) {
        const m = /^\s*([-*]|\d+\.)\s+(.*)$/.exec(lines[i]);
        if (!m || /\d/.test(m[1]) !== ordered) break;
        items.push(m[2].trim());
        i++;
      }
      blocks.push({ type: "list", items, ordered });
      continue;
    }

    if (/^>\s?/.test(line)) {
      const parts: string[] = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) {
        parts.push(lines[i].replace(/^>\s?/, "").trim());
        i++;
      }
      blocks.push({ type: "callout", text: parts.filter(Boolean).join(" ") });
      continue;
    }

    const para: string[] = [];
    while (i < lines.length && lines[i].trim() && !(para.length > 0 && startsBlock(lines[i]))) {
      para.push(lines[i].trim());
      i++;
    }
    blocks.push({ type: "p", text: para.join(" ") });
  }
  return blocks;
}

export type InlinePart =
  | { type: "text"; text: string }
  | { type: "bold"; text: string }
  | { type: "link"; text: string; href: string };

/** Splits a line into text, **bold** and [link](href) parts. */
export function parseInline(text: string): InlinePart[] {
  const parts: InlinePart[] = [];
  const re = /\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g;
  let last = 0;
  for (let m = re.exec(text); m; m = re.exec(text)) {
    if (m.index > last) parts.push({ type: "text", text: text.slice(last, m.index) });
    if (m[1] !== undefined) parts.push({ type: "bold", text: m[1] });
    else parts.push({ type: "link", text: m[2], href: m[3] });
    last = re.lastIndex;
  }
  if (last < text.length) parts.push({ type: "text", text: text.slice(last) });
  return parts;
}

/** Only same-site paths, http(s) and mailto links are rendered as links. */
export function isSafeHref(href: string) {
  return /^(\/(?!\/)|https?:\/\/|mailto:|#)/i.test(href);
}
