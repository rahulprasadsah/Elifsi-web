// The prototype's three roles, in the shape of the Firestore `jobs` collection
// (docs/DATA-MODEL.md). `npm run seed-jobs` imports them into Firestore; the
// site reads Firestore, not this file. Imported as **open** (the founder's call,
// 2026-12-05) so /careers keeps its roles until the Phase 4 admin panel exists.
//
// descriptionMd: DRAFTS written from the prototype summaries, waiting for the
// founder's review. No invented benefits, salaries or perks.

export type JobStatus = "draft" | "open" | "closed";

export type Job = {
  // ISO strings (Firestore timestamps converted on the server); null when unset.
  openedAt?: string | null;
  closesAt?: string | null;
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
    descriptionMd: `You'll build web applications end to end at Elifsi: the interface, the API behind it, the data model and the deployment. Our clients range from individual founders to SMBs, agencies, enterprises and government teams, so the work is varied.

## What you'll do
- Build features across the stack with TypeScript, React, Next.js and Node.js.
- Design REST or GraphQL APIs and PostgreSQL data models that stay maintainable as products grow.
- Own what you ship: testing, deployment, monitoring and fixing it when something breaks.
- Work directly with designers and the client's team, and explain technical trade-offs in plain language.

## What we look for
- Real software you've built and shipped, at work or on your own.
- Solid TypeScript or JavaScript, and comfort working on both front end and back end.
- Good habits with version control, code review and writing things down.
- Curiosity about how systems fail, and the patience to debug them properly.

## How we hire
1. **Portfolio and code review.** Share your GitHub, shipped apps or design work; we look at real craft before any call.
2. **Technical walkthrough.** A focused conversation about architecture, debugging and trade-offs. No trivia puzzles.
3. **Practical collaboration.** A realistic exercise, then a clear offer and onboarding plan.
`,
    status: "open",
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
    descriptionMd: `You'll design the AI and automation parts of the products Elifsi builds: retrieval pipelines, assistants that call real tools, and the background workflows that replace manual operations. The goal is always software that behaves reliably in production, not a demo.

## What you'll do
- Build retrieval pipelines and structured tool-calling workflows on top of large language models.
- Turn manual, spreadsheet-driven processes into dependable automations with proper error handling and logging.
- Integrate AI features into client platforms through clean APIs.
- Measure quality with evaluations and real usage, and improve it step by step.

## What we look for
- Strong programming skills in Python or TypeScript, and experience building backend services.
- Hands-on work with LLM APIs, embeddings or automation tools, shown in projects you can talk through.
- A careful approach to reliability: retries, validation, and knowing when not to trust a model's output.
- Clear writing, so the people using your systems understand what they do.

## How we hire
1. **Portfolio and code review.** Share your GitHub, shipped apps or design work; we look at real craft before any call.
2. **Technical walkthrough.** A focused conversation about architecture, debugging and trade-offs. No trivia puzzles.
3. **Practical collaboration.** A realistic exercise, then a clear offer and onboarding plan.
`,
    status: "open",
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
    descriptionMd: `You'll design the products Elifsi builds, from first flows to the detailed interface that engineers implement. You'll work closely with our full-stack engineers, so your designs ship as you intended them.

## What you'll do
- Shape user flows, wireframes and responsive prototypes for web and mobile products.
- Build and maintain restrained, consistent design systems.
- Design accessible interfaces: contrast, keyboard use, readable type and clear states.
- Prepare clean handoff for engineers and review the built result with them.

## What we look for
- A portfolio of real product work, with the reasoning behind your decisions.
- Strong skills in Figma or a similar tool, and a working understanding of HTML and CSS.
- Attention to detail across breakpoints, empty states and error states.
- Comfort presenting your work to clients and taking feedback.

## How we hire
1. **Portfolio and code review.** Share your GitHub, shipped apps or design work; we look at real craft before any call.
2. **Technical walkthrough.** A focused conversation about architecture, debugging and trade-offs. No trivia puzzles.
3. **Practical collaboration.** A realistic exercise, then a clear offer and onboarding plan.
`,
    status: "open",
  },
];
