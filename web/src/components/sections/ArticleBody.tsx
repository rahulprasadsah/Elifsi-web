import Link from "next/link";
import { isSafeHref, markdownToBlocks, parseInline } from "@/lib/markdown";

// Renders an article's Markdown body as the prototype's .article-prose markup.
// No raw HTML is ever injected, so admin-written text can't add scripts.

function Inline({ text }: { text: string }) {
  return (
    <>
      {parseInline(text).map((part, i) => {
        if (part.type === "bold") return <strong key={i}>{part.text}</strong>;
        if (part.type === "link") {
          if (!isSafeHref(part.href)) return <span key={i}>{part.text}</span>;
          return part.href.startsWith("/") ? (
            <Link key={i} href={part.href}>
              {part.text}
            </Link>
          ) : (
            <a key={i} href={part.href} rel="noreferrer">
              {part.text}
            </a>
          );
        }
        return <span key={i}>{part.text}</span>;
      })}
    </>
  );
}

export function ArticleBody({ markdown }: { markdown: string }) {
  return (
    <>
      {markdownToBlocks(markdown).map((b, i) => {
        switch (b.type) {
          case "h2":
            return <h2 key={i}>{b.text}</h2>;
          case "h3":
            return <h3 key={i}>{b.text}</h3>;
          case "callout":
            return (
              <div className="callout-rule" key={i}>
                <Inline text={b.text} />
              </div>
            );
          case "list": {
            const items = b.items.map((item, j) => (
              <li key={j}>
                <Inline text={item} />
              </li>
            ));
            return b.ordered ? <ol key={i}>{items}</ol> : <ul key={i}>{items}</ul>;
          }
          default:
            return (
              <p key={i}>
                <Inline text={b.text} />
              </p>
            );
        }
      })}
    </>
  );
}
