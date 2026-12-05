"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { signInWithCustomToken, signOut } from "firebase/auth";
import { ref as storageRef, uploadBytes } from "firebase/storage";
import { Turnstile } from "@/components/forms/Turnstile";
import {
  CV_ACCEPT,
  applicationSchema,
  cvContentType,
  cvFileProblem,
  cvPathFor,
  fieldErrors,
  safeFileName,
} from "@/lib/careers/application";
import { firebaseAuth, firebaseStorage } from "@/lib/firebase/client";

// Careers application form (prototype: careers-apply.html), wired up in Phase 3
// (docs/TECHNICAL-DESIGN.md §5.1):
// 1. check the fields in the browser (same schema as the server);
// 2. upload the CV straight to Storage at cvs/{uid}/{uploadId}/{file}, signed
//    in with a one-time token from /api/careers/upload-token;
// 3. POST the fields + CV path + Turnstile token to /api/careers/apply.

const FORM_AREAS = ["Engineering", "AI Systems", "Design", "Other"];

const ERRORS: Record<string, string> = {
  "signed-out": "Your session has ended. Reload the page and sign in again.",
  turnstile: "The spam check didn't pass. Please try again.",
  "job-closed": "This role is no longer open. You can still apply for general interest from the Careers page.",
  "cv-missing": "Your CV didn't upload properly. Choose the file again and resubmit.",
  "already-applied": "You've already applied for this role. We'll be in touch if there's a fit.",
  "daily-limit": "You've sent 3 applications in the last 24 hours. Please try again tomorrow.",
  "not-configured": "Applications aren't open right now. Please email careers@elifsi.com.np instead.",
  "save-failed": "We couldn't save your application. Please try again, or email careers@elifsi.com.np.",
  "upload-failed": "Your CV couldn't be uploaded. Check your connection and try again.",
};
const GENERIC = "Something went wrong. Please try again, or email careers@elifsi.com.np.";

type Props = { email: string; jobSlug?: string; roleTitle?: string; department?: string };
type Uploaded = { file: File; path: string };

export function ApplyForm({ email, jobSlug, roleTitle, department }: Props) {
  const areas = department && !FORM_AREAS.includes(department) ? [...FORM_AREAS.slice(0, -1), department, "Other"] : FORM_AREAS;
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [stage, setStage] = useState<"idle" | "uploading" | "sending">("idle");
  const [doneId, setDoneId] = useState<string | null>(null);
  const [token, setToken] = useState("");
  const [turnstileKey, setTurnstileKey] = useState(0);
  const uploaded = useRef<Uploaded | null>(null);
  const busy = stage !== "idle";

  /** Upload the CV (once per chosen file) and return its Storage path. */
  async function uploadCv(file: File): Promise<string> {
    if (uploaded.current?.file === file) return uploaded.current.path;
    const res = await fetch("/api/careers/upload-token", { method: "POST", credentials: "same-origin" });
    const data = (await res.json().catch(() => ({}))) as { token?: string; uid?: string; error?: string };
    if (!res.ok || !data.token || !data.uid) throw Object.assign(new Error("token"), { code: data.error ?? "upload-failed" });
    const auth = await firebaseAuth();
    try {
      await signInWithCustomToken(auth, data.token);
      const path = cvPathFor(data.uid, crypto.randomUUID(), safeFileName(file.name));
      await uploadBytes(storageRef(firebaseStorage(), path), file, { contentType: cvContentType(file) });
      uploaded.current = { file, path };
      return path;
    } catch {
      throw Object.assign(new Error("upload"), { code: "upload-failed" });
    } finally {
      await signOut(auth).catch(() => {});
    }
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const fd = new FormData(e.currentTarget);
    const file = fd.get("cv");
    const cv = file instanceof File && file.size > 0 ? file : null;

    const values = {
      fullName: String(fd.get("fullName") ?? ""),
      phone: String(fd.get("phone") ?? ""),
      jobSlug: jobSlug ?? "",
      roleOfInterest: String(fd.get("roleOfInterest") ?? ""),
      department: String(fd.get("department") ?? ""),
      portfolioUrl: String(fd.get("portfolioUrl") ?? ""),
      message: String(fd.get("message") ?? ""),
      cvPath: cv ? "pending" : "",
      cvFileName: cv?.name ?? "",
      turnstileToken: token,
    };

    const check = applicationSchema.safeParse(values);
    const found = check.success ? {} : fieldErrors(check.error);
    const cvProblem = cv ? cvFileProblem(cv) : "Attach your CV.";
    if (cvProblem) found.cvPath = cvProblem;
    setErrors(found);
    setFormError(null);
    if (Object.keys(found).length) {
      document.getElementById(`apply-${Object.keys(found)[0]}`)?.focus();
      return;
    }
    if (!token) {
      setFormError("Please wait for the spam check below to finish, then submit again.");
      return;
    }

    try {
      setStage("uploading");
      const cvPath = await uploadCv(cv!);
      setStage("sending");
      const res = await fetch("/api/careers/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ ...values, cvPath }),
      });
      const data = (await res.json().catch(() => ({}))) as { id?: string; error?: string; fields?: Record<string, string> };
      if (!res.ok || !data.id) {
        if (data.fields) setErrors(data.fields);
        if (data.error === "cv-missing") uploaded.current = null;
        throw Object.assign(new Error("apply"), { code: data.error });
      }
      setDoneId(data.id);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      const code = (err as { code?: string }).code;
      setFormError((code && ERRORS[code]) || (code === "invalid" ? "Please fix the fields marked above." : GENERIC));
      // A Turnstile token works once; get a fresh one for the next try.
      setToken("");
      setTurnstileKey((k) => k + 1);
    } finally {
      setStage("idle");
    }
  }

  if (doneId) {
    return (
      <div id="apply-success" className="status-box" style={{ marginTop: 28 }}>
        <h2 className="font-display" style={{ fontSize: 26, textTransform: "uppercase" }}>
          Application received.
        </h2>
        <p style={{ marginTop: 10, fontSize: 14, color: "var(--neutral)" }}>
          Thank you for applying. We&apos;ve sent a confirmation to <strong style={{ color: "var(--contrast)" }}>{email}</strong>,
          and our hiring team will review your CV and links. Reference: <span style={{ fontFamily: "var(--font-mono)", fontSize: 13 }}>{doneId}</span>
        </p>
        <div style={{ display: "flex", gap: 12, marginTop: 18, flexWrap: "wrap" }}>
          <Link className="btn btn-crimson" href="/careers">
            Back to Careers →
          </Link>
        </div>
      </div>
    );
  }

  const err = (name: string) =>
    errors[name] ? (
      <span className="field-error" id={`apply-${name}-error`}>
        {errors[name]}
      </span>
    ) : null;
  const described = (name: string) => (errors[name] ? { "aria-invalid": true, "aria-describedby": `apply-${name}-error` } : {});

  return (
    <form id="careers-apply-form" className="form-grid" style={{ marginTop: 28 }} noValidate onSubmit={onSubmit}>
      <div className="field">
        <label htmlFor="apply-fullName">Full Name</label>
        <input id="apply-fullName" name="fullName" type="text" required placeholder="Your full name" autoComplete="name" maxLength={100} {...described("fullName")} />
        {err("fullName")}
      </div>
      <div className="two-col-lists" style={{ gap: 16 }}>
        <div className="field">
          <label htmlFor="apply-email">Email</label>
          <input id="apply-email" type="email" value={email} readOnly aria-readonly="true" />
        </div>
        <div className="field">
          <label htmlFor="apply-phone">Phone (optional)</label>
          <input id="apply-phone" name="phone" type="tel" placeholder="+977 98…" autoComplete="tel" maxLength={30} {...described("phone")} />
          {err("phone")}
        </div>
      </div>
      <div className="two-col-lists" style={{ gap: 16 }}>
        <div className="field">
          <label htmlFor="apply-roleOfInterest">Role of Interest</label>
          <input
            id="apply-roleOfInterest"
            name="roleOfInterest"
            type="text"
            placeholder="e.g. Full-Stack Software Developer"
            defaultValue={roleTitle}
            readOnly={Boolean(jobSlug)}
            maxLength={150}
            {...described("roleOfInterest")}
          />
          {err("roleOfInterest")}
        </div>
        <div className="field">
          <label htmlFor="apply-department">Area</label>
          <select id="apply-department" name="department" defaultValue={department && areas.includes(department) ? department : "Engineering"} {...described("department")}>
            {areas.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
          {err("department")}
        </div>
      </div>
      <div className="field">
        <label htmlFor="apply-portfolioUrl">Portfolio / GitHub / LinkedIn URL (optional)</label>
        <input id="apply-portfolioUrl" name="portfolioUrl" type="url" placeholder="https://github.com/yourhandle" maxLength={500} {...described("portfolioUrl")} />
        {err("portfolioUrl")}
      </div>
      <div className="field">
        <label htmlFor="apply-message">Why Elifsi?</label>
        <textarea
          id="apply-message"
          name="message"
          rows={5}
          required
          maxLength={3000}
          placeholder="Share links or short notes about real software systems you built, shipped, or debugged..."
          {...described("message")}
        />
        {err("message")}
      </div>
      <div className="field">
        <label htmlFor="apply-cvPath">CV</label>
        <input
          id="apply-cvPath"
          name="cv"
          type="file"
          accept={CV_ACCEPT}
          required
          onChange={() =>
            setErrors((prev) => {
              const next = { ...prev };
              delete next.cvPath;
              return next;
            })
          }
          {...described("cvPath")}
        />
        <span className="mono-label field-hint">PDF, DOC or DOCX, up to 5 MB.</span>
        {err("cvPath")}
      </div>
      <Turnstile onToken={setToken} resetKey={turnstileKey} />
      <div>
        <button type="submit" className="btn btn-crimson btn-lg" disabled={busy}>
          {stage === "uploading" ? "Uploading CV…" : stage === "sending" ? "Sending…" : "Submit Application →"}
        </button>
        <p hidden={!formError} role="alert" style={{ marginTop: 12, fontSize: 13.5, color: "var(--accent)", fontWeight: 500 }}>
          {formError}
        </p>
        <p style={{ marginTop: 12, fontSize: 12.5, color: "var(--neutral)" }}>
          We use your details and CV only to consider you for roles at Elifsi, and delete them after 12 months unless
          you join us.
        </p>
      </div>
    </form>
  );
}
