import Link from "next/link";
import { notFound } from "next/navigation";
import { JobEditor } from "@/components/admin/JobEditor";
import { requireAdmin } from "@/lib/auth";
import { getJobForEdit } from "@/lib/admin/data";
import { deleteJob } from "@/app/admin/actions";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { adminMetadata } from "@/lib/admin/metadata";

export const generateMetadata = () => adminMetadata("Edit job");

export default async function EditJob(props: PageProps<"/admin/jobs/[slug]">) {
  await requireAdmin();
  const { slug } = await props.params;
  const { saved } = await props.searchParams;
  const job = /^[a-z0-9-]{1,80}$/.test(slug) ? await getJobForEdit(slug) : null;
  if (!job) notFound();

  return (
    <>
      <Link href="/admin/jobs" style={{ fontSize: 13.5, color: "var(--neutral)" }}>
        ← Job openings
      </Link>
      <h1 className="admin-title">{job.title}</h1>
      {saved ? <p className="admin-flash ok" style={{ marginTop: 16 }}>Job created.</p> : null}
      <JobEditor job={job} />
      <form action={deleteJob} className="admin-panel" style={{ marginTop: 18 }}>
        <input type="hidden" name="slug" value={job.slug} />
        <p className="mono-label">Danger zone</p>
        <p style={{ margin: "8px 0 14px", fontSize: 14, color: "var(--neutral)" }}>
          Deleting removes the role from the site for good. Applications already received keep the role title. To stop
          new applications but keep the role, set its status to Closed instead.
        </p>
        <ConfirmButton message={`Delete “${job.title}”? This can't be undone.`}>Delete job</ConfirmButton>
      </form>
    </>
  );
}
