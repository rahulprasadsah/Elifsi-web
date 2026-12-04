import Image from "next/image";
import { siteConfig } from "@/lib/site-config";

// Phase 0 placeholder: proves the design system and fonts are wired up.
// Replaced by the real homepage in Phase 1.
export default function HomePage() {
  return (
    <section className="hero-stage">
      <div className="container">
        <div className="hero-meta-bar">
          <span>{siteConfig.legalName}</span>
          <span>Building Software · Creating Possibilities</span>
          <span>Janakpur, Nepal · Worldwide</span>
        </div>
        <div className="hero-center">
          <Image src="/assets/elifsi-logo.png" alt={siteConfig.name} width={1048} height={239} priority style={{ height: 40, width: "auto" }} />
          <h1>Engineering software that scales with you.</h1>
          <p className="lead">{siteConfig.description}</p>
          <p className="mono-kicker">Next.js app · Phase 0 setup</p>
        </div>
      </div>
    </section>
  );
}
