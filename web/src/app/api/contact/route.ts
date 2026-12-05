import { FieldValue } from "firebase-admin/firestore";
import { after } from "next/server";
import { enquiryTypeLabel } from "@/lib/admin/inquiry-status";
import { fieldErrors } from "@/lib/careers/application";
import { CONTACT_LIMIT, contactSchema } from "@/lib/contact-schema";
import { enquiryNotification } from "@/lib/email/enquiry";
import { notifyAddress, sendEmail } from "@/lib/email/send";
import { adminDb, isAdminConfigured } from "@/lib/firebase/admin";
import { clientIp, hashIp, hitRateLimit } from "@/lib/rate-limit";
import { isSameOrigin } from "@/lib/session-rules";
import { siteConfig } from "@/lib/site-config";
import { isTurnstileConfigured, verifyTurnstile } from "@/lib/turnstile";

// POST /api/contact (docs/TECHNICAL-DESIGN.md §5.2): contact and Evrry
// enquiries. No sign-in. Order: same origin → validation (+ honeypot) →
// Turnstile → 5 per hour per IP (hashed) → save → email Elifsi after the
// response (best effort: the enquiry is already saved).

const noStore = { "Cache-Control": "no-store" };

function fail(status: number, error: string, fields?: Record<string, string>) {
  return Response.json({ error, ...(fields ? { fields } : {}) }, { status, headers: noStore });
}

export async function POST(request: Request) {
  if (!isSameOrigin(request.headers.get("origin"), request.url)) return fail(403, "bad-origin");
  if (!isAdminConfigured() || !isTurnstileConfigured() || !process.env.RATE_LIMIT_SALT) return fail(503, "not-configured");

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return fail(400, "bad-request");
  }
  const parsed = contactSchema.safeParse(raw);
  if (!parsed.success) return fail(400, "invalid", fieldErrors(parsed.error));
  const input = parsed.data;

  // A filled honeypot means a bot: pretend it worked, save nothing.
  if (input.website) return Response.json({ ok: true }, { status: 201, headers: noStore });

  const ip = clientIp(request.headers);
  if (!(await verifyTurnstile(input.turnstileToken, ip === "unknown" ? null : ip))) return fail(400, "turnstile");

  try {
    if (!(await hitRateLimit(`contact:${hashIp(ip)}`, CONTACT_LIMIT.perWindow, CONTACT_LIMIT.windowMs))) {
      return fail(429, "rate-limited");
    }
  } catch (err) {
    console.error("[contact] rate limit check failed: %s", err instanceof Error ? err.message : err);
    return fail(500, "save-failed");
  }

  const ref = adminDb().collection("inquiries").doc();
  try {
    await ref.create({
      type: input.type,
      name: input.name,
      email: input.email,
      company: input.company,
      message: input.message,
      sourcePage: input.sourcePage,
      status: "new",
      adminNotes: "",
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });
  } catch (err) {
    console.error("[contact] save failed: %s", err instanceof Error ? err.message : err);
    return fail(500, "save-failed");
  }

  after(async () => {
    try {
      await sendEmail({
        to: notifyAddress(),
        ...enquiryNotification({
          id: ref.id,
          typeLabel: enquiryTypeLabel(input.type),
          name: input.name,
          email: input.email,
          company: input.company,
          message: input.message,
          sourcePage: input.sourcePage,
          adminUrl: `${siteConfig.url}/admin/inquiries/${ref.id}`,
        }),
      });
    } catch (err) {
      console.error("[contact] notification email failed for %s: %s", ref.id, err instanceof Error ? err.message : err);
    }
  });

  return Response.json({ ok: true }, { status: 201, headers: noStore });
}
