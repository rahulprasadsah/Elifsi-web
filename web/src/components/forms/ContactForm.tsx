"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Turnstile } from "@/components/forms/Turnstile";
import { fieldErrors } from "@/lib/careers/application";
import { contactSchema } from "@/lib/contact-schema";
import { enquiryTypes, isEnquiryType } from "@/lib/data/contact";
import { siteConfig } from "@/lib/site-config";

// Contact form (prototype: contact.html + the stage prefill in app.js). Also
// takes the Evrry early-access and partner requests (?stage=evrry /
// ?stage=evrry-partner). Saves through /api/contact (docs/TECHNICAL-DESIGN.md §5.2).

const ERRORS: Record<string, string> = {
  turnstile: "The spam check didn't pass. Please try again.",
  "rate-limited": `You've sent several enquiries in the last hour. Please try again later, or email ${siteConfig.email}.`,
  "not-configured": `The form isn't available right now. Please email ${siteConfig.email}.`,
  "save-failed": `We couldn't send your enquiry. Please try again, or email ${siteConfig.email}.`,
};
const GENERIC = `Something went wrong. Please try again, or email ${siteConfig.email}.`;

/** The page the visitor came from on this site (e.g. /products/evrry), else this page. */
function sourcePage(): string {
  try {
    const ref = document.referrer ? new URL(document.referrer) : null;
    if (ref && ref.origin === window.location.origin && ref.pathname !== "/contact") return ref.pathname;
  } catch {
    // ignore a malformed referrer
  }
  return window.location.pathname + window.location.search;
}

export function ContactForm() {
  const selectRef = useRef<HTMLSelectElement>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [token, setToken] = useState("");
  const [turnstileKey, setTurnstileKey] = useState(0);

  // ?stage=… pre-selects the enquiry type (links across the site use it).
  useEffect(() => {
    const stage = new URLSearchParams(window.location.search).get("stage");
    if (selectRef.current && isEnquiryType(stage)) selectRef.current.value = stage;
  }, []);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending) return;
    const form = e.currentTarget;
    const fd = new FormData(form);
    const values = {
      type: String(fd.get("track") ?? ""),
      name: String(fd.get("name") ?? ""),
      email: String(fd.get("email") ?? ""),
      company: String(fd.get("company") ?? ""),
      message: String(fd.get("brief") ?? ""),
      sourcePage: sourcePage(),
      turnstileToken: token,
      website: String(fd.get("website") ?? ""),
    };

    const check = contactSchema.safeParse(values);
    const found = check.success ? {} : fieldErrors(check.error);
    setErrors(found);
    setFormError(null);
    setSent(false);
    if (Object.keys(found).length) {
      const first = { type: "track", message: "brief" }[Object.keys(found)[0]] ?? Object.keys(found)[0];
      document.getElementById(first)?.focus();
      return;
    }
    if (!token) {
      setFormError("Please wait for the spam check below to finish, then send again.");
      return;
    }

    setSending(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string; fields?: Record<string, string> };
      if (!res.ok || !data.ok) {
        if (data.fields) setErrors(data.fields);
        setFormError((data.error && ERRORS[data.error]) || (data.error === "invalid" ? "Please fix the fields marked above." : GENERIC));
        return;
      }
      form.reset();
      setSent(true);
    } catch {
      setFormError(GENERIC);
    } finally {
      setSending(false);
      // A Turnstile token works once.
      setToken("");
      setTurnstileKey((k) => k + 1);
    }
  }

  const err = (key: string, id: string) =>
    errors[key] ? (
      <span className="field-error" id={`${id}-error`}>
        {errors[key]}
      </span>
    ) : null;
  const described = (key: string, id: string) => (errors[key] ? { "aria-invalid": true, "aria-describedby": `${id}-error` } : {});

  return (
    <form id="contact-form" className="form-grid" noValidate onSubmit={onSubmit}>
      <div className="field">
        <label htmlFor="name">Full Name</label>
        <input id="name" name="name" type="text" required maxLength={100} placeholder="Your name" autoComplete="name" {...described("name", "name")} />
        {err("name", "name")}
      </div>
      <div className="field">
        <label htmlFor="email">Work Email</label>
        <input id="email" name="email" type="email" required maxLength={254} placeholder="you@company.com" autoComplete="email" {...described("email", "email")} />
        {err("email", "email")}
      </div>
      <div className="field">
        <label htmlFor="company">Company / Organisation (optional)</label>
        <input id="company" name="company" type="text" maxLength={120} autoComplete="organization" {...described("company", "company")} />
        {err("company", "company")}
      </div>
      <div className="field">
        <label htmlFor="track">Project Stage / Inquiry Type</label>
        <select id="track" name="track" ref={selectRef} defaultValue={enquiryTypes[0].value} {...described("type", "track")}>
          {enquiryTypes.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
        {err("type", "track")}
      </div>
      <div className="field">
        <label htmlFor="brief">Project Brief</label>
        <textarea
          id="brief"
          name="brief"
          rows={5}
          required
          maxLength={5000}
          placeholder="Problem you are solving, key users, existing links/designs, and target launch window..."
          {...described("message", "brief")}
        />
        {err("message", "brief")}
      </div>
      {/* Honeypot: hidden from people and screen readers; bots fill it in. */}
      <div aria-hidden="true" style={{ position: "absolute", left: "-10000px", width: 1, height: 1, overflow: "hidden" }}>
        <label htmlFor="website">Website</label>
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <Turnstile onToken={setToken} resetKey={turnstileKey} />
      <div>
        <button className="btn btn-crimson btn-lg" type="submit" disabled={sending}>
          {sending ? "Sending…" : "Send Inquiry →"}
        </button>
        <p id="form-note" hidden={!sent} role="status" style={{ marginTop: 12, fontSize: 13.5, color: "var(--accent)" }}>
          Thank you — your project inquiry has been recorded for our engineering team. We reply within 1–2 business days.
        </p>
        <p hidden={!formError} role="alert" style={{ marginTop: 12, fontSize: 13.5, color: "var(--accent)", fontWeight: 500 }}>
          {formError}
        </p>
      </div>
    </form>
  );
}
