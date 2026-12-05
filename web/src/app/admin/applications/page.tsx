import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import {
  APPLICATION_STATUSES,
  STATUS_LABELS,
  filterApplications,
  formatNepalTime,
  type ApplicationFilters,
} from "@/lib/admin/application-status";
import { listAllJobs, listApplications } from "@/lib/admin/data";
import { adminMetadata } from "@/lib/admin/metadata";

export const generateMetadata = () => adminMetadata("Applications");

const one = (v: string | string[] | undefined) => (typeof v === "string" ? v : undefined);

export default async function AdminApplications(props: PageProps<"/admin/applications">) {
  await requireAdmin();
  const sp = await props.searchParams;
  const filters: ApplicationFilters = { job: one(sp.job), status: one(sp.status), from: one(sp.from), to: one(sp.to), q: one(sp.q) };
  const [all, jobs] = await Promise.all([listApplications(), listAllJobs()]);
  const rows = filterApplications(all, filters);
  const filtered = Object.values(filters).some(Boolean);

  return (
    <>
      <p className="mono-label">03 · Hiring</p>
      <h1 className="admin-title">Applications</h1>

      {/* A plain GET form: filters live in the URL, so they can be bookmarked and shared. */}
      <form className="admin-filters" method="get">
        <div className="field">
          <label htmlFor="f-q">Name or email</label>
          <input id="f-q" name="q" type="search" defaultValue={filters.q ?? ""} />
        </div>
        <div className="field">
          <label htmlFor="f-job">Role</label>
          <select id="f-job" name="job" defaultValue={filters.job ?? ""}>
            <option value="">All roles</option>
            <option value="general">General interest</option>
            {jobs.map((j) => (
              <option key={j.slug} value={j.slug}>
                {j.title}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="f-status">Status</label>
          <select id="f-status" name="status" defaultValue={filters.status ?? ""}>
            <option value="">Any status</option>
            {APPLICATION_STATUSES.map((s) => (
              <option key={s} value={s}>
                {STATUS_LABELS[s]}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="f-from">From</label>
          <input id="f-from" name="from" type="date" defaultValue={filters.from ?? ""} />
        </div>
        <div className="field">
          <label htmlFor="f-to">To</label>
          <input id="f-to" name="to" type="date" defaultValue={filters.to ?? ""} />
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <button type="submit" className="btn btn-crimson">
            Filter
          </button>
          {filtered ? (
            <Link href="/admin/applications" style={{ fontSize: 13.5, color: "var(--neutral)" }}>
              Clear
            </Link>
          ) : null}
        </div>
      </form>

      <p className="mono-label" style={{ marginBottom: 10 }}>
        {rows.length} of {all.length} applications
      </p>
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Received</th>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ color: "var(--neutral)" }}>
                  {all.length === 0 ? "No applications yet." : "No applications match these filters."}
                </td>
              </tr>
            ) : (
              rows.map((a) => (
                <tr key={a.id}>
                  <td style={{ whiteSpace: "nowrap" }}>{formatNepalTime(a.createdAt)}</td>
                  <td>
                    <Link href={`/admin/applications/${a.id}`} style={{ fontWeight: 600 }}>
                      {a.name}
                    </Link>
                  </td>
                  <td style={{ overflowWrap: "anywhere" }}>{a.email}</td>
                  <td>{a.jobTitle}</td>
                  <td>
                    <span className={a.status === "new" ? "pill pill-accent" : a.status === "rejected" ? "pill pill-warn" : "pill"}>
                      {STATUS_LABELS[a.status]}
                    </span>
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
