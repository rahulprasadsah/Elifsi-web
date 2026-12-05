import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { siteConfig } from "@/lib/site-config";

// Default share image (Open Graph / Twitter) for pages without their own
// photo: the real logo, the hero headline and the tagline, in the site's
// light style with the crimson accent.

export const alt = `${siteConfig.name}: Engineering software that scales with you.`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  const logo = await readFile(join(process.cwd(), "public/assets/elifsi-logo.png"));
  const logoSrc = `data:image/png;base64,${logo.toString("base64")}`;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", background: "#ffffff", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "72px 80px" }}>
        <img src={logoSrc} width={262} height={60} alt="" />
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 76, fontWeight: 700, letterSpacing: -3, lineHeight: 1.04, color: "#1d1d1f", maxWidth: 940 }}>
            Engineering software that scales with you.
          </div>
          <div style={{ marginTop: 28, fontSize: 30, color: "#6e6e73" }}>Web &amp; mobile apps · AI systems · Automation</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 24, color: "#6e6e73" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ width: 14, height: 14, borderRadius: 7, background: "#f51f3d" }} />
            {siteConfig.tagline}
          </div>
          <div>elifsi.com.np</div>
        </div>
      </div>
    ),
    size,
  );
}
