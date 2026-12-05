// Audience ("Who We Build For") pages: /who-we-build-for and /who-we-build-for/[slug]
// (prototype: UI/partners.html, UI/partner-*.html). Extracted from the prototype HTML.
import type { FaqBlock, PageCta, SpecBlock } from "./page-blocks";

export type Audience = {
  slug: string;
  metaTitle: string;
  name: string;
  headerIdx: string;
  headerLabel: string;
  title: string;
  lead: string;
  photo: string;
  spec1: SpecBlock;
  spec2: SpecBlock;
  /** Summary on /who-we-build-for */
  listSummary: string;
  /** Longer text in the "Partner Tracks" block on /services */
  trackText: string;
  capabilities: { label: string; heading: string; items: { service: string; summary: string }[] };
  faq: FaqBlock;
  cta: PageCta;
};

export const audiences: Audience[] = [
  {
    slug: "individuals",
    metaTitle: "Individual Builders & Creators",
    name: "Individual Builders & Creators",
    headerIdx: "01",
    headerLabel: "Solo Projects & Custom Coding",
    title: "Individual Builders & Creators",
    lead: "You do not need a funded company to work with dedicated engineers. Whether you want a bespoke web tool, mobile utility, personal automation script, API integration, or custom software product, we turn a solo brief into a clean codebase you own completely.",
    photo: "1498050108023-c5249f4df085",
    spec1: {
      label: "Constraints",
      heading: "Common challenges.",
      items: [
        "Turning a rough idea, sketch, or spreadsheet workflow into a real clickable spec without overbuilding",
        "Avoiding fragile gig-marketplace scripts that break as soon as real users or edge cases arrive",
        "Setting up clean domains, databases, authentication, and hosting without DevOps guesswork",
        "Fixing or finishing an existing codebase or AI-scaffolded prototype before public launch",
      ],
    },
    spec2: {
      label: "Delivery",
      heading: "How Elifsi builds for you.",
      items: [
        "Focused scope definition so you fund only the core features that prove or run your idea",
        "Custom coding across web, mobile, Python/Node scripts, browser tools, and API webhooks",
        "Clean Git repository in your account with clear setup docs and zero proprietary lock-in",
        "Optional post-launch maintenance when you want updates, bug fixes, or new capabilities",
      ],
    },
    listSummary:
      "Turn solo software ideas, custom tools, automations, or side projects into clean codebases you own outright.",
    trackText:
      "Have a custom software idea, side project, script, or tool you want built properly? We turn solo briefs into clean, documented codebases you own outright.",
    capabilities: {
      label: "Relevant capabilities",
      heading: "Where individual builds start.",
      items: [
        {
          service: "web-mobile",
          summary: "Custom web platforms, creator tools, and mobile apps scoped tightly for fast solo launch.",
        },
        {
          service: "automation",
          summary: "Custom scripts, scrapers, webhooks, and scheduled jobs replacing repetitive manual tasks.",
        },
        {
          service: "ai-systems",
          summary: "Private assistants, content pipelines, or structured extraction wired to your data.",
        },
      ],
    },
    faq: {
      label: "Questions",
      heading: "Before you send your idea.",
      items: [
        {
          q: "Can I bring a small custom coding project or single feature?",
          a: "Yes. We scope focused tools, scripts, custom API integrations, and MVP builds cleanly so you do not have to hire a large retainer just to ship something well.",
        },
        {
          q: "What if I started coding with no-code or AI tools and got stuck?",
          a: "We regularly audit partially built apps, stabilize security and database logic, replace brittle glue code, and take the software across the finish line.",
        },
      ],
    },
    cta: {
      label: "Share your custom project",
      stage: "individual",
    },
  },
  {
    slug: "startups",
    metaTitle: "Startups & Founders",
    name: "Startups & Founders",
    headerIdx: "02",
    headerLabel: "MVP to v1 Launch",
    title: "Startups & Founders",
    lead: "Speed matters before product-market fit, but throwaway code slows down everything that follows. We partner with founders to design, validate, and engineer a maintainable v1 ready for paying customers and technical diligence.",
    photo: "1552664730-d307ca884978",
    spec1: {
      label: "Constraints",
      heading: "Common challenges.",
      items: [
        "Shipping an MVP fast enough to test market demand without rewriting the foundation six months later",
        "Coordinating separate freelance designers, frontend devs, backend devs, and AI engineers",
        "Protecting full source-code IP, clean Git history, and cloud ownership for future investors",
        "Keeping sprint burn predictable while iterating quickly on customer feedback",
      ],
    },
    spec2: {
      label: "Delivery",
      heading: "How Elifsi builds for you.",
      items: [
        "Product discovery and database architecture planned before writing sprint code",
        "One cohesive full-stack team handling UI/UX, APIs, auth, billing, AI, and SEO",
        "Weekly verifiable staging releases so founders test real software every seven days",
        "Clean codebase and architecture ready for seamless handoff to an internal hiring wave or ongoing Elifsi squad",
      ],
    },
    listSummary: "Scope core features tightly and ship a maintainable v1 ready for customers and technical diligence.",
    trackText:
      "Validate fast without building throwaway code. We scope core features tightly, design clean UI flows, and ship a maintainable v1 ready for early customers and investor diligence.",
    capabilities: {
      label: "Relevant capabilities",
      heading: "What startups ship with Elifsi.",
      items: [
        {
          service: "web-mobile",
          summary: "SaaS applications, marketplace platforms, and mobile v1 builds ready for real users.",
        },
        {
          service: "ai-systems",
          summary: "Differentiated AI workflows, retrieval pipelines, and tool-calling agents built into your product.",
        },
        {
          service: "squads",
          summary: "Consistent weekly velocity without months of recruiting overhead.",
        },
      ],
    },
    faq: {
      label: "Questions",
      heading: "Founder engineering questions.",
      items: [
        {
          q: "How tightly do we scope a startup v1?",
          a: "We strip out non-essential complexity during Discover & Define so v1 focuses squarely on the workflows that prove user value and revenue, while keeping schemas extensible for v2.",
        },
        {
          q: "Can we transition the codebase to an in-house CTO later?",
          a: "Yes. Every commit lives in your Git organization with clear TypeScript types, schema migrations, and technical documentation for frictionless handover.",
        },
      ],
    },
    cta: {
      label: "Scope your startup build",
      stage: "idea",
    },
  },
  {
    slug: "smbs",
    metaTitle: "SMBs & Growing Teams",
    name: "SMBs & Growing Teams",
    headerIdx: "03",
    headerLabel: "Custom Portals & Automation",
    title: "SMBs & Growing Teams",
    lead: "As businesses grow beyond spreadsheets and disconnected SaaS tools, manual copy-paste slows every department. We replace brittle workarounds with bespoke internal tools, customer portals, integrated billing, and search-ready web platforms.",
    photo: "1556745757-8d76bdb6984b",
    spec1: {
      label: "Constraints",
      heading: "Common challenges.",
      items: [
        "Critical operational data scattered across spreadsheets, messaging apps, and siloed SaaS subscriptions",
        "Off-the-shelf software forcing staff into manual workarounds instead of matching real workflows",
        "Slow websites or customer portals that fail mobile usability and technical search indexing",
        "No dedicated in-house engineering team to maintain updates or connect payment and ERP systems",
      ],
    },
    spec2: {
      label: "Delivery",
      heading: "How Elifsi builds for you.",
      items: [
        "Audit existing tools and manual steps so automation eliminates real hours of weekly labor",
        "Build unified customer portals, booking engines, inventory dashboards, and ledger syncs",
        "Ship fast, SEO-ready digital storefronts alongside private internal admin tooling",
        "Provide continuous post-launch support, security updates, and feature additions without full-time payroll",
      ],
    },
    listSummary:
      "Replace fragmented spreadsheets with custom operational portals, billing workflows, and search-ready apps.",
    trackText:
      "Replace disconnected spreadsheets and off-the-shelf workarounds with bespoke internal tools, customer portals, billing automation, and search-optimized web applications.",
    capabilities: {
      label: "Relevant capabilities",
      heading: "Core capabilities for growing businesses.",
      items: [
        {
          service: "automation",
          summary: "CRM, invoicing, webhooks, and operational dashboards unified into one reliable pipeline.",
        },
        {
          service: "web-mobile",
          summary: "Bespoke client portals, partner dashboards, and high-converting web platforms.",
        },
        {
          service: "maintenance",
          summary: "Proactive uptime monitoring, dependency upgrades, and ongoing engineering support.",
        },
      ],
    },
    faq: {
      label: "Questions",
      heading: "Working with operational teams.",
      items: [
        {
          q: "Do we have to replace all our existing tools at once?",
          a: "No. We usually start by connecting what already works (billing, CRM, spreadsheets) via clean APIs and building targeted portals around your highest-friction workflows.",
        },
        {
          q: "Can you maintain the software after launch?",
          a: "Yes. Our Maintenance & Support track provides structured SLA monitoring, backups, security patches, and scheduled feature updates.",
        },
      ],
    },
    cta: {
      label: "Automate your operations",
      stage: "automation",
    },
  },
  {
    slug: "agencies",
    metaTitle: "Agencies & Tech Partners",
    name: "Agencies & Tech Partners",
    headerIdx: "04",
    headerLabel: "White-Label Engineering Capacity",
    title: "Agencies & Tech Partners",
    lead: "Design studios, branding firms, and digital agencies often win ambitious software briefs that outgrow internal development capacity. Elifsi operates as your reliable full-stack and AI engineering partner behind your client relationships.",
    photo: "1561070791-2526d30994b5",
    spec1: {
      label: "Constraints",
      heading: "Common challenges.",
      items: [
        "Turning down complex web-app, SaaS, or AI briefs because internal devs are booked",
        "Vetting outside contractors who miss Figma spacing details or slip agency client deadlines",
        "Covering specialized backend integrations, TypeScript state, or retrieval pipelines reliably",
        "Managing post-launch client retainers, bug fixes, and framework updates across multiple accounts",
      ],
    },
    spec2: {
      label: "Delivery",
      heading: "How Elifsi builds for you.",
      items: [
        "Strict white-label delivery synced with your project leads, repos, and review cadence",
        "Pixel-accurate engineering directly from Figma specs with technical SEO and responsive QA included",
        "Dedicated in-house squads scaling smoothly for peak client delivery windows",
        "Ongoing maintenance SLAs that keep your agency retainers profitable post-launch",
      ],
    },
    listSummary:
      "Add reliable white-label full-stack capacity, complex AI builds, and SLA maintenance behind your brand.",
    trackText:
      "White-label engineering capacity, overflow full-stack squads, complex AI integrations, and long-term technical maintenance delivered cleanly behind your client relationships.",
    capabilities: {
      label: "Relevant capabilities",
      heading: "Engineering depth for agency partners.",
      items: [
        {
          service: "squads",
          summary: "Dedicated Elifsi developers plugged cleanly into your studio sprints and repositories.",
        },
        {
          service: "web-mobile",
          summary: "Custom web builds, SaaS dashboards, and mobile applications executed strictly from your designs.",
        },
        {
          service: "maintenance",
          summary: "Uptime monitoring, patches, and continuous feature tickets across agency client properties.",
        },
      ],
    },
    faq: {
      label: "Questions",
      heading: "How studio partnerships run.",
      items: [
        {
          q: "Do you work under NDA as a white-label engineering team?",
          a: "Yes. We can operate behind your agency brand under mutual NDA, commit directly to your repositories, and collaborate solely with your internal producers and designers.",
        },
        {
          q: "Can we bring Elifsi in during client scoping before a deal closes?",
          a: "Yes. Our engineers review draft Figma frames or RFPs to validate technical feasibility, architecture options, and realistic build estimates.",
        },
      ],
    },
    cta: {
      label: "Explore an agency partnership",
      stage: "agency",
    },
  },
  {
    slug: "enterprise",
    metaTitle: "Enterprise Brands",
    name: "Enterprise Brands",
    headerIdx: "05",
    headerLabel: "AI Systems, APIs & Modernization",
    title: "Enterprise Brands",
    lead: "Large organizations rarely fail from a lack of software—they slow down from fragmented legacy interfaces, ungoverned internal knowledge, and strict security requirements. We modernize interfaces, deploy permission-safe AI workflows, and back delivery with ongoing SLAs.",
    photo: "1486406146926-c627a92ad1ab",
    spec1: {
      label: "Constraints",
      heading: "Common challenges.",
      items: [
        "Aging internal consoles and web frontends slow to maintain yet tied tightly to legacy ERPs",
        "Deploying AI assistants without leaking private documents across department permission boundaries",
        "Coordinating security headers, audit trails, role-based access control, and reliability checks",
        "Dedicated backlog execution when core internal platform teams are focused on core systems",
      ],
    },
    spec2: {
      label: "Delivery",
      heading: "How Elifsi builds for you.",
      items: [
        "Incremental frontend and API modernization wrapped cleanly around existing backend data",
        "Private retrieval pipelines with source citations, schema validation, and user-level access enforcement",
        "Hardened TypeScript architectures with strict security headers, CI checks, and observability",
        "Dedicated full-stack squads backed by documented runbooks and post-launch SLA maintenance",
      ],
    },
    listSummary:
      "Modernize legacy interfaces, deploy private AI knowledge systems, and integrate high-throughput APIs cleanly.",
    trackText:
      "Modernize legacy interfaces, deploy private AI knowledge systems, and integrate high-throughput APIs with strict security headers, role-based access, and ongoing SLAs.",
    capabilities: {
      label: "Relevant capabilities",
      heading: "Enterprise engineering capabilities.",
      items: [
        {
          service: "ai-systems",
          summary: "Private retrieval, grounded internal search, and permission-aware tool execution.",
        },
        {
          service: "squads",
          summary: "Dedicated Elifsi teams working within your cloud environments and security reviews.",
        },
        {
          service: "maintenance",
          summary: "Scheduled security patching, dependency governance, and SLA uptime engineering.",
        },
      ],
    },
    faq: {
      label: "Questions",
      heading: "Enterprise security and delivery.",
      items: [
        {
          q: "Can AI pipelines run against our private infrastructure without public training exposure?",
          a: "Yes. Retrieval indexes, access checks, and model endpoints are deployed strictly under your organization's infrastructure policies and data boundaries.",
        },
        {
          q: "How do you integrate with existing engineering leadership?",
          a: "Our leads align with your architects on API contracts, PR review standards, test coverage thresholds, and security review checklists before sprint one.",
        },
      ],
    },
    cta: {
      label: "Discuss an enterprise engagement",
      stage: "team",
    },
  },
  {
    slug: "governments",
    metaTitle: "Governments & Institutions",
    name: "Governments & Institutions",
    headerIdx: "06",
    headerLabel: "Public Sector, Civic & Institutional Systems",
    title: "Governments & Institutions",
    lead: "Municipalities, ministries, public agencies, universities, hospitals, and nonprofit organizations need digital systems that serve millions reliably across low-bandwidth connections, multilingual interfaces, strict auditability, and long operational lifespans.",
    photo: "1507842217343-583bb7270b66",
    spec1: {
      label: "Constraints",
      heading: "Common challenges.",
      items: [
        "Citizen portals and public registries that fail under peak traffic or older budget smartphones",
        "Meeting strict keyboard accessibility, contrast, privacy, and role-based audit requirements",
        "Digitizing paper permits, civic requests, records, and grant workflows across departments",
        "Retaining full national or institutional sovereignty over source code, hosting, and citizen data",
      ],
    },
    spec2: {
      label: "Delivery",
      heading: "How Elifsi builds for you.",
      items: [
        "Lightweight, semantic web & mobile platforms engineered for speed on 3G/4G networks and all devices",
        "Multilingual routing, structured knowledge search, and verifiable audit trails per action",
        "Clean Git source-code transfer and sovereign or on-premise cloud deployment documentation",
        "Predictable SLA maintenance, security patching, backups, and staff onboarding documentation",
      ],
    },
    listSummary:
      "Build accessible, multilingual portals, citizen workflows, and research systems for public sector and institutional teams.",
    trackText:
      "Accessible citizen portals, public registries, workflow automation, and multilingual digital systems engineered for government agencies, municipalities, universities, hospitals, and NGOs.",
    capabilities: {
      label: "Relevant capabilities",
      heading: "Built for durable public-sector systems.",
      items: [
        {
          service: "web-mobile",
          summary: "Citizen portals, public registries, e-governance dashboards, and university platforms.",
        },
        {
          service: "automation",
          summary: "Digital intake forms, approval routing, document indexing, and inter-department sync.",
        },
        {
          service: "maintenance",
          summary: "Continuous uptime monitoring, backups, security hardening, and SLA support.",
        },
      ],
    },
    faq: {
      label: "Questions",
      heading: "Government & institutional procurement.",
      items: [
        {
          q: "Do you build for local municipalities, government agencies, and international bodies?",
          a: "Yes. We work with local government offices, public departments, educational institutions, hospitals, NGOs, and civic organizations in Nepal and worldwide.",
        },
        {
          q: "Can systems be hosted on government or sovereign cloud infrastructure?",
          a: "Yes. Every application we build can deploy onto your designated sovereign servers, national data center infrastructure, or private cloud with complete source-code ownership.",
        },
      ],
    },
    cta: {
      label: "Discuss a public-sector project",
      stage: "government",
    },
  },
];

export function getAudience(slug: string) {
  return audiences.find((a) => a.slug === slug);
}
