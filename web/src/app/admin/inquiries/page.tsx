import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { formatNepalTime } from "@/lib/admin/application-status";
import { listInquiries } from "@/lib/admin/data";
import { INQUIRY_STATUSES, INQUIRY_STATUS_LABELS, enquiryTypeLabel, filterInquiries } from "@/lib/admin/inquiry-status";
import { enquiryTypes } from "@/lib/data/contact";
import { adminMetadata } from "@/lib/admin/metadata";

export const generateMetadata = () => adminMetadata("Enquiries");

const one = (v: string | string[] | undefined) => (typeof v === "string" ? v : undefined);

export default async function AdminInquiries(props: PageProps<"/admin/inquiries">) {
  await requireAdmin();
  const sp = await props.searchParams;
  const filters = { type: one(sp.type), status: one(sp.status), q: one(sp.q) };
  const all = await listInquiries();
  const rows = filterInquiries(all, filters);
  const filtered = Object.values(filters).some(Boolean);

  return (
    <>
      <p className="mono-label">04 · Inbox</p>
      <h1 className="admin-title">Enquiries</h1>
      <p style={{ marginTop: 10, color: "var(--neutral)", fontSize: 14 }}>
        Messages from the contact form and the Evrry page. Archived ones are hidden unless you filter for them.
      </p>

      <form className="admin-filters" method="get">
        <div className="field">
          <label htmlFor="f-q">Name, email or company</label>
          <input id="f-q" name="q" type="search" defaultValue={filters.q ?? ""} />
        </div>
        <div className="field">
          <label htmlFor="f-type">Type</label>
          <select id="f-type" name="type" defaultValue={filters.type ?? ""}>
            <option value="">All types</option>
            {enquiryTypes.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="f-status">Status</label>
          <select id="f-status" name="status" defaultValue={filters.status ?? ""}>
            <option value="">New and replied</option>
            {INQUIRY_STATUSES.map((s) => (
              <option key={s} value={s}>
                {INQUIRY_STATUS_LABELS[s]}
              </option>
            ))}
          </select>
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <button type="submit" className="btn btn-crimson">
            Filter
          </button>
          {filtered ? (
            <Link href="/admin/inquiries" style={{ fontSize: 13.5, color: "var(--neutral)" }}>
              Clear
            </Link>
          ) : null}
        </div>
      </form>

      <p className="mono-label" style={{ marginBottom: 10 }}>
        {rows.length} of {all.length} enquiries
      </p>
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Received</th>
              <th>From</th>
              <th>Type</th>
              <th>Message</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ color: "var(--neutral)" }}>
                  {all.length === 0 ? "No enquiries yet. They arrive once the contact form is connected (Phase 5)." : "No enquiries match these filters."}
                </td>
              </tr>
            ) : (
              rows.map((r) => (
                <tr key={r.id}>
                  <td style={{ whiteSpace: "nowrap" }}>{formatNepalTime(r.createdAt)}</td>
                  <td>
                    <Link href={`/admin/inquiries/${r.id}`} style={{ fontWeight: 600 }}>
                      {r.name}
                    </Link>
                    {r.company ? <div style={{ fontSize: 13, color: "var(--neutral)" }}>{r.company}</div> : null}
                  </td>
                  <td>{enquiryTypeLabel(r.type)}</td>
                  <td style={{ color: "var(--neutral)", minWidth: 200 }}>{r.preview}</td>
                  <td>
                    <span className={r.status === "new" ? "pill pill-accent" : "pill"}>{INQUIRY_STATUS_LABELS[r.status]}</span>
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
