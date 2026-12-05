"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { enquiryTypes, isEnquiryType } from "@/lib/data/contact";
import { siteConfig } from "@/lib/site-config";

// Contact form (prototype: contact.html + the stage prefill in app.js).
//
// PHASE 1: until /api/contact exists (Phase 5), submitting opens the visitor's
// email app with the enquiry filled in, so the form already works for real.
export function ContactForm() {
  const selectRef = useRef<HTMLSelectElement>(null);
  const [sent, setSent] = useState(false);

  // ?stage=… pre-selects the enquiry type (links across the site use it).
  useEffect(() => {
    const stage = new URLSearchParams(window.location.search).get("stage");
    if (selectRef.current && isEnquiryType(stage)) selectRef.current.value = stage;
  }, []);

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const name = String(fd.get("name") ?? "").trim();
    const email = String(fd.get("email") ?? "").trim();
    const type = enquiryTypes.find((t) => t.value === fd.get("track"))?.label ?? "Enquiry";
    const brief = String(fd.get("brief") ?? "").trim();
    const subject = `${type} — ${name}`;
    const body = `${brief}\n\n${name}\n${email}`;
    window.location.href = `mailto:${siteConfig.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setSent(true);
  };

  return (
    <form id="contact-form" className="form-grid" onSubmit={onSubmit}>
      <div className="field">
        <label htmlFor="name">Full Name</label>
        <input id="name" name="name" type="text" required placeholder="Your name" autoComplete="name" />
      </div>
      <div className="field">
        <label htmlFor="email">Work Email</label>
        <input id="email" name="email" type="email" required placeholder="you@company.com" autoComplete="email" />
      </div>
      <div className="field">
        <label htmlFor="track">Project Stage / Inquiry Type</label>
        <select id="track" name="track" ref={selectRef} defaultValue={enquiryTypes[0].value}>
          {enquiryTypes.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor="brief">Project Brief</label>
        <textarea
          id="brief"
          name="brief"
          rows={5}
          required
          placeholder="Problem you are solving, key users, existing links/designs, and target launch window..."
        />
      </div>
      <div>
        <button className="btn btn-crimson btn-lg" type="submit">
          Send Inquiry →
        </button>
        <p id="form-note" hidden={!sent} role="status" style={{ marginTop: 12, fontSize: 13.5, color: "var(--accent)" }}>
          Your email app should open with your brief filled in. If it doesn’t, write to {siteConfig.email}.
        </p>
      </div>
    </form>
  );
}
