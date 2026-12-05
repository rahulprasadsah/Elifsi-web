import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { formatNepalTime, STATUS_LABELS } from "@/lib/admin/application-status";
import { dashboardCounts, listApplications } from "@/lib/admin/data";

// Absolute: the layout's title template only reaches child pages, not this one.
export const metadata = { title: { absolute: "Dashboard — Elifsi Admin" } };

export default async function AdminDashboard() {
  await requireAdmin();
  const [counts, recent] = await Promise.all([dashboardCounts(), listApplications(5)]);

  const cards = [
    { href: "/admin/applications?status=new", label: "New applications", value: counts.newApplications, note: `${counts.totalApplications} in total` },
    { href: "/admin/jobs", label: "Open jobs", value: counts.openJobs, note: `${counts.totalJobs} roles, incl. drafts and closed` },
    { href: "/admin/inquiries?status=new", label: "New enquiries", value: counts.newInquiries, note: "From the contact and Evrry forms" },
  ];

  return (
    <>
      <p className="mono-label">01 · Overview</p>
      <h1 className="admin-title">Dashboard</h1>
      <div className="admin-kpi-grid" style={{ marginTop: 24 }}>
        {cards.map((c) => {
          const inner = (
            <>
              <span className="mono-label">{c.label}</span>
              <p className="admin-kpi-val">{c.value}</p>
              <p style={{ margin: 0, fontSize: 13, color: "var(--neutral)" }}>{c.note}</p>
            </>
          );
          return c.href ? (
            <Link key={c.label} href={c.href} className="admin-kpi-card">
              {inner}
            </Link>
          ) : (
            <div key={c.label} className="admin-kpi-card" style={{ cursor: "default" }}>
              {inner}
            </div>
          );
        })}
      </div>

      <h2 className="admin-subtitle">Latest applications</h2>
      {recent.length === 0 ? (
        <p style={{ color: "var(--neutral)" }}>No applications yet.</p>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Received</th>
                <th>Name</th>
                <th>Role</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {recent.map((a) => (
                <tr key={a.id}>
                  <td style={{ whiteSpace: "nowrap" }}>{formatNepalTime(a.createdAt)}</td>
                  <td>
                    <Link href={`/admin/applications/${a.id}`} style={{ fontWeight: 600 }}>
                      {a.name}
                    </Link>
                  </td>
                  <td>{a.jobTitle}</td>
                  <td>
                    <span className={a.status === "new" ? "pill pill-accent" : "pill"}>{STATUS_LABELS[a.status]}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
