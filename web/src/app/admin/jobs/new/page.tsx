import Link from "next/link";
import { JobEditor } from "@/components/admin/JobEditor";
import { requireAdmin } from "@/lib/auth";

export const metadata = { title: "New job" };

export default async function NewJob() {
  await requireAdmin();
  return (
    <>
      <Link href="/admin/jobs" style={{ fontSize: 13.5, color: "var(--neutral)" }}>
        ← Job openings
      </Link>
      <h1 className="admin-title">New job</h1>
      <JobEditor job={null} />
    </>
  );
}
