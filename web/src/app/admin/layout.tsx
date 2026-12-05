import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { AdminNav } from "@/components/admin/AdminNav";
import { AdminSignOut } from "@/components/admin/AdminSignOut";
import { requireAdmin } from "@/lib/auth";

// The admin panel (docs/PRD.md §5.5), styled with the admin classes already in
// globals.css (prototype: adminelifsi.html). Admins only: everyone else gets a
// 404. Layouts don't re-run on every navigation, so each page and action also
// calls requireAdmin() itself.

// Titles come from each page's adminMetadata(), which shows a plain 404 title
// to non-admins; no title template here, since it would leak "Elifsi Admin".
export const metadata: Metadata = { robots: { index: false, follow: false } };

// The site's motion system isn't running here; drop html.motion before paint
// so nothing stays pre-hidden.
const NO_MOTION = `document.documentElement.classList.remove("motion");window.__elifsiMotion=true;`;

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const admin = await requireAdmin();
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: NO_MOTION }} />
      <header style={{ background: "#fff", borderBottom: "1px solid var(--border)" }}>
        <div className="container" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, minHeight: 64, flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <Link href="/admin" aria-label="Elifsi Admin home" style={{ display: "inline-flex" }}>
              <Image src="/assets/elifsi-logo.png" alt="Elifsi Technologies" width={1048} height={239} sizes="110px" style={{ width: 110, height: "auto" }} />
            </Link>
            <span className="pill pill-accent">Admin</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
            <span className="mono-label" style={{ maxWidth: 220, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {admin.email}
            </span>
            <Link href="/" style={{ fontSize: 13.5, fontWeight: 500 }}>
              ← Public site
            </Link>
            <AdminSignOut />
          </div>
        </div>
      </header>
      <main id="main-content" style={{ background: "var(--soft)", minHeight: "calc(100vh - 65px)", padding: "32px 0 80px" }}>
        <div className="container admin-layout">
          <aside>
            <AdminNav />
          </aside>
          <div style={{ minWidth: 0 }}>{children}</div>
        </div>
      </main>
    </>
  );
}
