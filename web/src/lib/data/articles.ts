// Code-written Insights articles (defaults). From Phase 4, a Firestore
// `articles/{slug}` document with the same slug overrides one (docs/DATA-MODEL.md).
// Bodies were extracted from the prototype's insight-*.html pages.
import type { PageCta } from "./page-blocks";

export type Article = {
  slug: string;
  category: string;
  readMinutes: number;
  title: string;
  /** Full browser-tab title (used as is, no suffix added) when `title` is too long for search results. */
  metaTitle?: string;
  /** Short summary for cards and lists (homepage "Engineering Notes"). */
  summary: string;
  /** Intro paragraph under the title on the article page. Falls back to `summary`. */
  lead?: string;
  /** Unsplash photo id for the header. */
  photo?: string;
  /** Sidebar label above the takeaways, e.g. "Key Takeaway". */
  takeawayLabel?: string;
  keyTakeaways: string[];
  /** Article body in the dialect described in lib/markdown.ts. */
  bodyMd: string;
  /** Button at the end of the article body. */
  inlineCta?: PageCta;
  /** Button in the closing "Tell us what you need built." block. */
  closingCta?: PageCta;
  /** ISO date (YYYY-MM-DD). */
  publishedAt: string;
};

/** Kept for the homepage cards, which only need the summary fields. */
export type ArticleSummary = Pick<Article, "slug" | "category" | "readMinutes" | "title" | "summary">;

export const codeArticles: Article[] = [
  {
    slug: "single-team-ownership",
    metaTitle: "Why Single-Team Full-Stack Ownership Prevents Technical Debt — Elifsi",
    category: "Architecture",
    readMinutes: 4,
    title: "Why single-team full-stack ownership prevents post-launch technical debt",
    summary:
      "Why splitting UI, backend, and database schemas across disconnected freelancers creates hidden launch debt.",
    lead: "When UI design, frontend code, backend APIs, and database schemas are split across unrelated contractors, every handoff introduces hidden assumptions that break at launch.",
    photo: "1503387762-592deb58ef4e",
    takeawayLabel: "Key Takeaway",
    keyTakeaways: [
      'Most "slow" software rewrites happen not because a framework aged out, but because early interface decisions were made without database or permission constraints in the room.',
    ],
    bodyMd:
      "## Where fragmented builds break\n\nA common failure pattern in early-stage software starts innocently: a founder hires a freelance UI designer to produce static mockups, hands those screens to a frontend contractor, and hires a separate backend developer to wire up an API afterward. On paper, dividing labor looks efficient. In production, it creates three immediate problems.\n\nFirst, screens get designed around ideal happy-path data rather than real latency, pagination, permission boundaries, or partial failure states. When the backend engineer later points out that a dashboard card requires aggregating six relational tables on every page load, the team either ships a sluggish query or strips out half the design under deadline pressure.\n\n> Every unowned boundary between design, frontend, backend, and deployment turns into an expensive surprise during launch week.\n\n## What full-stack accountability looks like in practice\n\nAt Elifsi, UI/UX designers and full-stack software developers work together from week one inside the same repository and sprint cadence. Before any interface enters full build, the engineers responsible for shipping it verify four fundamentals:\n\n- **Data model alignment:** Every list, filter, and report in the UI maps directly to indexed database queries without N+1 bottlenecks.\n- **End-to-end type safety:** Shared TypeScript contracts between database queries, API routes, and client components catch breaking changes at compile time rather than in customer browsers.\n- **Failure and empty states designed upfront:** Loading states, rate limits, validation errors, and offline fallbacks are engineered alongside the primary workflow.\n- **Maintainability beyond v1:** Clean folder boundaries, automated tests, and documented environment configuration ensure future developers or internal hires can extend the product safely.\n\n## Why maintenance belongs in the same team\n\nShipping v1 is only half the work. Once real users arrive, dependencies require security updates, search indexes drift, and edge-case bugs surface. Keeping architecture, engineering, and post-launch maintenance under one accountable team means fixes resolve root causes rather than stacking workarounds.",
    inlineCta: {
      label: "Discuss your architecture",
      stage: "idea",
    },
    closingCta: {
      label: "Discuss your system architecture",
      stage: "idea",
    },
    publishedAt: "2026-10-12",
  },
  {
    slug: "reliable-ai-copilots",
    metaTitle: "Designing Reliable AI Copilots With Access Boundaries — Elifsi",
    category: "AI Systems",
    readMinutes: 5,
    title: "Designing reliable AI copilots with strict grounding and access boundaries",
    summary: "Pre-retrieval authorization, hybrid search, and typed tool execution in production apps.",
    lead: "Connecting a language model to a chat box takes an afternoon. Making an AI system safe, accurate, and permission-aware inside real company operations requires disciplined systems engineering.",
    photo: "1563986768494-4dee2763ff3f",
    takeawayLabel: "Core Rule",
    keyTakeaways: [
      "Never enforce security or business logic inside a system prompt. Permissions and schema validation belong in deterministic application code.",
    ],
    bodyMd:
      "## Why AI demos fail in production\n\nMost AI prototypes break when they leave a founder's laptop for three predictable reasons: unverified retrieval (the model receives stale or irrelevant chunks), missing authorization checks (an employee sees financial or HR documents outside their role), and free-form text outputs where downstream software expects structured data.\n\n## Four engineering safeguards we build by default\n\n- **Pre-retrieval authorization:** Every database query or vector similarity search filters by tenant ID and user role before any snippet reaches the language model.\n- **Hybrid search over pure embeddings:** Combining dense vector similarity with exact keyword/SKU matching ensures product codes, invoice numbers, and proper names are retrieved accurately.\n- **Typed tool schemas:** When an AI assistant triggers an action—creating a support ticket, drafting a quote, or querying order status—inputs are validated against strict schemas with human confirmation on write actions.\n- **Automated evaluation sets:** Before updating prompts or switching models, we run regression checks against real domain test cases rather than guessing from one or two manual chats.\n\n> Treat AI components like untrusted external inputs: validate every argument, enforce permissions in code, and log every tool invocation for auditability.",
    inlineCta: {
      label: "Scope a production AI system",
      stage: "automation",
    },
    closingCta: {
      label: "Plan a private AI system",
      stage: "automation",
    },
    publishedAt: "2026-10-18",
  },
  {
    slug: "replacing-spreadsheet-operations",
    metaTitle: "Replacing Manual Spreadsheet Operations With Internal Portals — Elifsi",
    category: "Automation",
    readMinutes: 4,
    title: "Replacing manual spreadsheet operations with event-driven internal portals",
    summary: "Replacing brittle tabs with normalized PostgreSQL state and idempotent webhook queues.",
    lead: "Spreadsheets are flexible for ten records a week. At a hundred records a day, manual copy-pasting across tabs, email, and billing tools becomes your largest hidden operational cost.",
    photo: "1454165804606-c3d57bc86b40",
    takeawayLabel: "When to Upgrade",
    keyTakeaways: [
      "If two or more team members spend daily hours reconciling statuses between sheets, CRMs, and invoices, custom automation pays back quickly.",
    ],
    bodyMd:
      "## The limits of spreadsheets and fragile zaps\n\nAs SMBs and operations teams grow, someone usually stitches together shared spreadsheets with ad-hoc webhook automations. That works until an API rate limit drops a webhook, two staff edit the same row concurrently, or a broken formula corrupts monthly billing totals without anyone noticing for weeks.\n\n## What an event-driven internal portal changes\n\n- **Single source of truth:** Orders, approvals, inventory, and client records live in a normalized database with strict validation rules—not free-text spreadsheet cells.\n- **Role-specific views:** Operations, finance, and leadership see only the queues and metrics relevant to their job without breaking shared formulas.\n- **Idempotent background syncs:** Payment webhooks, PDF invoice generation, and CRM updates run in retry-safe queues with full audit logs when an external service is temporarily unreachable.\n\n> Good operational software removes repetitive data entry completely so your staff handles exceptions rather than routine copying.",
    inlineCta: {
      label: "Automate an operational workflow",
      stage: "automation",
    },
    closingCta: {
      label: "Automate your workflows",
      stage: "automation",
    },
    publishedAt: "2026-10-25",
  },
  {
    slug: "structured-data-and-web-vitals",
    metaTitle: "Shipping Web Apps With Structured Data & Fast Core Web Vitals — Elifsi",
    category: "Performance & SEO",
    readMinutes: 4,
    title: "Shipping web applications with structured data and fast Core Web Vitals",
    summary: "Why server-rendered HTML, canonical intent pages, and JSON-LD belong in Sprint 1.",
    lead: "Too many web applications treat SEO as an afterthought—shipping client-only bundles behind blocking loaders with thin pages and missing metadata. Technical SEO belongs in the initial architecture.",
    photo: "1460925895917-afdab827c52f",
    takeawayLabel: "Search & AI Ready",
    keyTakeaways: [
      "Clean server-rendered HTML, structured JSON-LD, and fast LCP help both Google Search and AI search assistants understand your product accurately.",
    ],
    bodyMd:
      "## Why heavy visual templates lose organic traffic\n\nPrebuilt JavaScript-heavy templates often ship megabytes of unused assets, block first paint behind simulated loading spinners, and cram every topic onto a single URL. Search engines struggle to index thin single-page wrappers, and users leave before the hero finishes painting.\n\n## Our technical SEO checklist on every web build\n\n- **Zero blocking loaders & fast LCP:** Critical headlines, navigation, and hero content render directly from server HTML on first byte.\n- **Dedicated intent-driven pages:** Each core service, partner track, and technical guide lives on its own canonical URL with unique, non-duplicated content.\n- **Strict metadata & JSON-LD schemas:** Titles clamped under 60 characters, descriptions at 150–160 characters, canonical links, `Organization`, `WebSite`, `Service`, `BreadcrumbList`, `FAQPage`, and `Article` structured data.\n- **Crawler & AI search hygiene:** Dynamic `sitemap.xml`, clean `robots.txt` rules blocking private routes while welcoming search and AI crawlers, plus `/llms.txt` site mapping.\n\n> Search visibility and frontend speed are engineering outcomes, not marketing plugins bolted on before launch day.",
    inlineCta: {
      label: "Build an SEO-first web platform",
      stage: "design",
    },
    closingCta: {
      label: "Launch fast, SEO-ready web apps",
      stage: "design",
    },
    publishedAt: "2026-11-04",
  },
];

export function getArticle(slug: string) {
  return codeArticles.find((a) => a.slug === slug);
}
