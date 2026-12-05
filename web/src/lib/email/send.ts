import "server-only";

import { Resend } from "resend";

// Resend client and addresses (docs/DEPLOYMENT.md §4). From IECHM's lib/resend.ts + lib/email.ts.

export function isEmailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY);
}

export function fromAddress(): string {
  return process.env.RESEND_FROM || "Elifsi Technologies <noreply@elifsi.com.np>";
}

/** Elifsi's inbox for notifications (applications, enquiries). */
export function notifyAddress(): string {
  return process.env.RESEND_NOTIFY_EMAIL || "contact@elifsi.com.np";
}

export type EmailMessage = { to: string; subject: string; html: string; text: string; replyTo?: string };

/** Send one email. Resend reports API failures in `error` rather than throwing; surface both the same way. */
export async function sendEmail(message: EmailMessage): Promise<void> {
  // End-to-end test builds: log instead of sending, so tests never email anyone.
  if (process.env.EMAIL_DISABLED === "1") {
    console.info("[email] disabled; would send %s to %s", JSON.stringify(message.subject), message.to);
    return;
  }
  if (!process.env.RESEND_API_KEY) throw new Error("RESEND_API_KEY is not set.");
  const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send({ from: fromAddress(), ...message });
  if (error) throw new Error(error.message);
}
