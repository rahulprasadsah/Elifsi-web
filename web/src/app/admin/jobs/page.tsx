import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { formatNepalTime } from "@/lib/admin/application-status";
import { listAllJobs } from "@/lib/admin/data";
import { adminMetadata } from "@/lib/admin/metadata";

export const generateMetadata = () => adminMetadata("Job openings");

const STATUS_PILL = { open: "pill pill-accent", draft: "pill", closed: "pill pill-warn" } as const;

export default async function AdminJobs(props: PageProps<"/admin/jobs">) {
  await requireAdmin();
  const { deleted } = await props.searchParams;
  const jobs = await listAllJobs();

  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 12, flexWrap: "wrap" }}>
        <div>
          <p className="mono-label">02 · Careers</p>
          <h1 className="admin-title">Job openings</h1>
        </div>
        <Link className="btn btn-crimson" href="/admin/jobs/new">
          New job
        </Link>
      </div>
      <p style={{ marginTop: 10, color: "var(--neutral)", fontSize: 14 }}>
        Only <strong>Open</strong> roles appear on Careers. Draft roles are hidden; Closed roles are hidden and stop
        taking applications.
      </p>
      {deleted ? <p className="admin-flash ok" style={{ marginTop: 16 }}>Job deleted.</p> : null}

      <div className="admin-table-wrap" style={{ marginTop: 20 }}>
        <table className="admin-table">
          <thead>
            <tr>
              <th>Code</th>
              <th>Title</th>
              <th>Status</th>
              <th>Area</th>
              <th>Updated</th>
              <th aria-label="Actions" />
            </tr>
          </thead>
          <tbody>
            {jobs.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ color: "var(--neutral)" }}>
                  No jobs yet. Create one with “New job”.
                </td>
              </tr>
            ) : (
              jobs.map((j) => (
                <tr key={j.slug}>
                  <td className="mono-label" style={{ whiteSpace: "nowrap" }}>{j.code || "—"}</td>
                  <td>
                    <Link href={`/admin/jobs/${j.slug}`} style={{ fontWeight: 600 }}>
                      {j.title}
                    </Link>
                  </td>
                  <td>
                    <span className={STATUS_PILL[j.status]}>{j.status}</span>
                  </td>
                  <td>{j.department}</td>
                  <td style={{ whiteSpace: "nowrap" }}>{formatNepalTime(j.updatedAt)}</td>
                  <td style={{ whiteSpace: "nowrap", textAlign: "right" }}>
                    {j.status === "open" ? (
                      <Link href={`/careers/${j.slug}`} target="_blank" style={{ fontSize: 13, color: "var(--neutral)" }}>
                        View ↗
                      </Link>
                    ) : null}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
