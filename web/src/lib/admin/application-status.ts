// The hiring pipeline (docs/PRD.md §5.5). Pure, unit-tested.

export const APPLICATION_STATUSES = ["new", "reviewing", "interview", "offer", "hired", "rejected"] as const;
export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

export const STATUS_LABELS: Record<ApplicationStatus, string> = {
  new: "New",
  reviewing: "Reviewing",
  interview: "Interview",
  offer: "Offer",
  hired: "Hired",
  rejected: "Rejected",
};

export function isApplicationStatus(v: unknown): v is ApplicationStatus {
  return typeof v === "string" && (APPLICATION_STATUSES as readonly string[]).includes(v);
}

const RETAIN_MS = 365 * 24 * 60 * 60 * 1000;

/** retainUntil after a change: 12 months from now, or never (null) once hired (DATA-MODEL). */
export function retainUntilFor(status: ApplicationStatus, now = Date.now()): Date | null {
  return status === "hired" ? null : new Date(now + RETAIN_MS);
}

export type ApplicationRow = {
  id: string;
  name: string;
  email: string;
  jobSlug: string | null;
  jobTitle: string;
  status: ApplicationStatus;
  createdAt: string | null;
};

export type ApplicationFilters = { job?: string; status?: string; from?: string; to?: string; q?: string };

/** Filter the admin table in memory (the list is small; Firestore has no text search). */
export function filterApplications(rows: ApplicationRow[], f: ApplicationFilters): ApplicationRow[] {
  const q = f.q?.trim().toLowerCase();
  const from = f.from ? Date.parse(`${f.from}T00:00:00+05:45`) : null;
  const to = f.to ? Date.parse(`${f.to}T23:59:59+05:45`) : null;
  return rows.filter((r) => {
    if (f.job === "general" ? r.jobSlug !== null : f.job && r.jobSlug !== f.job) return false;
    if (f.status && r.status !== f.status) return false;
    const t = r.createdAt ? Date.parse(r.createdAt) : null;
    if (from !== null && (t === null || t < from)) return false;
    if (to !== null && (t === null || t > to)) return false;
    if (q && !r.name.toLowerCase().includes(q) && !r.email.toLowerCase().includes(q)) return false;
    return true;
  });
}

/** Dates as people in Nepal read them, e.g. "5 Dec 2026, 10:45". */
export function formatNepalTime(iso: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("en-GB", {
    timeZone: "Asia/Kathmandu",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
