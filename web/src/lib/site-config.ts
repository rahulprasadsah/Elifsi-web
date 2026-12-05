// Company facts used across the site (metadata, footer, structured data).
export const siteConfig = {
  name: "Elifsi Technologies",
  legalName: "Elifsi Technologies Private Limited",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://elifsi.com.np",
  email: "contact@elifsi.com.np",
  careersEmail: "careers@elifsi.com.np",
  location: "Janakpur, Nepal",
  tagline: "Building Software. Creating Possibilities.",
  title: "Elifsi Technologies — Custom Software, AI Systems & Automation",
  description:
    "Digital products, AI systems, automation, and custom coding built in-house for individuals, startups, SMBs, agencies, governments, institutions, and enterprises everywhere.",
} as const;
