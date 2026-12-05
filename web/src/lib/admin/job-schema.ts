import { z } from "zod";

// The admin job editor's fields (docs/DATA-MODEL.md `jobs`). Pure, unit-tested.

export const JOB_DEPARTMENTS = ["Engineering", "AI Systems", "Design", "Operations", "Other"] as const;
export const JOB_TYPES = ["Full-time", "Part-time", "Contract", "Internship"] as const;
export const JOB_STATUSES = ["draft", "open", "closed"] as const;

/** Slugs that would clash with a real route under /careers. */
export const RESERVED_JOB_SLUGS = new Set(["apply"]);

export function slugify(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "");
}

const text = (min: number, max: number, label: string) =>
  z
    .string()
    .transform((s) => s.trim())
    .pipe(
      z
        .string()
        .min(min, min > 2 ? `${label}: at least ${min} characters.` : `${label} is required.`)
        .max(max, `${label}: keep it under ${max} characters.`),
    );

export const jobSchema = z.object({
  slug: z
    .string()
    .transform((s) => s.trim())
    .pipe(
      z
        .string()
        .min(2, "Slug is required.")
        .max(80, "Slug: keep it under 80 characters.")
        .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug: use lowercase letters, numbers and single dashes.")
        .refine((s) => !RESERVED_JOB_SLUGS.has(s), "That slug is reserved by the site. Choose another."),
    ),
  title: text(3, 120, "Title"),
  code: text(0, 20, "Code"),
  department: z.enum(JOB_DEPARTMENTS, { error: "Choose an area." }),
  location: text(2, 80, "Location"),
  employmentType: z.enum(JOB_TYPES, { error: "Choose a type." }),
  summary: text(10, 300, "Summary"),
  descriptionMd: z.string().max(20000, "Description: keep it under 20,000 characters.").transform((s) => s.trim()),
  status: z.enum(JOB_STATUSES, { error: "Choose a status." }),
  closesAt: z
    .string()
    .optional()
    .transform((s) => (s ?? "").trim())
    .pipe(z.union([z.literal(""), z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use a valid date.")]))
    .transform((s) => s || null),
});

export type JobInput = z.output<typeof jobSchema>;

/** End of the closing day in Nepal time (UTC+5:45), as a Date. */
export function closingDateToDate(day: string): Date {
  return new Date(`${day}T23:59:59+05:45`);
}

/** A Date → "YYYY-MM-DD" in Nepal time, for the date input. */
export function dateToClosingDay(date: Date): string {
  return new Date(date.getTime() + (5 * 60 + 45) * 60_000).toISOString().slice(0, 10);
}
