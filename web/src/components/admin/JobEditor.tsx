"use client";

import { startTransition, useActionState, useState } from "react";
import { ArticleBody } from "@/components/sections/ArticleBody";
import { saveJob, type FormState } from "@/app/admin/actions";
import { JOB_DEPARTMENTS, JOB_STATUSES, JOB_TYPES, dateToClosingDay, slugify } from "@/lib/admin/job-schema";
import type { AdminJob } from "@/lib/admin/data";

// Create / edit a job (docs/DATA-MODEL.md `jobs`). The slug follows the title
// while creating, until it's edited by hand; it's fixed once the job exists.

const STATUS_HELP: Record<(typeof JOB_STATUSES)[number], string> = {
  draft: "Draft: hidden from the site.",
  open: "Open: listed on Careers and accepting applications.",
  closed: "Closed: hidden, no new applications.",
};

export function JobEditor({ job }: { job: AdminJob | null }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveJob, null);
  const [title, setTitle] = useState(job?.title ?? "");
  const [slug, setSlug] = useState(job?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(job));
  const [status, setStatus] = useState<(typeof JOB_STATUSES)[number]>(job?.status ?? "draft");
  const [body, setBody] = useState(job?.descriptionMd ?? "");
  const [preview, setPreview] = useState(false);
  const f = state?.fields ?? {};

  const err = (name: string) => (f[name] ? <span className="field-error">{f[name]}</span> : null);

  return (
    // onSubmit (not action=) so React doesn't reset the fields after a failed save.
    <form
      className="admin-panel form-grid"
      style={{ marginTop: 20 }}
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => action(data));
      }}
    >
      <input type="hidden" name="originalSlug" value={job?.slug ?? ""} />
      {state?.message ? (
        <p className={state.ok ? "admin-flash ok" : "admin-flash err"} role={state.ok ? "status" : "alert"} style={{ margin: 0 }}>
          {state.message}
        </p>
      ) : null}

      <div className="field">
        <label htmlFor="job-title">Title</label>
        <input
          id="job-title"
          name="title"
          required
          maxLength={120}
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (!slugTouched) setSlug(slugify(e.target.value));
          }}
        />
        {err("title")}
      </div>

      <div className="two-col-lists" style={{ gap: 16 }}>
        <div className="field">
          <label htmlFor="job-slug">URL slug</label>
          <input
            id="job-slug"
            name="slug"
            required
            maxLength={80}
            value={slug}
            readOnly={Boolean(job)}
            onChange={(e) => {
              setSlugTouched(true);
              setSlug(e.target.value.toLowerCase());
            }}
          />
          <span className="mono-label field-hint">/careers/{slug || "…"}{job ? " · fixed after creation" : ""}</span>
          {err("slug")}
        </div>
        <div className="field">
          <label htmlFor="job-code">Code (optional)</label>
          <input id="job-code" name="code" maxLength={20} placeholder="ENG-04" defaultValue={job?.code ?? ""} />
          {err("code")}
        </div>
      </div>

      <div className="two-col-lists" style={{ gap: 16 }}>
        <div className="field">
          <label htmlFor="job-department">Area</label>
          <select id="job-department" name="department" defaultValue={job?.department ?? "Engineering"}>
            {JOB_DEPARTMENTS.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
          {err("department")}
        </div>
        <div className="field">
          <label htmlFor="job-type">Type</label>
          <select id="job-type" name="employmentType" defaultValue={job?.employmentType ?? "Full-time"}>
            {JOB_TYPES.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
          {err("employmentType")}
        </div>
        <div className="field">
          <label htmlFor="job-location">Location</label>
          <input id="job-location" name="location" required maxLength={80} defaultValue={job?.location ?? "Janakpur / Hybrid"} />
          {err("location")}
        </div>
      </div>

      <div className="field">
        <label htmlFor="job-summary">Summary (shown in the Careers list)</label>
        <textarea id="job-summary" name="summary" rows={2} required maxLength={300} defaultValue={job?.summary ?? ""} />
        {err("summary")}
      </div>

      <div className="field">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
          <label htmlFor="job-body" style={{ margin: 0 }}>
            Description (Markdown)
          </label>
          <div className="auth-tabs" role="tablist" style={{ margin: 0, width: 200 }}>
            <button type="button" role="tab" aria-selected={!preview} className={preview ? "auth-tab" : "auth-tab active"} onClick={() => setPreview(false)} style={{ padding: 7 }}>
              Write
            </button>
            <button type="button" role="tab" aria-selected={preview} className={preview ? "auth-tab active" : "auth-tab"} onClick={() => setPreview(true)} style={{ padding: 7 }}>
              Preview
            </button>
          </div>
        </div>
        <textarea
          id="job-body"
          name="descriptionMd"
          rows={16}
          maxLength={20000}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          hidden={preview}
          style={{ marginTop: 8, fontFamily: "var(--font-mono)", fontSize: 13.5, lineHeight: 1.6 }}
        />
        {preview ? (
          <div className="article-prose" style={{ marginTop: 8, border: "1px solid var(--border)", borderRadius: 12, padding: "8px 20px 20px", minHeight: 200 }}>
            {body.trim() ? <ArticleBody markdown={body} /> : <p style={{ color: "var(--neutral)" }}>Nothing to preview yet.</p>}
          </div>
        ) : (
          <span className="mono-label field-hint">## Heading · - bullet · 1. numbered · **bold** · [link](https://…) · &gt; callout</span>
        )}
        {err("descriptionMd")}
      </div>

      <div className="two-col-lists" style={{ gap: 16 }}>
        <div className="field">
          <label htmlFor="job-status">Status</label>
          <select id="job-status" name="status" value={status} onChange={(e) => setStatus(e.target.value as typeof status)}>
            {JOB_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s[0].toUpperCase() + s.slice(1)}
              </option>
            ))}
          </select>
          <span className="mono-label field-hint">{STATUS_HELP[status]}</span>
          {err("status")}
        </div>
        <div className="field">
          <label htmlFor="job-closes">Closes on (optional)</label>
          <input id="job-closes" name="closesAt" type="date" defaultValue={job?.closesAt ? dateToClosingDay(new Date(job.closesAt)) : ""} />
          <span className="mono-label field-hint">Hidden after this day (Nepal time).</span>
          {err("closesAt")}
        </div>
      </div>

      <div>
        <button type="submit" className="btn btn-crimson" disabled={pending}>
          {pending ? "Saving…" : job ? "Save changes" : "Create job"}
        </button>
      </div>
    </form>
  );
}
