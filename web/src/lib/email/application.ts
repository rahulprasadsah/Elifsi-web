import { escapeHtml } from "./escape-html";
import { emailColors, emailLayout, greetingName, htmlRow, linkRow, mailtoHref, textRow } from "./layout";

// Emails for a careers application (docs/PRD.md §5.3): a notification to
// Elifsi and a confirmation to the applicant. Pure functions, unit-tested.

export type ApplicationEmailData = {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  jobTitle: string;
  department: string;
  portfolioUrl: string | null;
  message: string;
  cvFileName: string;
  siteUrl: string;
};

/** Subject lines must not carry line breaks or run on (header injection, noise). */
function subjectPart(text: string, max = 80): string {
  const flat = text.replace(/\s+/g, " ").trim();
  return flat.length > max ? `${flat.slice(0, max - 1)}…` : flat;
}

export function applicationNotification(d: ApplicationEmailData) {
  const subject = `New application: ${subjectPart(d.fullName, 60)} — ${subjectPart(d.jobTitle, 60)}`;
  const body = `
    <p style="margin:0 0 18px">A new application arrived through elifsi.com.np. The CV is in the admin panel.</p>
    <table cellpadding="0" cellspacing="0" style="font-size:14px;line-height:1.6;width:100%">
      ${textRow("Name", d.fullName)}
      ${htmlRow("Email", `<a href="${mailtoHref(d.email)}" style="color:${emailColors.ACCENT}">${escapeHtml(d.email)}</a>`)}
      ${textRow("Phone", d.phone)}
      ${textRow("Role", d.jobTitle)}
      ${textRow("Area", d.department)}
      ${linkRow("Portfolio", d.portfolioUrl)}
      ${textRow("CV", d.cvFileName)}
      ${textRow("Message", d.message)}
      ${textRow("Reference", d.id)}
    </table>`;
  const text = [
    "New application through elifsi.com.np",
    "",
    `Name: ${d.fullName}`,
    `Email: ${d.email}`,
    d.phone ? `Phone: ${d.phone}` : null,
    `Role: ${d.jobTitle}`,
    `Area: ${d.department}`,
    d.portfolioUrl ? `Portfolio: ${d.portfolioUrl}` : null,
    `CV: ${d.cvFileName} (in the admin panel)`,
    "",
    d.message,
    "",
    `Reference: ${d.id}`,
  ]
    .filter((l) => l !== null)
    .join("\n");
  return { subject, html: emailLayout({ heading: "New job application", body }), text, replyTo: d.email };
}

export function applicationConfirmation(d: ApplicationEmailData) {
  const name = greetingName(d.fullName);
  const subject = "We've received your application — Elifsi Technologies";
  const body = `
    <p style="margin:0 0 14px">Hi ${escapeHtml(name)},</p>
    <p style="margin:0 0 14px">Thanks for applying for <strong>${escapeHtml(d.jobTitle)}</strong>. Your application and CV reached our hiring team.</p>
    <p style="margin:0 0 14px">We review real work first, so we'll look at your CV and links before getting in touch. If there's a fit, we'll email you to arrange a conversation.</p>
    <p style="margin:0">— The Elifsi team</p>`;
  const text = [
    `Hi ${name},`,
    "",
    `Thanks for applying for ${d.jobTitle}. Your application and CV reached our hiring team.`,
    "",
    "We review real work first, so we'll look at your CV and links before getting in touch. If there's a fit, we'll email you to arrange a conversation.",
    "",
    "— The Elifsi team",
    "",
    `Elifsi Technologies · ${d.siteUrl}`,
  ].join("\n");
  return { subject, html: emailLayout({ heading: "Elifsi Technologies · Careers", body }), text };
}
