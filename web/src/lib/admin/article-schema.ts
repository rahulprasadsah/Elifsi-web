import { z } from "zod";
import { enquiryTypes } from "@/lib/data/contact";

// The admin article editor (docs/DATA-MODEL.md `articles` + the display fields
// the code articles use). Pure, unit-tested.

export const ARTICLE_STATUSES = ["draft", "published"] as const;
const STAGES = enquiryTypes.map((t) => t.value) as string[];

const trimmed = (max: number, label: string, min = 0) =>
  z
    .string()
    .optional()
    .transform((s) => (s ?? "").trim())
    .pipe(
      z
        .string()
        .min(min, min > 2 ? `${label}: at least ${min} characters.` : `${label} is required.`)
        .max(max, `${label}: keep it under ${max} characters.`),
    );

const optionalText = (max: number, label: string) => trimmed(max, label).transform((s) => s || null);

/** Unsplash photo ids look like "1503387762-592deb58ef4e" (the part after /photo-). */
const photoId = optionalText(80, "Photo").refine((v) => v === null || /^[0-9]{6,}-[0-9a-f]{6,}$/.test(v), "Paste the Unsplash photo id, e.g. 1503387762-592deb58ef4e.");

const ctaStage = z
  .string()
  .optional()
  .transform((s) => (s ?? "").trim())
  .refine((s) => s === "" || STAGES.includes(s), "Choose an enquiry type.")
  .transform((s) => s || null);

export const articleSchema = z.object({
  slug: z
    .string()
    .transform((s) => s.trim())
    .pipe(
      z
        .string()
        .min(2, "Slug is required.")
        .max(100, "Slug: keep it under 100 characters.")
        .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug: use lowercase letters, numbers and single dashes."),
    ),
  title: trimmed(160, "Title", 5),
  metaTitle: optionalText(70, "Browser-tab title"),
  category: trimmed(40, "Category", 2),
  summary: trimmed(400, "Summary", 20),
  lead: optionalText(600, "Lead"),
  photo: photoId,
  takeawayLabel: optionalText(40, "Takeaway label"),
  keyTakeaways: z
    .string()
    .optional()
    .transform((s) =>
      (s ?? "")
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean),
    )
    .pipe(z.array(z.string().max(400, "Each takeaway: keep it under 400 characters.")).max(6, "Up to 6 takeaways.")),
  bodyMd: z
    .string()
    .transform((s) => s.trim())
    .pipe(z.string().min(50, "Body: at least 50 characters.").max(60000, "Body: keep it under 60,000 characters.")),
  readMinutes: z.coerce.number({ error: "Enter a number." }).int().min(1, "At least 1 minute.").max(90, "At most 90 minutes."),
  inlineCtaLabel: optionalText(60, "Button label"),
  inlineCtaStage: ctaStage,
  closingCtaLabel: optionalText(60, "Button label"),
  closingCtaStage: ctaStage,
  status: z.enum(ARTICLE_STATUSES, { error: "Choose a status." }),
  publishedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use a valid date."),
});

export type ArticleInput = z.output<typeof articleSchema>;

/** Reading time at ~200 words a minute, at least 1. */
export function readingMinutes(markdown: string): number {
  const words = markdown.replace(/[#>*_[\]()-]/g, " ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

/** The date an article shows, as noon in Nepal so it never shifts a day in other time zones. */
export function publishDateToDate(day: string): Date {
  return new Date(`${day}T12:00:00+05:45`);
}
