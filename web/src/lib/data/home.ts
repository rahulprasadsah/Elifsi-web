// Homepage content (prototype: UI/index.html).
import type { IndexItem } from "@/components/sections/IndexStrip";
import type { Step } from "@/components/sections/StepRail";
import { processSteps } from "./process";

export const heroIndex: IndexItem[] = [
  { label: "01 · ENGINEERING", value: "In-House", caption: "Full-stack developers hired & managed under one roof" },
  { label: "02 · DISCIPLINES", value: "5", caption: "End-to-end layers from UI/UX to SLA maintenance" },
  { label: "03 · PARTNER TRACKS", value: "6", caption: "Solo builders, Startups, SMBs, Agencies, Enterprise & Gov" },
  { label: "04 · CODE & IP", value: "100%", caption: "Direct repository & intellectual property ownership" },
];

export type Discipline = {
  photo: string; // Unsplash photo id (after "photo-")
  kicker: string;
  title: string;
  text: string;
  chips: string[];
  href: string;
};

export const disciplines: Discipline[] = [
  {
    photo: "1551650975-87deedd944c3",
    kicker: "Web & Mobile Apps",
    title: "Full-stack SaaS, portals & mobile.",
    text: "Unified UI flows, clean relational APIs, and fast Core Web Vitals from sprint one.",
    chips: ["Next.js / React", "React Native", "PostgreSQL"],
    href: "/services/web-mobile",
  },
  {
    photo: "1655720828018-edd2daec9349",
    kicker: "AI Systems & Copilots",
    title: "Private intelligence on your data.",
    text: "Grounded retrieval pipelines, role-based access enforcement, and audited tool calls.",
    chips: ["Vector RAG", "Access Policies", "Strict Schemas"],
    href: "/services/ai-systems",
  },
  {
    photo: "1504868584819-f8e8b4b6d7e3",
    kicker: "Workflow Automation",
    title: "Kill spreadsheets. Sync every tool.",
    text: "Idempotent CRM/ERP syncs, payment ledgers, webhooks, and live ops dashboards.",
    chips: ["Event Queues", "Billing Sync", "Audit Logs"],
    href: "/services/automation",
  },
  {
    photo: "1519389950473-47ba0277781c",
    kicker: "Full-Stack Squads",
    title: "In-house engineers. Zero handoff gaps.",
    text: "Weekly staging drops committed directly to your repo with 100% IP transfer.",
    chips: ["In-House Team", "Weekly Staging", "100% Git IP"],
    href: "/services/squads",
  },
  {
    photo: "1544197150-b99a580bb7a8",
    kicker: "Maintenance & Support",
    title: "Reliable uptime after day one.",
    text: "Proactive telemetry, security patching, dependency upgrades, and iterative releases.",
    chips: ["24/7 Monitoring", "Security SLAs", "Zero-Downtime"],
    href: "/services/maintenance",
  },
];

export const stageCards = [
  { stage: "idea", title: "I have a product idea", text: "Clear problem and target users. We scope the architecture and build your v1 MVP cleanly.", cta: "Start with discovery" },
  { stage: "design", title: "I have designs or specs", text: "Turn Figma files or technical briefs into tested full-stack web & mobile applications.", cta: "Scope engineering" },
  { stage: "automation", title: "I want AI & automation", text: "Eliminate manual spreadsheets and deploy permission-safe AI pipelines on your data.", cta: "Automate workflows" },
  { stage: "team", title: "I need full-stack capacity", text: "Add an in-house Elifsi squad delivering tested software in weekly staging sprints.", cta: "Build your squad" },
];

export type AudienceTile = {
  href: string;
  photo: string;
  kicker: string;
  title: string;
  text: string;
  variant?: "wide" | "dark";
};

export const audienceTiles: AudienceTile[] = [
  { href: "/who-we-build-for/startups", photo: "1552664730-d307ca884978", kicker: "01 · Startups & Founders", title: "Ship v1 without throwaway code.", text: "Tight MVP scopes, clean schemas, 100% source-code IP. View track →", variant: "wide" },
  { href: "/who-we-build-for/enterprise", photo: "1486406146926-c627a92ad1ab", kicker: "02 · Enterprise & AI", title: "Private intelligence. Audited access.", text: "Legacy modernization and permission-safe copilots. View track →", variant: "dark" },
  { href: "/who-we-build-for/individuals", photo: "1498050108023-c5249f4df085", kicker: "03 · Individual Builders", title: "Custom tools & scripts.", text: "Bring any coding idea—leave with a repo you own outright →" },
  { href: "/who-we-build-for/smbs", photo: "1556745757-8d76bdb6984b", kicker: "04 · SMBs & Teams", title: "End spreadsheet chaos.", text: "Custom portals, billing syncs, and internal consoles →" },
  { href: "/who-we-build-for/agencies", photo: "1561070791-2526d30994b5", kicker: "05 · Agencies & Partners", title: "White-label engineering.", text: "Confidential pixel buildouts behind your studio brand →" },
  { href: "/who-we-build-for/governments", photo: "1507842217343-583bb7270b66", kicker: "06 · Governments & Institutions", title: "Accessible public portals.", text: "Multilingual civic platforms, universities & civic systems →" },
];

export const methodSteps: Step[] = processSteps.map((s) => ({ title: s.title, text: s.short }));
