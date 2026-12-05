import Link from "next/link";
import { JobEditor } from "@/components/admin/JobEditor";
import { requireAdmin } from "@/lib/auth";
import { adminMetadata } from "@/lib/admin/metadata";

export const generateMetadata = () => adminMetadata("New job");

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
