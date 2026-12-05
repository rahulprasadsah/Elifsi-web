"use client";

import { useState, type FormEvent } from "react";

// Careers application form (prototype: careers-apply.html + its app.js block).
//
// PHASE 1: layout only. Phase 2 adds the sign-in gate and the account email;
// Phase 3 adds the PRD fields (phone, CV upload, Turnstile) and saving to
// Firestore through /api/careers/apply. Until then submitting explains that.

const AREAS = ["Engineering", "AI Systems", "Design", "Other"];

export function ApplyForm({ roleTitle, department }: { roleTitle?: string; department?: string }) {
  const [note, setNote] = useState(false);
  // Role and area come from ?job=<slug>, resolved on the server.
  const area = department && AREAS.includes(department) ? department : "Engineering";

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setNote(true);
  };

  return (
    <form id="careers-apply-form" className="form-grid" style={{ marginTop: 28 }} onSubmit={onSubmit}>
      <div className="field">
        <label htmlFor="apply-name">Full Name</label>
        <input id="apply-name" name="fullName" type="text" required placeholder="Your full name" autoComplete="name" />
      </div>
      <div className="two-col-lists" style={{ gap: 16 }}>
        <div className="field">
          <label htmlFor="apply-role">Role of Interest</label>
          <input id="apply-role" name="roleOfInterest" type="text" placeholder="e.g. Full-Stack Software Developer" defaultValue={roleTitle} />
        </div>
        <div className="field">
          <label htmlFor="apply-dept">Area</label>
          <select id="apply-dept" name="department" defaultValue={area}>
            {AREAS.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="field">
        <label htmlFor="apply-portfolio">Portfolio / GitHub / Resume URL</label>
        <input id="apply-portfolio" name="portfolioUrl" type="url" placeholder="https://github.com/yourhandle" />
      </div>
      <div className="field">
        <label htmlFor="apply-message">Why Elifsi?</label>
        <textarea
          id="apply-message"
          name="message"
          rows={5}
          required
          placeholder="Share links or short notes about real software systems you built, shipped, or debugged..."
        />
      </div>
      <div>
        <button type="submit" className="btn btn-crimson btn-lg">
          Submit Application →
        </button>
        <p hidden={!note} role="status" style={{ marginTop: 12, fontSize: 13.5, color: "var(--accent)" }}>
          Applications aren’t connected yet. They open once accounts and CV upload are set up.
        </p>
      </div>
    </form>
  );
}
