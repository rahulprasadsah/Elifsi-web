// The prototype's three roles, in the shape of the Firestore `jobs` collection
// (docs/DATA-MODEL.md). Phase 3 imports them into Firestore as **draft**, so
// nothing is public until an admin opens a role.

export type JobStatus = "draft" | "open" | "closed";

export type Job = {
  slug: string;
  title: string;
  code: string;
  department: "Engineering" | "AI Systems" | "Design" | "Operations" | "Other";
  location: string;
  employmentType: "Full-time" | "Part-time" | "Contract" | "Internship";
  summary: string;
  descriptionMd: string;
  status: JobStatus;
};

export const seedJobs: Job[] = [
  {
    slug: "full-stack-developer",
    code: "ENG-01",
    title: "Full-Stack Software Developer",
    department: "Engineering",
    location: "Janakpur / Hybrid",
    employmentType: "Full-time",
    summary:
      "Build end-to-end web applications, REST/GraphQL APIs, and PostgreSQL data models using TypeScript, React, Next.js, and Node.js.",
    descriptionMd: "",
    status: "draft",
  },
  {
    slug: "ai-automation-engineer",
    code: "AI-02",
    title: "AI & Automation Engineer",
    department: "AI Systems",
    location: "Janakpur / Hybrid",
    employmentType: "Full-time",
    summary:
      "Design retrieval pipelines, structured tool-calling workflows, and resilient backend automations for client platforms.",
    descriptionMd: "",
    status: "draft",
  },
  {
    slug: "product-designer",
    code: "DES-03",
    title: "UI / UX Product Designer",
    department: "Design",
    location: "Janakpur / Hybrid",
    employmentType: "Full-time",
    summary:
      "Craft restrained design systems, responsive prototypes, and accessible interfaces ready for direct full-stack engineering handoff.",
    descriptionMd: "",
    status: "draft",
  },
];
