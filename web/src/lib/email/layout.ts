import { escapeHtml } from "./escape-html";

// Shared HTML for Elifsi's emails: a plain white card with the crimson accent,
// table-based so it renders in old mail apps. Visitor text must go through
// escapeHtml() / textRow(); nothing they typed is ever inserted as HTML.

const INK = "#1d1d1f";
const MUTED = "#6e6e73";
const ACCENT = "#f51f3d";
const BORDER = "#e5e5ea";

// A short run of letters and name punctuation, with nothing mail apps would turn into a link (from IECHM).
const PLAIN_NAME_RE = /^(?!.*(?:www\.|\p{L}\.\p{L}{2}))[\p{L}\p{M} .'’-]{1,60}$/iu;

/** The name to greet someone by: their name if it is plainly a name, else "there". Plain text, not escaped. */
export function greetingName(name: string): string {
  const first = name.trim().split(/\s+/)[0] ?? "";
  return PLAIN_NAME_RE.test(first) ? first : "there";
}

/** A mailto: URL that can't carry extra headers such as ?subject= or &bcc=. Safe inside an attribute. */
export function mailtoHref(email: string): string {
  return escapeHtml(`mailto:${encodeURIComponent(email).replace(/%40/g, "@")}`);
}

/** One label/value row; `html` must be markup we built. */
export function htmlRow(label: string, html: string): string {
  return `<tr><td style="padding:5px 14px 5px 0;color:${MUTED};white-space:nowrap;vertical-align:top;font-size:13px">${escapeHtml(label)}</td><td style="padding:5px 0;color:${INK}">${html}</td></tr>`;
}

/** A row for visitor input: always text, line breaks kept. Empty values are skipped. */
export function textRow(label: string, value?: string | null): string {
  if (!value) return "";
  return htmlRow(label, escapeHtml(value).replace(/\r?\n/g, "<br>"));
}

/** A link row, only for values already validated as https:// URLs. */
export function linkRow(label: string, url?: string | null): string {
  if (!url) return "";
  const safe = escapeHtml(url);
  return htmlRow(label, `<a href="${safe}" style="color:${ACCENT}">${safe}</a>`);
}

export function emailLayout({ heading, body, footer }: { heading: string; body: string; footer?: string }): string {
  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f5f5f7;font-family:-apple-system,'Segoe UI',Arial,sans-serif">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#ffffff;border:1px solid ${BORDER};border-radius:16px">
        <tr><td style="padding:24px 32px 0">
          <p style="margin:0;font-size:12px;font-weight:600;letter-spacing:0.12em;text-transform:uppercase;color:${ACCENT}">${escapeHtml(heading)}</p>
        </td></tr>
        <tr><td style="padding:18px 32px 28px;font-size:15px;line-height:1.65;color:${INK}">${body}</td></tr>
        <tr><td style="padding:16px 32px 22px;border-top:1px solid ${BORDER};font-size:12px;color:${MUTED}">
          ${footer ?? `Elifsi Technologies Private Limited · Janakpur, Nepal · <a href="https://elifsi.com.np" style="color:${MUTED}">elifsi.com.np</a>`}
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

export const emailColors = { INK, MUTED, ACCENT, BORDER };
