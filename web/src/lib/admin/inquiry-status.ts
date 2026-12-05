import { enquiryTypes } from "@/lib/data/contact";

// Enquiries inbox (docs/PRD.md §5.5). Pure, unit-tested.

export const INQUIRY_STATUSES = ["new", "replied", "archived"] as const;
export type InquiryStatus = (typeof INQUIRY_STATUSES)[number];
export const INQUIRY_STATUS_LABELS: Record<InquiryStatus, string> = { new: "New", replied: "Replied", archived: "Archived" };

export function isInquiryStatus(v: unknown): v is InquiryStatus {
  return typeof v === "string" && (INQUIRY_STATUSES as readonly string[]).includes(v);
}

export function enquiryTypeLabel(type: string): string {
  return enquiryTypes.find((t) => t.value === type)?.label ?? type;
}

export type InquiryRow = {
  id: string;
  type: string;
  name: string;
  email: string;
  company: string | null;
  status: InquiryStatus;
  createdAt: string | null;
  preview: string;
};

export type InquiryFilters = { type?: string; status?: string; q?: string };

/** Archived enquiries are hidden unless asked for, like a mail inbox. */
export function filterInquiries(rows: InquiryRow[], f: InquiryFilters): InquiryRow[] {
  const q = f.q?.trim().toLowerCase();
  return rows.filter((r) => {
    if (f.type && r.type !== f.type) return false;
    if (f.status ? r.status !== f.status : r.status === "archived") return false;
    if (q && ![r.name, r.email, r.company ?? ""].some((v) => v.toLowerCase().includes(q))) return false;
    return true;
  });
}

/** mailto: link to reply, with a subject, safe against header injection. */
export function replyMailto(email: string, type: string): string {
  const subject = `Re: your enquiry to Elifsi Technologies (${enquiryTypeLabel(type)})`;
  return `mailto:${encodeURIComponent(email).replace(/%40/g, "@")}?subject=${encodeURIComponent(subject)}`;
}
