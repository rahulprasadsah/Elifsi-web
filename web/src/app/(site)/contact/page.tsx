import type { Metadata } from "next";
import { ContactForm } from "@/components/forms/ContactForm";
import { PageHeader } from "@/components/sections/PageBlocks";
import { siteConfig } from "@/lib/site-config";
import { pageMetadata } from "@/lib/seo";

const lead =
  "Share your product goal, technical spec, or engineering application. Our team responds within 1–2 business days.";

export const metadata: Metadata = pageMetadata({ title: "Contact", description: lead, path: "/contact" });

export default function ContactPage() {
  return (
    <>
      <PageHeader crumbs={[{ label: "Contact" }]} idx="01" label="Start a Conversation" title="Tell us what you are building." lead={lead} />
      <section className="section">
        <div className="frame grid-12">
          <div className="col-7">
            <ContactForm />
          </div>
          <div className="col-5">
            <div style={{ borderTop: "1px solid var(--contrast)", paddingTop: 20, display: "grid", gap: 20 }}>
              <div>
                <div className="mono-label">Projects &amp; Business</div>
                <p style={{ margin: "6px 0 0", fontWeight: 500 }}>{siteConfig.email}</p>
              </div>
              <div>
                <div className="mono-label">Engineering Careers</div>
                <p style={{ margin: "6px 0 0", fontWeight: 500 }}>{siteConfig.careersEmail}</p>
              </div>
              <div>
                <div className="mono-label">Headquarters</div>
                <p style={{ margin: "6px 0 0", color: "var(--neutral)" }}>
                  {siteConfig.legalName}
                  <br />
                  {siteConfig.location}
                </p>
              </div>
              <div style={{ borderTop: "1px solid var(--border)", paddingTop: 18 }}>
                <div className="mono-label">What to Include</div>
                <p style={{ margin: "8px 0 0", fontSize: 13.5, color: "var(--neutral)" }}>
                  Include what you want built, who it is for (individual project, startup, SMB, agency,
                  government/institution, or enterprise), any Figma/spec links, and your target timeline so our engineers
                  can reply with a focused technical plan.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
