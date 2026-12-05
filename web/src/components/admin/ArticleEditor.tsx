"use client";

import { startTransition, useActionState, useState } from "react";
import { ArticleBody } from "@/components/sections/ArticleBody";
import { saveArticle, type FormState } from "@/app/admin/actions";
import { readingMinutes } from "@/lib/admin/article-schema";
import { slugify } from "@/lib/admin/job-schema";
import type { StoredArticle } from "@/lib/cms/articles";
import { enquiryTypes } from "@/lib/data/contact";

// Create / edit an Insights article (docs/PRD.md §5.5). Body in the site's
// Markdown dialect (lib/markdown.ts), with a live preview.

type Source = "code" | "override" | "stored";

export function ArticleEditor({ article, source }: { article: StoredArticle | null; source: Source }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveArticle, null);
  const isNew = article === null;
  const [title, setTitle] = useState(article?.title ?? "");
  const [slug, setSlug] = useState(article?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [body, setBody] = useState(article?.bodyMd ?? "");
  const [minutes, setMinutes] = useState(String(article?.readMinutes ?? 3));
  const [preview, setPreview] = useState(false);
  const f = state?.fields ?? {};
  const err = (name: string) => (f[name] ? <span className="field-error">{f[name]}</span> : null);
  const mode = isNew ? "new" : source === "code" ? "override" : "edit";

  const stageSelect = (name: string, value: string | null | undefined) => (
    <select id={`art-${name}`} name={name} defaultValue={value ?? ""}>
      <option value="">General enquiry (no type)</option>
      {enquiryTypes.map((t) => (
        <option key={t.value} value={t.value}>
          {t.label}
        </option>
      ))}
    </select>
  );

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
      <input type="hidden" name="mode" value={mode} />
      <input type="hidden" name="originalSlug" value={article?.slug ?? ""} />
      {state?.message ? (
        <p className={state.ok ? "admin-flash ok" : "admin-flash err"} role={state.ok ? "status" : "alert"} style={{ margin: 0 }}>
          {state.message}
        </p>
      ) : null}

      <div className="field">
        <label htmlFor="art-title">Title</label>
        <input
          id="art-title"
          name="title"
          maxLength={160}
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
          <label htmlFor="art-slug">URL slug</label>
          <input
            id="art-slug"
            name="slug"
            maxLength={100}
            value={slug}
            readOnly={!isNew}
            onChange={(e) => {
              setSlugTouched(true);
              setSlug(e.target.value.toLowerCase());
            }}
          />
          <span className="mono-label field-hint">/insights/{slug || "…"}{isNew ? "" : " · fixed"}</span>
          {err("slug")}
        </div>
        <div className="field">
          <label htmlFor="art-category">Category</label>
          <input id="art-category" name="category" maxLength={40} defaultValue={article?.category ?? ""} placeholder="Architecture" />
          {err("category")}
        </div>
      </div>

      <div className="field">
        <label htmlFor="art-summary">Summary (cards and lists, about 40–60 words)</label>
        <textarea id="art-summary" name="summary" rows={3} maxLength={400} defaultValue={article?.summary ?? ""} />
        {err("summary")}
      </div>
      <div className="field">
        <label htmlFor="art-lead">Lead (intro under the title; optional, defaults to the summary)</label>
        <textarea id="art-lead" name="lead" rows={2} maxLength={600} defaultValue={article?.lead ?? ""} />
        {err("lead")}
      </div>

      <div className="two-col-lists" style={{ gap: 16 }}>
        <div className="field">
          <label htmlFor="art-takeawayLabel">Takeaway label (optional)</label>
          <input id="art-takeawayLabel" name="takeawayLabel" maxLength={40} defaultValue={article?.takeawayLabel ?? ""} placeholder="Key Takeaway" />
          {err("takeawayLabel")}
        </div>
        <div className="field">
          <label htmlFor="art-photo">Header photo: Unsplash id (optional)</label>
          <input id="art-photo" name="photo" maxLength={80} defaultValue={article?.photo ?? ""} placeholder="1503387762-592deb58ef4e" />
          {err("photo")}
        </div>
      </div>
      <div className="field">
        <label htmlFor="art-keyTakeaways">Key takeaways (one per line, up to 6)</label>
        <textarea id="art-keyTakeaways" name="keyTakeaways" rows={3} defaultValue={(article?.keyTakeaways ?? []).join("\n")} />
        {err("keyTakeaways")}
      </div>

      <div className="field">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
          <label htmlFor="art-body" style={{ margin: 0 }}>
            Body (Markdown)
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
          id="art-body"
          name="bodyMd"
          rows={22}
          maxLength={60000}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          hidden={preview}
          style={{ marginTop: 8, fontFamily: "var(--font-mono)", fontSize: 13.5, lineHeight: 1.6 }}
        />
        {preview ? (
          <div className="article-prose" style={{ marginTop: 8, border: "1px solid var(--border)", borderRadius: 12, padding: "8px 24px 24px", minHeight: 300 }}>
            {body.trim() ? <ArticleBody markdown={body} /> : <p style={{ color: "var(--neutral)" }}>Nothing to preview yet.</p>}
          </div>
        ) : (
          <span className="mono-label field-hint">## Heading · ### Subheading · - bullet · 1. numbered · **bold** · [link](/path) · &gt; callout</span>
        )}
        {err("bodyMd")}
      </div>

      <div className="two-col-lists" style={{ gap: 16 }}>
        <div className="field">
          <label htmlFor="art-readMinutes">Reading time (minutes)</label>
          <div style={{ display: "flex", gap: 8 }}>
            <input id="art-readMinutes" name="readMinutes" type="number" min={1} max={90} value={minutes} onChange={(e) => setMinutes(e.target.value)} style={{ maxWidth: 110 }} />
            <button type="button" className="btn-outline" onClick={() => setMinutes(String(readingMinutes(body)))}>
              Estimate
            </button>
          </div>
          {err("readMinutes")}
        </div>
        <div className="field">
          <label htmlFor="art-publishedAt">Date shown</label>
          <input id="art-publishedAt" name="publishedAt" type="date" defaultValue={article?.publishedAt ?? new Date().toISOString().slice(0, 10)} />
          {err("publishedAt")}
        </div>
        <div className="field">
          <label htmlFor="art-status">Status</label>
          <select id="art-status" name="status" defaultValue={article && source !== "code" ? article.status : "draft"}>
            <option value="draft">Draft</option>
            <option value="published">Published</option>
          </select>
          {err("status")}
        </div>
      </div>

      <details>
        <summary className="mono-label" style={{ cursor: "pointer" }}>
          Buttons and browser-tab title (optional)
        </summary>
        <div className="form-grid" style={{ marginTop: 14 }}>
          <div className="field">
            <label htmlFor="art-metaTitle">Browser-tab title (if the title is too long for search results)</label>
            <input id="art-metaTitle" name="metaTitle" maxLength={70} defaultValue={article?.metaTitle ?? ""} />
            {err("metaTitle")}
          </div>
          <div className="two-col-lists" style={{ gap: 16 }}>
            <div className="field">
              <label htmlFor="art-inlineCtaLabel">Button after the article</label>
              <input id="art-inlineCtaLabel" name="inlineCtaLabel" maxLength={60} defaultValue={article?.inlineCta?.label ?? ""} placeholder="Discuss your project" />
              {err("inlineCtaLabel")}
            </div>
            <div className="field">
              <label htmlFor="art-inlineCtaStage">It opens the contact form as</label>
              {stageSelect("inlineCtaStage", article?.inlineCta?.stage)}
              {err("inlineCtaStage")}
            </div>
          </div>
          <div className="two-col-lists" style={{ gap: 16 }}>
            <div className="field">
              <label htmlFor="art-closingCtaLabel">Closing block button</label>
              <input id="art-closingCtaLabel" name="closingCtaLabel" maxLength={60} defaultValue={article?.closingCta?.label ?? ""} placeholder="Tell us what you are building" />
              {err("closingCtaLabel")}
            </div>
            <div className="field">
              <label htmlFor="art-closingCtaStage">It opens the contact form as</label>
              {stageSelect("closingCtaStage", article?.closingCta?.stage)}
              {err("closingCtaStage")}
            </div>
          </div>
        </div>
      </details>

      <div>
        <button type="submit" className="btn btn-crimson" disabled={pending}>
          {pending ? "Saving…" : isNew ? "Create article" : "Save"}
        </button>
      </div>
    </form>
  );
}
