import "server-only";

import { unstable_cache } from "next/cache";
import type { DocumentSnapshot, Timestamp } from "firebase-admin/firestore";
import { adminDb, isAdminConfigured } from "@/lib/firebase/admin";
import type { Job } from "@/lib/data/jobs-seed";

// Jobs from Firestore `jobs/{slug}` (docs/DATA-MODEL.md). Only `open` jobs are
// public. Reads are cached under the "jobs" tag and refreshed every 5 minutes;
// the admin panel (Phase 4) calls revalidateTag("jobs") after each save.

export const JOBS_TAG = "jobs";
const REVALIDATE_SECONDS = 300;

const DEPARTMENTS = ["Engineering", "AI Systems", "Design", "Operations", "Other"] as const;
const TYPES = ["Full-time", "Part-time", "Contract", "Internship"] as const;

function iso(value: unknown): string | null {
  return value && typeof (value as Timestamp).toDate === "function" ? (value as Timestamp).toDate().toISOString() : null;
}

/** Firestore document → Job, with safe defaults for missing or odd fields. */
export function toJob(snap: Pick<DocumentSnapshot, "id" | "data">): Job | null {
  const d = snap.data();
  if (!d || typeof d.title !== "string") return null;
  return {
    slug: snap.id,
    title: d.title,
    code: typeof d.code === "string" ? d.code : "",
    department: DEPARTMENTS.includes(d.department) ? d.department : "Other",
    location: typeof d.location === "string" ? d.location : "",
    employmentType: TYPES.includes(d.employmentType) ? d.employmentType : "Full-time",
    summary: typeof d.summary === "string" ? d.summary : "",
    descriptionMd: typeof d.descriptionMd === "string" ? d.descriptionMd : "",
    status: d.status === "open" || d.status === "closed" ? d.status : "draft",
    openedAt: iso(d.openedAt),
    closesAt: iso(d.closesAt),
  };
}

const codeNumber = (code: string) => Number(/(\d+)\s*$/.exec(code)?.[1] ?? Number.MAX_SAFE_INTEGER);

/** Open jobs whose closing date (if any) hasn't passed: oldest first, then by the number in the code (ENG-01, AI-02…). */
export function visibleJobs(jobs: (Job | null)[], now = Date.now()): Job[] {
  return jobs
    .filter((j): j is Job => j !== null && j.status === "open")
    .filter((j) => !j.closesAt || Date.parse(j.closesAt) > now)
    .sort(
      (a, b) =>
        (a.openedAt ?? "").localeCompare(b.openedAt ?? "") ||
        codeNumber(a.code) - codeNumber(b.code) ||
        a.title.localeCompare(b.title),
    );
}

const loadOpenJobs = unstable_cache(
  async (): Promise<Job[]> => {
    const snap = await adminDb().collection("jobs").where("status", "==", "open").get();
    return snap.docs.map(toJob).filter((j): j is Job => j !== null);
  },
  ["open-jobs"],
  { tags: [JOBS_TAG], revalidate: REVALIDATE_SECONDS },
);

/** Open roles for /careers and job pages. Empty (not an error) if Firebase isn't configured. */
export async function getOpenJobs(): Promise<Job[]> {
  if (!isAdminConfigured()) return [];
  try {
    return visibleJobs(await loadOpenJobs());
  } catch (err) {
    console.error("[cms/jobs] could not load jobs: %s", err instanceof Error ? err.message : err);
    return [];
  }
}

export async function getJobBySlug(slug: string): Promise<Job | undefined> {
  return (await getOpenJobs()).find((j) => j.slug === slug);
}
