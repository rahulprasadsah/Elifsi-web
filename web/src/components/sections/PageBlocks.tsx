import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { Idx, SplitHeading, WithArrow } from "@/components/motion/text";
import { Photo } from "@/components/ui/Photo";
import type { FaqBlock, PageCta, SpecBlock } from "@/lib/data/page-blocks";
import { siteConfig } from "@/lib/site-config";
import { breadcrumbLd } from "@/lib/structured-data";
import { JsonLd } from "@/components/seo/JsonLd";

// Building blocks for the inner pages (services, audiences, process, company…),
// matching the prototype's markup class for class.

const two = (n: number) => String(n).padStart(2, "0");

export type Crumb = { href?: string; label: string };

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  const all: Crumb[] = [{ href: "/", label: "Home" }, ...items];
  return (
    <div className="breadcrumbs">
      {/* Breadcrumb structured data, built from the same items as the visible trail. */}
      <JsonLd data={breadcrumbLd(all)} />
      {all.map((c, i) => (
        <Fragment key={i}>
          {i > 0 ? <span>/</span> : null}
          {c.href ? <Link href={c.href}>{c.label}</Link> : <span>{c.label}</span>}
        </Fragment>
      ))}
    </div>
  );
}

/** Section marker: crimson index + label, e.g. "01 Scope". */
export function Annotation({ idx, children, style }: { idx: string; children: ReactNode; style?: React.CSSProperties }) {
  return (
    <span className="annotation" style={style}>
      <Idx>{idx}</Idx> {children}
    </span>
  );
}

export function PageHeader({
  crumbs,
  idx,
  label,
  title,
  lead,
  photo,
  photoLayout = "side",
}: {
  crumbs: Crumb[];
  idx: string;
  label: string;
  title: string;
  lead: string;
  photo?: string;
  /** "side": photo in a right-hand column (service, audience and article pages);
   *  "full": full-width photo under the text (company page). */
  photoLayout?: "side" | "full";
}) {
  const text = (
    <>
      <Breadcrumbs items={crumbs} />
      <Annotation idx={idx}>{label}</Annotation>
      <SplitHeading as="h1" className="page-title" style={{ marginTop: 18 }}>
        {title}
      </SplitHeading>
      <p className="page-lead">{lead}</p>
    </>
  );
  if (!photo || photoLayout === "full") {
    return (
      <section className="page-header">
        <div className="frame">
          {text}
          {photo ? (
            <figure className="page-photo">
              <Photo className="page-photo-img" id={photo} sizes="(min-width: 1240px) 1192px, 100vw" priority />
            </figure>
          ) : null}
        </div>
      </section>
    );
  }
  // With a photo: text left, photo right (prototype: illustrations.js "has-photo" layout).
  return (
    <section className="page-header has-illo has-photo">
      <div className="frame">
        <div className="ph-text">{text}</div>
        <figure className="page-photo">
          <Photo className="page-photo-img" id={photo} sizes="(min-width: 960px) 560px, 100vw" priority />
        </figure>
      </div>
    </section>
  );
}

const sideHeading = { marginTop: 16, fontSize: "clamp(2rem, 3.6vw, 3rem)" };

/** Two-column section: label + heading on the left, numbered list on the right. */
export function SpecSection({ idx, block, soft }: { idx: string; block: SpecBlock; soft?: boolean }) {
  return (
    <section className={soft ? "section section-soft" : "section"}>
      <div className="frame grid-12">
        <div className="col-4">
          <Annotation idx={idx}>{block.label}</Annotation>
          <SplitHeading className="display-section" style={sideHeading}>
            {block.heading}
          </SplitHeading>
        </div>
        <div className="col-8">
          <ol className="numbered-spec">
            {block.items.map((item, i) => (
              <li key={i}>
                <span className="spec-num">{two(i + 1)}</span>
                <span>{item}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

/** Label on the left, one large statement on the right. */
export function StatementSection({ idx, label, text, soft }: { idx: string; label: string; text: string; soft?: boolean }) {
  return (
    <section className={soft ? "section section-soft" : "section"}>
      <div className="frame grid-12">
        <div className="col-3">
          <Annotation idx={idx}>{label}</Annotation>
        </div>
        <div className="col-9">
          <p className="position-statement">{text}</p>
        </div>
      </div>
    </section>
  );
}

export type RuledItem = { href?: string; name: string; summary: string; meta: ReactNode; id?: string };

/** Numbered, ruled list of links (services list, audience list, capabilities). */
export function RuledList({ items, style }: { items: RuledItem[]; style?: React.CSSProperties }) {
  return (
    <ol className="ruled-list" style={style}>
      {items.map((item, i) => {
        const inner = (
          <>
            <span className="ruled-num">{two(i + 1)}</span>
            <span className="ruled-name">{item.name}</span>
            <span className="ruled-summary">{item.summary}</span>
            <span className="ruled-meta">{item.meta}</span>
          </>
        );
        return (
          <li className="ruled-item" id={item.id} key={item.name}>
            {item.href ? (
              <Link className="ruled-link" href={item.href}>
                {inner}
              </Link>
            ) : (
              <div className="ruled-link">{inner}</div>
            )}
          </li>
        );
      })}
    </ol>
  );
}

export function FaqSection({ idx, block, soft = true }: { idx: string; block: FaqBlock; soft?: boolean }) {
  return (
    <section className={soft ? "section section-soft" : "section"}>
      <div className="frame">
        <Annotation idx={idx}>{block.label}</Annotation>
        <SplitHeading className="display-section" style={{ marginTop: 18 }}>
          {block.heading}
        </SplitHeading>
        <div className="faq-list">
          {block.items.map((f) => (
            <details className="faq-item" key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function contactHref(stage?: string | null) {
  return stage ? `/contact?stage=${stage}` : "/contact";
}

/** Closing "Tell us what you need built." block used at the end of inner pages. */
export function EnquiryCta({ cta, soft }: { cta: PageCta; soft?: boolean }) {
  return (
    <section className={soft ? "section section-soft" : "section"}>
      <div className="frame grid-12">
        <div className="col-3">
          <Annotation idx="→">Enquiries</Annotation>
        </div>
        <div className="col-9">
          <SplitHeading className="display-section" style={{ fontSize: "clamp(2.6rem, 6.2vw, 5.4rem)", lineHeight: 0.92 }}>
            Tell us what you need built.
          </SplitHeading>
          <p className="hero-sub" style={{ marginTop: 24 }}>
            Share your idea, technical spec, or operational workflow. Our in-house engineers review constraints and send
            back a clear architecture and milestone plan.
          </p>
          <div className="hero-cta-row">
            <Link className="btn btn-crimson btn-lg" href={cta.href ?? contactHref(cta.stage)}>
              {cta.label} <span aria-hidden="true">→</span>
            </Link>
          </div>
          <p
            style={{
              marginTop: 32,
              paddingTop: 18,
              borderTop: "1px solid var(--border-strong)",
              fontFamily: "var(--font-mono)",
              fontSize: 11,
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              color: "var(--neutral)",
            }}
          >
            <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a> · Janakpur, Nepal
          </p>
        </div>
      </div>
    </section>
  );
}

/** "Explore service →" style meta text with the hover-nudged arrow. */
export function MetaArrow({ children }: { children: string }) {
  return <WithArrow>{children}</WithArrow>;
}
