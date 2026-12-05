import { z } from "zod";
import { enquiryTypes } from "@/lib/data/contact";

// The contact / Evrry enquiry (docs/PRD.md §5.4, DATA-MODEL `inquiries`).
// One schema for the form (browser) and /api/contact (server).

const TYPES = enquiryTypes.map((t) => t.value) as [string, ...string[]];

export const CONTACT_LIMIT = { perWindow: 5, windowMs: 60 * 60 * 1000 } as const;

export const contactSchema = z.object({
  type: z.enum(TYPES, { error: "Choose an enquiry type." }),
  name: z
    .string()
    .transform((s) => s.replace(/\s+/g, " ").trim())
    .pipe(z.string().min(2, "Enter your name.").max(100, "Keep your name under 100 characters.")),
  email: z
    .string()
    .transform((s) => s.trim())
    .pipe(z.string().max(254, "That email is too long.").email("Enter a valid email address.")),
  company: z
    .string()
    .optional()
    .transform((s) => (s ?? "").replace(/\s+/g, " ").trim())
    .pipe(z.string().max(120, "Keep this under 120 characters."))
    .transform((s) => s || null),
  message: z
    .string()
    .transform((s) => s.trim())
    .pipe(z.string().min(20, "Tell us a little more (at least 20 characters).").max(5000, "Keep this under 5,000 characters.")),
  sourcePage: z
    .string()
    .optional()
    .transform((s) => (s && /^\/[^\s\\]{0,199}$/.test(s) && !s.startsWith("//") ? s : "/contact")),
  turnstileToken: z.string().max(4096).optional().default(""),
  /** Honeypot: a hidden field people never fill in. */
  website: z.string().max(500).optional().default(""),
});

export type ContactInput = z.output<typeof contactSchema>;
