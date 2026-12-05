// Enquiry types for the contact form. The values are the `?stage=` values used
// in links across the site, and the `type` stored with each enquiry (Phase 5).

export const enquiryTypes = [
  { value: "individual", label: "Individual / Custom Coding Idea" },
  { value: "idea", label: "Startup MVP / Product Idea" },
  { value: "design", label: "Designs Ready / Full-Stack Build" },
  { value: "automation", label: "SMB / Enterprise AI & Automation" },
  { value: "agency", label: "Agency / White-Label Engineering" },
  { value: "government", label: "Government / Public Institution" },
  { value: "team", label: "Dedicated Full-Stack Squad" },
  { value: "maintenance", label: "Maintenance & Ongoing Support" },
  { value: "careers", label: "Careers / Developer Role" },
  { value: "evrry", label: "Evrry: Early Access" },
  { value: "evrry-partner", label: "Evrry: Restaurant / Store Partner" },
] as const;

export type EnquiryType = (typeof enquiryTypes)[number]["value"];

export function isEnquiryType(value: string | null | undefined): value is EnquiryType {
  return enquiryTypes.some((t) => t.value === value);
}
