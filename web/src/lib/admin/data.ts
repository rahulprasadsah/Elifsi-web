import "server-only";

import type { Timestamp } from "firebase-admin/firestore";
import { toJob } from "@/lib/cms/jobs";
import type { Job } from "@/lib/data/jobs-seed";
import { adminDb } from "@/lib/firebase/admin";
import { isApplicationStatus, type ApplicationRow, type ApplicationStatus } from "./application-status";

// Admin reads through the Admin SDK. Callers must have run requireAdmin().

const iso = (v: unknown): string | null =>
  v && typeof (v as Timestamp).toDate === "function" ? (v as Timestamp).toDate().toISOString() : null;

export type AdminJob = Job & { updatedAt: string | null; applicationCount?: number };

export async function listAllJobs(): Promise<AdminJob[]> {
  const snap = await adminDb().collection("jobs").get();
  const order = { open: 0, draft: 1, closed: 2 } as const;
  return snap.docs
    .map((d) => {
      const job = toJob(d);
      return job ? { ...job, updatedAt: iso(d.get("updatedAt")) } : null;
    })
    .filter((j): j is AdminJob => j !== null)
    .sort((a, b) => order[a.status] - order[b.status] || a.code.localeCompare(b.code) || a.title.localeCompare(b.title));
}

export async function getJobForEdit(slug: string): Promise<AdminJob | null> {
  const d = await adminDb().collection("jobs").doc(slug).get();
  const job = d.exists ? toJob(d) : null;
  return job ? { ...job, updatedAt: iso(d.get("updatedAt")) } : null;
}

/** Newest first. Capped; filtering happens in memory (filterApplications). */
export async function listApplications(limit = 500): Promise<ApplicationRow[]> {
  const snap = await adminDb().collection("applications").orderBy("createdAt", "desc").limit(limit).get();
  return snap.docs.map((d) => ({
    id: d.id,
    name: String(d.get("name") ?? ""),
    email: String(d.get("email") ?? ""),
    jobSlug: (d.get("jobSlug") as string | null) ?? null,
    jobTitle: String(d.get("jobTitle") ?? ""),
    status: isApplicationStatus(d.get("status")) ? d.get("status") : "new",
    createdAt: iso(d.get("createdAt")),
  }));
}

export type ApplicationDetail = ApplicationRow & {
  uid: string;
  phone: string | null;
  department: string;
  portfolioUrl: string | null;
  message: string;
  cv: { path: string; fileName: string; contentType: string; size: number } | null;
  adminNotes: string;
  statusHistory: { status: ApplicationStatus; at: string | null; by: string }[];
  updatedAt: string | null;
  retainUntil: string | null;
};

export async function getApplication(id: string): Promise<ApplicationDetail | null> {
  if (!/^[A-Za-z0-9]{1,64}$/.test(id)) return null;
  const d = await adminDb().collection("applications").doc(id).get();
  if (!d.exists) return null;
  const x = d.data()!;
  return {
    id: d.id,
    uid: String(x.uid ?? ""),
    name: String(x.name ?? ""),
    email: String(x.email ?? ""),
    jobSlug: x.jobSlug ?? null,
    jobTitle: String(x.jobTitle ?? ""),
    status: isApplicationStatus(x.status) ? x.status : "new",
    createdAt: iso(x.createdAt),
    phone: x.phone ?? null,
    department: String(x.department ?? ""),
    portfolioUrl: x.portfolioUrl ?? null,
    message: String(x.message ?? ""),
    cv: x.cv?.path ? x.cv : null,
    adminNotes: String(x.adminNotes ?? ""),
    statusHistory: Array.isArray(x.statusHistory)
      ? x.statusHistory.map((h: { status: unknown; at: unknown; by: unknown }) => ({
          status: isApplicationStatus(h.status) ? h.status : "new",
          at: iso(h.at),
          by: String(h.by ?? ""),
        }))
      : [],
    updatedAt: iso(x.updatedAt),
    retainUntil: iso(x.retainUntil),
  };
}

/** Dashboard numbers (count() queries: no documents are downloaded). */
export async function dashboardCounts() {
  const db = adminDb();
  const count = async (q: FirebaseFirestore.Query) => (await q.count().get()).data().count;
  const [newApplications, totalApplications, openJobs, totalJobs, newInquiries] = await Promise.all([
    count(db.collection("applications").where("status", "==", "new")),
    count(db.collection("applications")),
    count(db.collection("jobs").where("status", "==", "open")),
    count(db.collection("jobs")),
    count(db.collection("inquiries").where("status", "==", "new")),
  ]);
  return { newApplications, totalApplications, openJobs, totalJobs, newInquiries };
}
