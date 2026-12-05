import Link from "next/link";
import { notFound } from "next/navigation";
import { InquiryStatusForm, NotesForm } from "@/components/admin/StatusForms";
import { requireAdmin } from "@/lib/auth";
import { formatNepalTime } from "@/lib/admin/application-status";
import { getInquiry } from "@/lib/admin/data";
import { INQUIRY_STATUS_LABELS, enquiryTypeLabel, replyMailto } from "@/lib/admin/inquiry-status";
import { adminMetadata } from "@/lib/admin/metadata";

export const generateMetadata = () => adminMetadata("Enquiry");

export default async function AdminInquiry(props: PageProps<"/admin/inquiries/[id]">) {
  await requireAdmin();
  const inq = await getInquiry((await props.params).id);
  if (!inq) notFound();

  return (
    <>
      <Link href="/admin/inquiries" style={{ fontSize: 13.5, color: "var(--neutral)" }}>
        ← Enquiries
      </Link>
      <h1 className="admin-title">{inq.name}</h1>
      <p style={{ marginTop: 6, color: "var(--neutral)" }}>
        {enquiryTypeLabel(inq.type)} · received {formatNepalTime(inq.createdAt)} ·{" "}
        <span className={inq.status === "new" ? "pill pill-accent" : "pill"}>{INQUIRY_STATUS_LABELS[inq.status]}</span>
      </p>

      <div className="admin-panel" style={{ marginTop: 20 }}>
        <dl className="admin-dl">
          <dt>Email</dt>
          <dd>{inq.email}</dd>
          <dt>Company</dt>
          <dd>{inq.company ?? "—"}</dd>
          <dt>Sent from</dt>
          <dd>{inq.sourcePage || "—"}</dd>
          <dt>Message</dt>
          <dd style={{ whiteSpace: "pre-wrap" }}>{inq.message}</dd>
        </dl>
        <div style={{ marginTop: 18, display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
          <a className="btn btn-crimson" href={replyMailto(inq.email, inq.type)}>
            Reply by email
          </a>
          <span style={{ fontSize: 13, color: "var(--neutral)" }}>Opens your mail app. Mark it Replied below once sent.</span>
        </div>
      </div>

      <div className="admin-panel">
        <InquiryStatusForm id={inq.id} status={inq.status} />
      </div>
      <div className="admin-panel">
        <NotesForm id={inq.id} notes={inq.adminNotes} kind="inquiry" />
      </div>
    </>
  );
}
