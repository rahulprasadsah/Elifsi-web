// The 8-step delivery method: /process (full list) and the homepage Method rail (short text).

export type ProcessStep = { title: string; short: string; summary: string; meta: string };

export const processSteps: ProcessStep[] = [
  { title: "Discover", short: "Map bottlenecks & users", summary: "We learn the business bottleneck, user roles, and constraints before any screen or line of code is proposed.", meta: "Problem brief" },
  { title: "Define", short: "Lock scope & milestones", summary: "We turn your goals into concrete scope, acceptance criteria, and milestone priorities so budget stays predictable.", meta: "Scope & Spec" },
  { title: "Architect", short: "Schemas & API boundaries", summary: "We design relational schemas, API boundaries, authentication rules, and AI/automation integration points upfront.", meta: "System blueprint" },
  { title: "Prototype", short: "Validate UI/UX flows", summary: "We shape the interface hierarchy and user flows early so stakeholders verify usability before full engineering begins.", meta: "UI/UX validation" },
  { title: "Engineer", short: "Weekly staging sprints", summary: "Our full-stack developers build frontend, backend APIs, database migrations, and AI workflows in weekly sprints.", meta: "Weekly staging" },
  { title: "Verify", short: "Tests & security QA", summary: "We run automated tests, security-header checks, responsive browser QA, and performance profiling before release.", meta: "QA & Hardening" },
  { title: "Launch & SEO", short: "Deploy + 100% IP handoff", summary: "We ship to production with clean metadata, XML sitemaps, structured JSON-LD schemas, and Core Web Vitals optimization.", meta: "Production + IP" },
  { title: "Maintain & Scale", short: "SLA uptime & upgrades", summary: "We provide ongoing uptime monitoring, security patching, dependency upgrades, and iterative feature expansion.", meta: "Post-launch SLA" },
];
