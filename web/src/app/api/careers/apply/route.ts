import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { after } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { CV_MAX_BYTES, CV_TYPES, applicationSchema, fieldErrors, isOwnCvPath, limitProblem } from "@/lib/careers/application";
import { applicationConfirmation, applicationNotification, type ApplicationEmailData } from "@/lib/email/application";
import { notifyAddress, sendEmail } from "@/lib/email/send";
import { adminBucket, adminDb, isAdminConfigured } from "@/lib/firebase/admin";
import { isSameOrigin } from "@/lib/session-rules";
import { siteConfig } from "@/lib/site-config";
import { isTurnstileConfigured, verifyTurnstile } from "@/lib/turnstile";

// POST /api/careers/apply (docs/TECHNICAL-DESIGN.md §5.1). In order:
// session → validation → Turnstile → job still open → CV is the user's and
// exists → limits (3 per 24 h, 1 per job) + write, in one transaction → emails
// after the response (best effort: the application is already saved).

const noStore = { "Cache-Control": "no-store" };
const RETAIN_MS = 365 * 24 * 60 * 60 * 1000; // 12 months (DATA-MODEL `retainUntil`)

function fail(status: number, error: string, fields?: Record<string, string>) {
  return Response.json({ error, ...(fields ? { fields } : {}) }, { status, headers: noStore });
}

export async function POST(request: Request) {
  if (!isSameOrigin(request.headers.get("origin"), request.url)) return fail(403, "bad-origin");
  if (!isAdminConfigured() || !isTurnstileConfigured()) return fail(503, "not-configured");

  const user = await getCurrentUser();
  if (!user) return fail(401, "signed-out");

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return fail(400, "bad-request");
  }
  const parsed = applicationSchema.safeParse(raw);
  if (!parsed.success) return fail(400, "invalid", fieldErrors(parsed.error));
  const input = parsed.data;

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null;
  if (!(await verifyTurnstile(input.turnstileToken, ip))) return fail(400, "turnstile");

  const db = adminDb();

  // The role: an open job (snapshot its title), or general interest.
  let jobTitle = input.roleOfInterest || "General interest";
  if (input.jobSlug) {
    const job = await db.collection("jobs").doc(input.jobSlug).get();
    const data = job.data();
    const closesAt = data?.closesAt instanceof Timestamp ? data.closesAt.toMillis() : null;
    if (!data || data.status !== "open" || (closesAt !== null && closesAt <= Date.now())) return fail(409, "job-closed");
    jobTitle = String(data.title);
  }

  // The CV must be this user's upload, and really there.
  if (!isOwnCvPath(input.cvPath, user.uid)) return fail(400, "cv-missing");
  let cv: { path: string; fileName: string; contentType: string; size: number };
  try {
    const [meta] = await adminBucket().file(input.cvPath).getMetadata();
    const size = Number(meta.size);
    const contentType = String(meta.contentType ?? "");
    if (!(contentType in CV_TYPES) || !(size > 0 && size <= CV_MAX_BYTES)) return fail(400, "cv-missing");
    cv = { path: input.cvPath, fileName: input.cvFileName.slice(0, 200), contentType, size };
  } catch {
    return fail(400, "cv-missing");
  }

  // Limits and the write in one transaction, so two quick submits can't both pass.
  const ref = db.collection("applications").doc();
  let problem: ReturnType<typeof limitProblem> = null;
  try {
    await db.runTransaction(async (tx) => {
      const earlier = await tx.get(db.collection("applications").where("uid", "==", user.uid));
      problem = limitProblem(
        earlier.docs.map((d) => ({
          jobSlug: (d.get("jobSlug") as string | null) ?? null,
          createdAtMs: (d.get("createdAt") as Timestamp | undefined)?.toMillis() ?? Date.now(),
        })),
        input.jobSlug,
      );
      if (problem) return;
      const now = FieldValue.serverTimestamp();
      tx.create(ref, {
        uid: user.uid,
        jobSlug: input.jobSlug,
        jobTitle,
        name: input.fullName,
        email: user.email,
        phone: input.phone,
        department: input.department,
        portfolioUrl: input.portfolioUrl,
        message: input.message,
        cv,
        status: "new",
        adminNotes: "",
        statusHistory: [],
        createdAt: now,
        updatedAt: now,
        retainUntil: Timestamp.fromMillis(Date.now() + RETAIN_MS),
      });
    });
  } catch (err) {
    console.error("[careers/apply] save failed: %s", err instanceof Error ? err.message : err);
    return fail(500, "save-failed");
  }
  if (problem) return fail(429, problem);

  const emailData: ApplicationEmailData = {
    id: ref.id,
    fullName: input.fullName,
    email: user.email,
    phone: input.phone,
    jobTitle,
    department: input.department,
    portfolioUrl: input.portfolioUrl,
    message: input.message,
    cvFileName: cv.fileName,
    siteUrl: siteConfig.url,
  };
  // Saved already, so email is best effort: each send on its own, failures logged.
  after(async () => {
    const sends: [string, Promise<void>][] = [
      ["notification", sendEmail({ to: notifyAddress(), ...applicationNotification(emailData) })],
      ["confirmation", sendEmail({ to: user.email, ...applicationConfirmation(emailData) })],
    ];
    for (const [kind, p] of sends) {
      await p.catch((err) =>
        console.error("[careers/apply] %s email failed for %s: %s", kind, ref.id, err instanceof Error ? err.message : err),
      );
    }
  });

  return Response.json({ ok: true, id: ref.id }, { status: 201, headers: noStore });
}
