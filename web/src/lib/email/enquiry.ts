import { escapeHtml } from "./escape-html";
import { emailColors, emailLayout, htmlRow, mailtoHref, textRow } from "./layout";

// The notification Elifsi gets for a contact / Evrry enquiry. No auto-reply
// goes to the visitor: the form would otherwise let anyone make our domain
// email any address. Pure, unit-tested.

export type EnquiryEmailData = {
  id: string;
  typeLabel: string;
  name: string;
  email: string;
  company: string | null;
  message: string;
  sourcePage: string;
  adminUrl: string;
};

const oneLine = (t: string, max: number) => {
  const flat = t.replace(/\s+/g, " ").trim();
  return flat.length > max ? `${flat.slice(0, max - 1)}…` : flat;
};

export function enquiryNotification(d: EnquiryEmailData) {
  const subject = `New enquiry: ${oneLine(d.typeLabel, 50)} — ${oneLine(d.name, 60)}`;
  const body = `
    <p style="margin:0 0 18px">A new enquiry arrived through elifsi.com.np.</p>
    <table cellpadding="0" cellspacing="0" style="font-size:14px;line-height:1.6;width:100%">
      ${textRow("Type", d.typeLabel)}
      ${textRow("Name", d.name)}
      ${htmlRow("Email", `<a href="${mailtoHref(d.email)}" style="color:${emailColors.ACCENT}">${escapeHtml(d.email)}</a>`)}
      ${textRow("Company", d.company)}
      ${textRow("Sent from", d.sourcePage)}
      ${textRow("Message", d.message)}
    </table>
    <p style="margin:22px 0 0"><a href="${escapeHtml(d.adminUrl)}" style="display:inline-block;background:${emailColors.ACCENT};color:#fff;padding:10px 20px;border-radius:980px;font-size:13px;font-weight:600;text-decoration:none">Open in the admin panel</a></p>
    <p style="margin:14px 0 0;font-size:13px;color:${emailColors.MUTED}">Replying to this email goes straight to ${escapeHtml(d.name)}.</p>`;
  const text = [
    "New enquiry through elifsi.com.np",
    "",
    `Type: ${d.typeLabel}`,
    `Name: ${d.name}`,
    `Email: ${d.email}`,
    d.company ? `Company: ${d.company}` : null,
    `Sent from: ${d.sourcePage}`,
    "",
    d.message,
    "",
    `Admin: ${d.adminUrl}`,
  ]
    .filter((l) => l !== null)
    .join("\n");
  return { subject, html: emailLayout({ heading: "New enquiry", body }), text, replyTo: d.email };
}
