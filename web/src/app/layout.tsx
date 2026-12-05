import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import { fontVariables } from "./fonts";
import { siteConfig } from "@/lib/site-config";
import "@/styles/globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: { default: siteConfig.title, template: `%s — ${siteConfig.name}` },
  description: siteConfig.description,
};

// Motion contract (see AGENTS.md §5): add html.motion before first paint unless the
// visitor prefers reduced motion; drop it after 3 s if the motion code never starts.
const MOTION_FLAG = `if(!matchMedia("(prefers-reduced-motion: reduce)").matches){document.documentElement.classList.add("motion");setTimeout(function(){if(!window.__elifsiMotion)document.documentElement.classList.remove("motion")},3000)}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // The motion script changes <html>'s class before React hydrates.
    <html lang="en" className={fontVariables} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: MOTION_FLAG }} />
        <link rel="preconnect" href="https://images.unsplash.com" />
      </head>
      <body>
        {children}
        {/* Cookie-free page-view counts (docs/PRD.md §5.6). Only on Vercel, where its script exists. */}
        {process.env.VERCEL ? <Analytics /> : null}
      </body>
    </html>
  );
}
