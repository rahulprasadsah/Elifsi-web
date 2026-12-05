// Service pages: /services and /services/[slug] (prototype: UI/services.html, UI/service-*.html).
// Content was extracted from the prototype HTML; edit it here from now on.
import type { FaqBlock, PageCta, SpecBlock } from "./page-blocks";

export type Service = {
  slug: string;
  metaTitle: string;
  /** Breadcrumb and page name */
  name: string;
  headerIdx: string;
  /** Header annotation, also the meta text on the /services list */
  headerLabel: string;
  title: string;
  lead: string;
  /** Unsplash photo id */
  photo: string;
  spec1: SpecBlock;
  spec2: SpecBlock;
  /** Name and summary on /services and in audience "Relevant capabilities" */
  listName: string;
  listSummary: string;
  /** In-page anchor id on /services (kept from the prototype) */
  anchor: string;
  fit: { label: string; text: string };
  faq: FaqBlock;
  cta: PageCta;
};

export const services: Service[] = [
  {
    slug: "web-mobile",
    metaTitle: "Web & Mobile Applications",
    name: "Web & Mobile Apps",
    headerIdx: "02",
    headerLabel: "Design → Launch",
    title: "Web & Mobile Applications",
    lead: "Most software applications slow down or break when UI, API contracts, and database schemas are built by disconnected teams. We design and engineer full-stack web and mobile products as one cohesive system—so your v1 launch scales cleanly into v2.",
    photo: "1551650975-87deedd944c3",
    spec1: {
      label: "Scope",
      heading: "What we do.",
      items: [
        "Architect multi-tenant SaaS backends, role-based permissions, and clean relational schemas in PostgreSQL",
        "Build fast, accessible frontend interfaces in TypeScript, React, and Next.js with zero template bloat",
        "Ship cross-platform iOS and Android apps wired directly to shared APIs and real-time sync",
        "Configure authentication, payment gateways, automated testing, and technical SEO from day one",
      ],
    },
    spec2: {
      label: "Deliverables",
      heading: "What ships to production.",
      items: [
        "Interactive UI/UX flows and tokenized design system",
        "Production TypeScript web and/or mobile codebase",
        "Documented REST/RPC APIs and database migrations",
        "CI/CD deployment pipeline, monitoring, and full Git ownership",
      ],
    },
    listName: "Web & Mobile Apps",
    listSummary:
      "We build SaaS platforms, customer portals, and mobile apps engineered for real-world speed and scale.",
    anchor: "applications",
    fit: {
      label: "Where it fits",
      text: "Interface design, API structure, and database indexing happen in the same conversation—so you never rebuild your core application six months after launch.",
    },
    faq: {
      label: "Common questions",
      heading: "Before we scope your app.",
      items: [
        {
          q: "Do I need finished Figma designs before talking to Elifsi?",
          a: "No. Founders often arrive with a rough workflow, a competitor reference, or a business bottleneck. Our product designers and full-stack engineers shape that into clear screens and system architecture first.",
        },
        {
          q: "Who owns the source code and cloud accounts?",
          a: "You do. Code lives in your repository, cloud infrastructure runs under your organization's accounts, and full intellectual property transfers to you.",
        },
        {
          q: "Can you take over and stabilize an existing codebase?",
          a: "Yes. We audit existing React, Next.js, or Node repositories, fix structural bottlenecks, add automated tests, and continue feature delivery cleanly.",
        },
      ],
    },
    cta: {
      label: "Scope your application",
      stage: "design",
    },
  },
  {
    slug: "ai-systems",
    metaTitle: "AI Systems & Copilots",
    name: "AI Systems & Copilots",
    headerIdx: "02",
    headerLabel: "Data → Inference",
    title: "AI Systems & Copilots",
    lead: "A generic chat widget bolted onto a website rarely solves real operational work. We engineer private retrieval pipelines, structured tool-calling agents, and human-in-the-loop copilots anchored directly to your permissions and verified data.",
    photo: "1655720828018-edd2daec9349",
    spec1: {
      label: "Scope",
      heading: "What we do.",
      items: [
        "Build hybrid search and RAG pipelines (pgvector / vector indexing + keyword search) scoped to user roles",
        "Engineer structured-output extractors and validated tool-calling actions connected to your APIs",
        "Implement evaluation harnesses, prompt versioning, latency budgets, and hallucination guardrails",
        "Embed AI directly into internal support, document triage, quoting, and analytics workflows",
      ],
    },
    spec2: {
      label: "Deliverables",
      heading: "What ships to production.",
      items: [
        "Document ingestion and permission-aware retrieval pipeline",
        "Validated JSON tool schemas and fallback error handling",
        "Automated accuracy evaluation suite and cost/latency telemetry",
        "Production UI integrated into your web app or internal portal",
      ],
    },
    listName: "AI Systems & Copilots",
    listSummary:
      "Private retrieval pipelines, tool-calling agents, and permission-safe copilots grounded in your data.",
    anchor: "ai-systems",
    fit: {
      label: "Where it fits",
      text: "Every AI system we ship is treated as deterministic software engineering first—with explicit schemas, citations, and access boundaries rather than open-ended guesswork.",
    },
    faq: {
      label: "Common questions",
      heading: "Before we integrate AI.",
      items: [
        {
          q: "Does our company data get used to train public models?",
          a: "No. We configure zero-retention enterprise API endpoints or self-hosted models depending on your compliance requirements, with strict tenant isolation.",
        },
        {
          q: "How do you prevent an AI assistant from leaking restricted records?",
          a: "Access checks happen before retrieval, not in the prompt. Documents and database rows are filtered against the user's authenticated permissions before any context reaches the model.",
        },
      ],
    },
    cta: {
      label: "Scope an AI workflow",
      stage: "automation",
    },
  },
  {
    slug: "automation",
    metaTitle: "Workflow Automation",
    name: "Workflow Automation",
    headerIdx: "02",
    headerLabel: "Ops → Scale",
    title: "Workflow Automation",
    lead: "Growing teams lose hours every week copying numbers between spreadsheets, CRMs, invoicing tools, and email threads. We replace fragile manual workarounds with idempotent API integrations, background job queues, and tailored internal portals.",
    photo: "1504868584819-f8e8b4b6d7e3",
    spec1: {
      label: "Scope",
      heading: "What we do.",
      items: [
        "Connect accounting, CRM, inventory, and payment gateways through reliable webhook pipelines",
        "Build custom internal admin dashboards, approval queues, and automated PDF/report generators",
        "Design retry-safe background workers and dead-letter alerts so failed syncs never vanish silently",
        "Consolidate legacy multi-sheet operations into a single auditable database",
      ],
    },
    spec2: {
      label: "Deliverables",
      heading: "What ships to production.",
      items: [
        "Event-driven integration services with idempotency keys",
        "Internal role-based operations console",
        "Audit logs, failure notifications, and reconciliation views",
        "Runbooks and API documentation for your operations team",
      ],
    },
    listName: "Workflow Automation",
    listSummary:
      "Idempotent CRM/ERP syncs, payment ledgers, and custom internal consoles replacing manual spreadsheets.",
    anchor: "automation",
    fit: {
      label: "Where it fits",
      text: "When no-code zaps become brittle and expensive to debug, custom TypeScript integration services give your operations permanent reliability and full auditability.",
    },
    faq: {
      label: "Common questions",
      heading: "Before we automate.",
      items: [
        {
          q: "Can you integrate with tools we already pay for?",
          a: "Yes. We integrate directly with existing CRMs, payment processors, ERPs, Google Workspace, and legacy REST or webhook endpoints without forcing a full tool rip-and-replace.",
        },
        {
          q: "What happens if a third-party API goes down mid-sync?",
          a: "All critical jobs run through transactional queues with exponential retry backoff and clear admin alerts so no order, invoice, or customer record is dropped.",
        },
      ],
    },
    cta: {
      label: "Automate your operations",
      stage: "automation",
    },
  },
  {
    slug: "squads",
    metaTitle: "Dedicated Full-Stack Squads",
    name: "Dedicated Full-Stack Squads",
    headerIdx: "02",
    headerLabel: "Sprint Delivery",
    title: "Dedicated Full-Stack Squads",
    lead: "Hiring senior engineers one by one takes months—and uncoordinated freelancers slow down product velocity. Elifsi recruits, vets, and manages dedicated full-stack developers in-house so your roadmap ships in predictable weekly sprints.",
    photo: "1519389950473-47ba0277781c",
    spec1: {
      label: "Scope",
      heading: "What we do.",
      items: [
        "Assign full-stack developers paired with UI/UX design and architecture oversight",
        "Run structured weekly sprints with live staging demos and clear Git pull requests",
        "Maintain code review standards, type safety, and automated test coverage across every release",
        "Scale squad capacity up or down cleanly as your product roadmap moves from v1 to expansion",
      ],
    },
    spec2: {
      label: "Deliverables",
      heading: "What ships to production.",
      items: [
        "Weekly merged features on staging and production branches",
        "Clear sprint notes, architecture decisions, and backlog prioritization",
        "Direct Slack/async communication with the engineers writing code",
        "Clean codebase documentation for seamless internal hiring later",
      ],
    },
    listName: "Full-Stack Squads",
    listSummary:
      "Dedicated full-stack developers hired and overseen in-house delivering weekly sprints with full IP ownership.",
    anchor: "teams",
    fit: {
      label: "Where it fits",
      text: "You get the velocity of an established product engineering team without months of recruiting overhead—and zero middleman translation between founders and developers.",
    },
    faq: {
      label: "Common questions",
      heading: "How squads work.",
      items: [
        {
          q: "Do we talk directly to the developers building our product?",
          a: "Yes. Every client collaborates directly with the assigned engineering lead and full-stack developers in weekly check-ins and shared issue trackers.",
        },
        {
          q: "Can we transition the codebase to an internal team later?",
          a: "Yes. Everything is written in standard TypeScript, React, Next.js, and PostgreSQL with clear READMEs and architecture notes so your future hires onboard smoothly.",
        },
      ],
    },
    cta: {
      label: "Build your engineering squad",
      stage: "team",
    },
  },
  {
    slug: "maintenance",
    metaTitle: "Maintenance & Support",
    name: "Maintenance & Support",
    headerIdx: "02",
    headerLabel: "Post-Launch SLA",
    title: "Maintenance & Long-Term Support",
    lead: "Software degrades when dependencies age, traffic grows, and nobody owns production health after launch. We provide structured post-launch maintenance—covering uptime monitoring, security patching, bug resolution, and ongoing feature iteration.",
    photo: "1544197150-b99a580bb7a8",
    spec1: {
      label: "Scope",
      heading: "What we do.",
      items: [
        "Monitor application uptime, error rates, database query latency, and background job queues",
        "Apply framework updates, dependency security patches, and SSL/security-header audits regularly",
        "Maintain automated database backups, disaster recovery drills, and staging parity",
        "Deliver ongoing UI refinements, SEO updates, and new feature releases on retainer",
      ],
    },
    spec2: {
      label: "Deliverables",
      heading: "What ships to production.",
      items: [
        "Defined response-time SLA for production incidents",
        "Monthly dependency, security, and Core Web Vitals health checks",
        "Verified backup and rollback procedures",
        "Dedicated monthly engineering hours for continuous enhancements",
      ],
    },
    listName: "Maintenance & Support",
    listSummary:
      "Uptime monitoring, security patching, framework upgrades, backups, and continuous post-launch releases.",
    anchor: "maintenance",
    fit: {
      label: "Where it fits",
      text: "Because our full-stack team architected or audited your system, incidents are resolved at the root cause rather than patched superficially.",
    },
    faq: {
      label: "Common questions",
      heading: "About ongoing care.",
      items: [
        {
          q: "Do you maintain applications that Elifsi did not originally build?",
          a: "Yes. We begin with a focused codebase and infrastructure audit to document risks, stabilize critical bugs, and establish clean CI/CD before taking over ongoing maintenance.",
        },
        {
          q: "Can maintenance include small monthly feature additions?",
          a: "Yes. Most clients combine proactive security/uptime monitoring with reserved monthly engineering hours so their software continues evolving with user feedback.",
        },
      ],
    },
    cta: {
      label: "Request a maintenance plan",
      stage: "maintenance",
    },
  },
];

export function getService(slug: string) {
  return services.find((s) => s.slug === slug);
}
