import { z } from "zod";

// The careers application: one schema for the form (browser) and
// /api/careers/apply (server). docs/PRD.md §5.3, docs/DATA-MODEL.md `applications`.

export const AREAS = ["Engineering", "AI Systems", "Design", "Operations", "Other"] as const;

export const CV_MAX_BYTES = 5 * 1024 * 1024;
export const CV_TYPES: Record<string, string> = {
  "application/pdf": "pdf",
  "application/msword": "doc",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
};
export const CV_ACCEPT = ".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document";

/** Max 3 applications per account per 24 h, and one per job (PRD §5.3). */
export const LIMITS = { perDay: 3, windowMs: 24 * 60 * 60 * 1000 } as const;

const oneLine = (max: number) =>
  z
    .string()
    .transform((s) => s.replace(/\s+/g, " ").trim())
    .pipe(z.string().max(max, `Keep this under ${max} characters.`));

const optional = (schema: z.ZodType<string, string>) =>
  z
    .string()
    .optional()
    .transform((s) => (s ?? "").trim())
    .pipe(z.union([z.literal(""), schema]))
    .transform((s) => s || null);

export const applicationSchema = z.object({
  fullName: oneLine(100).pipe(z.string().min(2, "Enter your full name.")),
  phone: optional(
    z
      .string()
      .max(30, "Enter a shorter phone number.")
      .regex(/^\+?[0-9 ()-]{6,}$/, "Enter a phone number using digits, spaces, + or -."),
  ),
  jobSlug: optional(z.string().max(100).regex(/^[a-z0-9-]+$/)),
  roleOfInterest: oneLine(150),
  department: z.enum(AREAS, { error: "Choose an area." }),
  portfolioUrl: optional(
    z
      .string()
      .max(500, "Keep the link under 500 characters.")
      .refine((v) => {
        try {
          const u = new URL(v);
          return u.protocol === "https:" && u.hostname.includes(".");
        } catch {
          return false;
        }
      }, "Enter a full link starting with https://"),
  ),
  message: z
    .string()
    .transform((s) => s.trim())
    .pipe(
      z
        .string()
        .min(20, "Tell us a little more (at least 20 characters).")
        .max(3000, "Keep this under 3,000 characters."),
    ),
  cvPath: z.string().min(1, "Attach your CV.").max(400),
  cvFileName: z.string().min(1).max(200),
  turnstileToken: z.string().max(4096).optional().default(""),
});

export type ApplicationInput = z.input<typeof applicationSchema>;
export type Application = z.output<typeof applicationSchema>;

/** First error per field, for showing next to the inputs. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    out[key] ??= issue.message;
  }
  return out;
}

/** Problems with a chosen CV file before uploading, or null if it's fine. */
export function cvFileProblem(file: { name: string; size: number; type: string }): string | null {
  const ext = file.name.toLowerCase().split(".").pop() ?? "";
  const typeOk = file.type in CV_TYPES || (file.type === "" && ["pdf", "doc", "docx"].includes(ext));
  if (!typeOk || !["pdf", "doc", "docx"].includes(ext)) return "Upload a PDF, DOC or DOCX file.";
  if (file.size > CV_MAX_BYTES) return "Your CV must be 5 MB or smaller.";
  if (file.size === 0) return "That file is empty.";
  return null;
}

/** The Storage content type for a CV, from its type or (if the browser gave none) its extension. */
export function cvContentType(file: { name: string; type: string }): string {
  if (file.type in CV_TYPES) return file.type;
  const ext = file.name.toLowerCase().split(".").pop();
  return Object.keys(CV_TYPES).find((t) => CV_TYPES[t] === ext) ?? "application/octet-stream";
}

/** A filename safe for a Storage path: letters, digits, dot, dash, underscore; extension kept. */
export function safeFileName(fullName: string): string {
  const name = fullName.split(/[\\/]/).pop() ?? "";
  const dot = name.lastIndexOf(".");
  const ext = dot > 0 ? name.slice(dot + 1).toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 8) : "";
  const base = (dot > 0 ? name.slice(0, dot) : name)
    .normalize("NFKD")
    .replace(/[^\w.-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^[-.]+|[-.]+$/g, "")
    .slice(0, 80);
  return `${base || "cv"}${ext ? `.${ext}` : ""}`;
}

/** cvs/{uid}/{uploadId}/{fileName}: the only place an applicant's CV may be. */
export function cvPathFor(uid: string, uploadId: string, fileName: string): string {
  return `cvs/${uid}/${uploadId}/${fileName}`;
}

/** Does this CV path belong to this user, in the expected shape? */
export function isOwnCvPath(path: string, uid: string): boolean {
  const prefix = `cvs/${uid}/`;
  if (!path.startsWith(prefix)) return false;
  const rest = path.slice(prefix.length).split("/");
  return rest.length === 2 && /^[A-Za-z0-9-]{8,64}$/.test(rest[0]) && /^[\w.-]{1,120}$/.test(rest[1]) && !rest[1].startsWith(".");
}

/** Rate limits over this user's earlier applications (newest first or any order). */
export function limitProblem(
  earlier: { jobSlug: string | null; createdAtMs: number }[],
  jobSlug: string | null,
  now = Date.now(),
): "already-applied" | "daily-limit" | null {
  if (jobSlug && earlier.some((a) => a.jobSlug === jobSlug)) return "already-applied";
  if (earlier.filter((a) => now - a.createdAtMs < LIMITS.windowMs).length >= LIMITS.perDay) return "daily-limit";
  return null;
}
