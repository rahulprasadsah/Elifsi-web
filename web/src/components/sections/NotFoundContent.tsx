import Link from "next/link";
import { SplitHeading, WithArrow } from "@/components/motion/text";
import { Annotation } from "@/components/sections/PageBlocks";

// The branded 404 (docs/PRD.md §5.1), used by app/not-found.tsx.
export function NotFoundContent() {
  return (
    <section className="section">
      <div className="frame" style={{ maxWidth: 760 }}>
        <Annotation idx="404">Page Not Found</Annotation>
        <SplitHeading as="h1" className="page-title" style={{ marginTop: 16 }}>
          This page doesn’t exist.
        </SplitHeading>
        <p className="lead" style={{ marginTop: 18 }}>
          The link may be old, or the page may have moved. Here are the places most people are looking for.
        </p>
        <div className="cta-group" style={{ marginTop: 28, display: "flex", gap: 14, flexWrap: "wrap", alignItems: "center" }}>
          <Link className="pill-btn pill-lg" href="/">
            <WithArrow>Back to home</WithArrow>
          </Link>
          <Link className="link-btn" href="/services">
            <WithArrow arrow="›">Services</WithArrow>
          </Link>
          <Link className="link-btn" href="/careers">
            <WithArrow arrow="›">Careers</WithArrow>
          </Link>
          <Link className="link-btn" href="/contact">
            <WithArrow arrow="›">Contact</WithArrow>
          </Link>
        </div>
      </div>
    </section>
  );
}
