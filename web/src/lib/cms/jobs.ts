import { seedJobs, type Job } from "@/lib/data/jobs-seed";

/**
 * Open roles for /careers.
 *
 * PHASE 1 PLACEHOLDER: until Firestore is connected (Phase 3), this returns the
 * prototype's three seed roles as if they were open, so the page can be built
 * and compared with the prototype. Phase 3 replaces the body with a Firestore
 * query for `status == "open"`; the seeds are imported there as drafts.
 */
export async function getOpenJobs(): Promise<Job[]> {
  return seedJobs.map((job) => ({ ...job, status: "open" as const }));
}

export async function getJobBySlug(slug: string): Promise<Job | undefined> {
  return (await getOpenJobs()).find((j) => j.slug === slug);
}
