import Link from "next/link";
import { notFound } from "next/navigation";
import { ApplicationStatusForm, NotesForm } from "@/components/admin/StatusForms";
import { requireAdmin } from "@/lib/auth";
import { STATUS_LABELS, formatNepalTime } from "@/lib/admin/application-status";
import { getApplication } from "@/lib/admin/data";
import { adminMetadata } from "@/lib/admin/metadata";

export const generateMetadata = () => adminMetadata("Application");

function fileSize(bytes: number) {
  return bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export default async function AdminApplication(props: PageProps<"/admin/applications/[id]">) {
  await requireAdmin();
  const app = await getApplication((await props.params).id);
  if (!app) notFound();

  return (
    <>
      <Link href="/admin/applications" style={{ fontSize: 13.5, color: "var(--neutral)" }}>
        ← Applications
      </Link>
      <h1 className="admin-title">{app.name}</h1>
      <p style={{ marginTop: 6, color: "var(--neutral)" }}>
        {app.jobTitle} · received {formatNepalTime(app.createdAt)} ·{" "}
        <span className={app.status === "new" ? "pill pill-accent" : "pill"}>{STATUS_LABELS[app.status]}</span>
      </p>

      <div className="admin-panel" style={{ marginTop: 20 }}>
        <dl className="admin-dl">
          <dt>Email</dt>
          <dd>
            <a href={`mailto:${app.email}`} style={{ color: "var(--accent)" }}>
              {app.email}
            </a>
          </dd>
          <dt>Phone</dt>
          <dd>{app.phone ?? "—"}</dd>
          <dt>Role</dt>
          <dd>
            {app.jobTitle}
            {app.jobSlug ? (
              <span className="mono-label" style={{ marginLeft: 8 }}>
                /careers/{app.jobSlug}
              </span>
            ) : null}
          </dd>
          <dt>Area</dt>
          <dd>{app.department}</dd>
          <dt>Portfolio</dt>
          <dd>
            {app.portfolioUrl ? (
              <a href={app.portfolioUrl} target="_blank" rel="noopener noreferrer nofollow" style={{ color: "var(--accent)" }}>
                {app.portfolioUrl}
              </a>
            ) : (
              "—"
            )}
          </dd>
          <dt>CV</dt>
          <dd>
            {app.cv ? (
              <>
                <a className="btn-outline" href={`/api/admin/applications/${app.id}/cv`} target="_blank" rel="noopener">
                  Download {app.cv.fileName}
                </a>
                <span className="mono-label" style={{ marginLeft: 10 }}>
                  {fileSize(app.cv.size)} · link valid 10 min
                </span>
              </>
            ) : (
              "—"
            )}
          </dd>
          <dt>Message</dt>
          <dd style={{ whiteSpace: "pre-wrap" }}>{app.message}</dd>
          <dt>Reference</dt>
          <dd style={{ fontFamily: "var(--font-mono)", fontSize: 13 }}>{app.id}</dd>
          <dt>Kept until</dt>
          <dd>{app.retainUntil ? formatNepalTime(app.retainUntil) : "Kept (hired)"}</dd>
        </dl>
      </div>

      <div className="admin-panel">
        <ApplicationStatusForm id={app.id} status={app.status} />
        {app.statusHistory.length ? (
          <ol style={{ margin: "16px 0 0", paddingLeft: 18, fontSize: 13.5, color: "var(--neutral)" }}>
            {[...app.statusHistory].reverse().map((h, i) => (
              <li key={i}>
                <strong style={{ color: "var(--contrast)" }}>{STATUS_LABELS[h.status]}</strong> · {formatNepalTime(h.at)} · {h.by}
              </li>
            ))}
          </ol>
        ) : (
          <p style={{ margin: "12px 0 0", fontSize: 13.5, color: "var(--neutral)" }}>No status changes yet.</p>
        )}
      </div>

      <div className="admin-panel">
        <NotesForm id={app.id} notes={app.adminNotes} kind="application" />
      </div>
    </>
  );
}
