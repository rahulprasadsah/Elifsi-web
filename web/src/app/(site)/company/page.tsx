import type { Metadata } from "next";
import { SplitHeading } from "@/components/motion/text";
import { Annotation, EnquiryCta, PageHeader } from "@/components/sections/PageBlocks";
import { siteConfig } from "@/lib/site-config";
import { pageMetadata } from "@/lib/seo";

const lead =
  "Elifsi Technologies Private Limited designs, engineers, launches, and maintains digital products, AI systems, automation, and custom software for individuals, startups, businesses, agencies, governments, institutions, and enterprises worldwide—built by dedicated full-stack developers hired in-house.";

export const metadata: Metadata = pageMetadata({ title: "Company", description: lead, path: "/company", photo: "1497366811353-6870744d04b2" });

const beliefs = [
  {
    title: "Software should not pass between disconnected vendors",
    body: "Design, frontend, backend, AI, and deployment usually sit with separate freelancers. Every handoff loses context—and that loss causes most post-launch bugs and missed deadlines.",
  },
  {
    title: "Architecture and SEO belong at the start",
    body: "An interface that looks sharp in a mockup but loads slowly, lacks semantic structure, or breaks under real data is unfinished. We build clean schemas and technical SEO from day one.",
  },
  {
    title: "Every sprint ships verifiable software",
    body: "Rather than disappearing for months behind status slides, our full-stack developers ship working features to a live staging environment every week.",
  },
  {
    title: "Claims stay strictly factual",
    body: "We never invent client logos, fake testimonials, or inflated numbers. We earn trust through transparent scoping, clean code ownership, and reliable post-launch maintenance.",
  },
];

const entity = [
  ["Legal Name", siteConfig.legalName],
  ["Core Focus", "Web, Mobile, AI Systems, Automation, Custom Coding & Maintenance"],
  ["Who We Serve", "Individuals, Startups, SMBs, Agencies, Governments & Enterprises Globally"],
  ["Engineering Model", "In-House Full-Stack Developers"],
  ["Headquarters", siteConfig.location],
  ["Contact", siteConfig.email],
];

export default function CompanyPage() {
  return (
    <>
      <PageHeader
        crumbs={[{ label: "Company" }]}
        idx="06"
        label="About Elifsi"
        title="Software engineered under one roof."
        lead={lead}
        photo="1497366811353-6870744d04b2"
        photoLayout="full"
      />

      <section className="section">
        <div className="frame">
          <Annotation idx="01">Principles</Annotation>
          <SplitHeading className="display-section" style={{ marginTop: 18, marginBottom: 40 }}>
            What we believe.
          </SplitHeading>
          <ol style={{ listStyle: "none", margin: 0, padding: 0, borderTop: "1px solid var(--contrast)" }}>
            {beliefs.map((b, i) => (
              <li className="belief-row" key={b.title}>
                <span className="row-idx">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="belief-title">{b.title}</h3>
                <p className="belief-body">{b.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section section-soft">
        <div className="frame grid-12">
          <div className="col-7">
            <Annotation idx="02">Entity Profile</Annotation>
            <SplitHeading className="display-section" style={{ marginTop: 18 }}>
              Built for long-term accountability.
            </SplitHeading>
            <p style={{ color: "var(--neutral)", marginTop: 20, maxWidth: "36rem" }}>
              Whether you are an individual creator coding a focused tool, a founder launching v1, an agency scaling
              engineering capacity, or an enterprise modernizing core workflows anywhere in the world, you work directly
              with our engineers in Janakpur, Nepal—and retain full source-code ownership upon delivery.
            </p>
          </div>
          <div className="col-5">
            <div style={{ borderTop: "1px solid var(--contrast)", paddingTop: 20 }}>
              <div className="mono-label" style={{ marginBottom: 18 }}>
                Entity Specification
              </div>
              <dl style={{ display: "grid", gap: 16, margin: 0, fontSize: 14 }}>
                {entity.map(([label, value]) => (
                  <div key={label}>
                    <dt className="mono-label">{label}</dt>
                    <dd style={{ marginTop: 4, fontWeight: 500 }}>{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </section>

      <EnquiryCta cta={{ label: "Speak to our engineers", stage: null }} />
    </>
  );
}
