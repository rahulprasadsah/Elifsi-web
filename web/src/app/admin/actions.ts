"use server";

import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { isApplicationStatus, retainUntilFor, STATUS_LABELS } from "@/lib/admin/application-status";
import { closingDateToDate, jobSchema } from "@/lib/admin/job-schema";
import { fieldErrors } from "@/lib/careers/application";
import { JOBS_TAG } from "@/lib/cms/jobs";
import { adminDb } from "@/lib/firebase/admin";

// Admin mutations (docs/TECHNICAL-DESIGN.md §5.4). Every action checks
// requireAdmin() itself: rendering a form only for admins is not a security
// boundary. Next.js also rejects cross-origin action calls.

export type FormState = { ok?: boolean; message?: string; fields?: Record<string, string> } | null;

function refreshPublicJobs(...slugs: string[]) {
  updateTag(JOBS_TAG);
  revalidatePath("/careers");
  for (const s of slugs) revalidatePath(`/careers/${s}`);
}

/** Create (originalSlug empty) or update a job. */
export async function saveJob(_prev: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const originalSlug = String(form.get("originalSlug") ?? "");
  const parsed = jobSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { message: "Please fix the fields marked below.", fields: fieldErrors(parsed.error) };
  const job = parsed.data;
  // The slug is the document ID and applications refer to it, so it's fixed after creation.
  if (originalSlug && job.slug !== originalSlug) return { message: "The slug can't change after a job is created." };

  const db = adminDb();
  const ref = db.collection("jobs").doc(job.slug);
  const fields = {
    title: job.title,
    code: job.code,
    department: job.department,
    location: job.location,
    employmentType: job.employmentType,
    summary: job.summary,
    descriptionMd: job.descriptionMd,
    status: job.status,
    closesAt: job.closesAt ? Timestamp.fromDate(closingDateToDate(job.closesAt)) : null,
    updatedAt: FieldValue.serverTimestamp(),
    updatedBy: admin.uid,
  };

  try {
    await db.runTransaction(async (tx) => {
      const snap = await tx.get(ref);
      if (!originalSlug && snap.exists) throw new Error("slug-taken");
      if (originalSlug && !snap.exists) throw new Error("missing");
      // openedAt marks when a role first went public (JobPosting datePosted).
      const openedAt = snap.get("openedAt") ?? null;
      const opened = job.status === "open" && !openedAt ? { openedAt: FieldValue.serverTimestamp() } : {};
      if (snap.exists) tx.update(ref, { ...fields, ...opened });
      else tx.create(ref, { ...fields, openedAt: null, ...opened, createdAt: FieldValue.serverTimestamp() });
    });
  } catch (err) {
    const code = err instanceof Error ? err.message : "";
    if (code === "slug-taken") return { message: "A job with this slug already exists.", fields: { slug: "Already used." } };
    if (code === "missing") return { message: "This job was deleted in the meantime." };
    console.error("[admin] saveJob failed: %s", code);
    return { message: "Couldn't save. Please try again." };
  }

  refreshPublicJobs(job.slug);
  if (!originalSlug) redirect(`/admin/jobs/${job.slug}?saved=1`);
  return { ok: true, message: job.status === "open" ? "Saved. The role is live on Careers." : "Saved." };
}

export async function deleteJob(form: FormData): Promise<void> {
  await requireAdmin();
  const slug = String(form.get("slug") ?? "");
  if (!/^[a-z0-9-]{1,80}$/.test(slug)) return;
  await adminDb().collection("jobs").doc(slug).delete();
  refreshPublicJobs(slug);
  redirect("/admin/jobs?deleted=1");
}

export async function setApplicationStatus(_prev: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const id = String(form.get("id") ?? "");
  const status = form.get("status");
  if (!/^[A-Za-z0-9]{1,64}$/.test(id) || !isApplicationStatus(status)) return { message: "Invalid request." };
  const ref = adminDb().collection("applications").doc(id);
  try {
    await adminDb().runTransaction(async (tx) => {
      const snap = await tx.get(ref);
      if (!snap.exists) throw new Error("missing");
      if (snap.get("status") === status) return;
      const retain = retainUntilFor(status);
      tx.update(ref, {
        status,
        statusHistory: FieldValue.arrayUnion({ status, at: Timestamp.now(), by: admin.email }),
        updatedAt: FieldValue.serverTimestamp(),
        retainUntil: retain ? Timestamp.fromDate(retain) : null,
      });
    });
  } catch (err) {
    console.error("[admin] setApplicationStatus failed: %s", err instanceof Error ? err.message : err);
    return { message: "Couldn't update the status. Please try again." };
  }
  revalidatePath(`/admin/applications/${id}`);
  revalidatePath("/admin/applications");
  revalidatePath("/admin");
  return { ok: true, message: `Status: ${STATUS_LABELS[status]}.` };
}

export async function saveApplicationNotes(_prev: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const id = String(form.get("id") ?? "");
  const notes = String(form.get("adminNotes") ?? "");
  if (!/^[A-Za-z0-9]{1,64}$/.test(id)) return { message: "Invalid request." };
  if (notes.length > 10000) return { message: "Notes: keep them under 10,000 characters." };
  try {
    await adminDb().collection("applications").doc(id).update({ adminNotes: notes, updatedAt: FieldValue.serverTimestamp() });
  } catch {
    return { message: "Couldn't save the notes. Please try again." };
  }
  revalidatePath(`/admin/applications/${id}`);
  return { ok: true, message: "Notes saved." };
}
