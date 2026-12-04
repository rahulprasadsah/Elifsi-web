// Prototype 3 Unified Runtime: Frosted Header Dropdowns + Mobile Drawer,
// Sticky Scroll-Pinned 5-Discipline Card Deck, Auth/Apply/Admin Workspace.

// ---------------------------------------------------------------------------
// Motion system — step 1: entrances, section markers, scroll reveals.
// Runs only when <head> set <html class="motion"> (skipped for reduced motion).
// Selectors must match the pre-hide rules in styles.css.
// ---------------------------------------------------------------------------
const MOTION_SPLIT = ".hero-center h1, .page-title, .display-section, .matrix-title";
const MOTION_SINGLE = ".breadcrumbs, .annotation, .eyebrow, .mono-label, .page-lead, .lead, .cta-group, .hero-ip-note, .hero-meta-bar, .position-statement, .section-top > .link-btn, .belief-row, .callout-rule, .page-photo";
const MOTION_GROUP = ".matrix-cards, .bento-grid, .readings-grid, .notes-list, .ruled-list, .split-cols, .faq-list, .numbered-spec, .hero-index-strip, .two-col-lists, .step-rail, .disc-grid, .ev-steps, .ev-features";

function splitWords(el) {
  const nodes = Array.from(el.childNodes);
  let wi = 0;
  const wrap = (content) => {
    const outer = document.createElement("span");
    outer.className = "split-w";
    const inner = document.createElement("span");
    inner.className = "split-wi";
    inner.style.setProperty("--wi", String(wi++));
    if (typeof content === "string") inner.textContent = content;
    else inner.appendChild(content);
    outer.appendChild(inner);
    return outer;
  };
  nodes.forEach((node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const frag = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) frag.appendChild(document.createTextNode(" "));
        else frag.appendChild(wrap(part));
      });
      node.replaceWith(frag);
    } else if (node.nodeType === Node.ELEMENT_NODE && node.tagName !== "BR") {
      node.replaceWith(wrap(node.cloneNode(true)));
    }
  });
  el.classList.add("is-split");
}

function splitIndexDigits(scope) {
  scope.querySelectorAll(".idx").forEach((idx) => {
    if (idx.dataset.split) return;
    idx.dataset.split = "1";
    const chars = Array.from(idx.textContent);
    idx.setAttribute("aria-label", idx.textContent);
    idx.textContent = "";
    chars.forEach((ch, ci) => {
      const s = document.createElement("span");
      s.className = "idx-ch";
      s.setAttribute("aria-hidden", "true");
      s.style.setProperty("--ci", String(ci));
      s.textContent = ch;
      idx.appendChild(s);
    });
  });
}

function initMotion() {
  const root = document.documentElement;
  if (!root.classList.contains("motion")) return;
  window.__elifsiMotion = true;
  const main = document.querySelector("main");
  if (!main) return;

  const reveal = (el, delay) => {
    el.style.setProperty("--rv-delay", `${delay}ms`);
    el.classList.add("rv-in");
    const words = el.querySelectorAll(".split-wi").length;
    window.setTimeout(() => {
      el.classList.replace("rv-in", "rv-done");
      el.style.removeProperty("--rv-delay");
    }, delay + 1000 + words * 55);
  };

  main.querySelectorAll(MOTION_SPLIT).forEach(splitWords);
  splitIndexDigits(main);

  const targets = new Set([
    ...main.querySelectorAll(MOTION_SPLIT),
    ...main.querySelectorAll(MOTION_SINGLE),
    ...main.querySelectorAll(MOTION_GROUP),
  ]);

  const io = new IntersectionObserver((entries) => {
    // Everything that arrives together staggers in reading order.
    const visible = entries.filter((e) => e.isIntersecting).map((e) => e.target);
    visible.sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
    visible.forEach((el, order) => {
      io.unobserve(el);
      const base = Math.min(order, 6) * 90;
      if (el.matches(MOTION_GROUP)) {
        Array.from(el.children).forEach((child, i) => reveal(child, base + Math.min(i, 10) * 80));
      } else {
        reveal(el, base);
      }
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0 });

  targets.forEach((el) => io.observe(el));
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initMotion);
else initMotion();

const SESSION_KEY = "elifsi_p3_session";
const DATA_KEY = "elifsi_p3_data";

const CODE_ARTICLES = [
  {
    slug: "insight-architecture.html",
    title: "Why single-team full-stack ownership prevents post-launch technical debt",
    category: "Architecture",
    topic: "Architecture",
    status: "published",
    source: "code",
    summary: "Coordinating UI design, APIs, schemas, and SEO under one in-house squad eliminates brittle multi-vendor handoffs.",
    takeaways: ["Align API contracts and relational schemas in the same sprint", "Retain clean Git ownership from day one"],
    bodyMd: "## Why fragmented handoffs fail\n\nSeparate contractors optimize only for their silo. Single-team ownership keeps schemas, APIs, and UX aligned through production.",
    date: "2026-10-12",
  },
  {
    slug: "insight-ai-systems.html",
    title: "Designing reliable AI copilots with strict grounding and access boundaries",
    category: "AI Systems",
    topic: "AI",
    status: "published",
    source: "code",
    summary: "Pre-retrieval authorization, hybrid search, and typed tool schemas keep AI assistants predictable in production.",
    takeaways: ["Enforce permissions in deterministic backend code", "Evaluate changes against domain test suites"],
    bodyMd: "## Grounded inference\n\nTreat AI tool inputs carefully and enforce tenant boundaries before prompt assembly.",
    date: "2026-10-18",
  },
  {
    slug: "insight-automation.html",
    title: "Replacing manual spreadsheet operations with event-driven internal portals",
    category: "Automation",
    topic: "Operations",
    status: "published",
    source: "code",
    summary: "Eliminate manual copy-pasting and silent formula breakage with normalized data and idempotent queues.",
    takeaways: ["Use idempotent webhooks with retry audit logs", "Give ops and finance clean role-scoped queues"],
    bodyMd: "## Audited internal workflows\n\nNormalize shared records in PostgreSQL so staff handle exceptions rather than routine data entry.",
    date: "2026-10-25",
  },
  {
    slug: "insight-performance-seo.html",
    title: "Shipping web applications with structured data and fast Core Web Vitals",
    category: "Performance & SEO",
    topic: "Web Performance",
    status: "published",
    source: "code",
    summary: "Clean server-rendered HTML, JSON-LD schemas, and fast LCP engineered from sprint one.",
    takeaways: ["Render critical routes on first byte without blocking spinners", "Separate core services, tracks, and guides into canonical URLs"],
    bodyMd: "## Performance as architecture\n\nSearch visibility and Core Web Vitals come from clean HTML structure and disciplined budgets.",
    date: "2026-11-04",
  },
];

const CODE_JOBS = [
  {
    slug: "full-stack-developer",
    code: "ENG-01",
    title: "Full-Stack Software Developer",
    department: "Engineering",
    location: "Janakpur / Hybrid",
    type: "Full-time",
    isOpen: true,
    description: "Build end-to-end web applications, REST/GraphQL APIs, and PostgreSQL data models using TypeScript, React, Next.js, and Node.js.",
  },
  {
    slug: "ai-automation-engineer",
    code: "AI-02",
    title: "AI & Automation Engineer",
    department: "AI Systems",
    location: "Janakpur / Hybrid",
    type: "Full-time",
    isOpen: true,
    description: "Design retrieval pipelines, structured tool-calling workflows, and resilient backend automations for client platforms.",
  },
  {
    slug: "product-designer",
    code: "DES-03",
    title: "UI / UX Product Designer",
    department: "Design",
    location: "Janakpur / Hybrid",
    type: "Full-time",
    isOpen: true,
    description: "Craft restrained design systems, responsive prototypes, and accessible interfaces ready for direct full-stack engineering handoff.",
  },
];

const CODE_CASE_STUDIES = [
  {
    slug: "client-portal-template",
    title: "Operations Portal & Ledger Sync (Template)",
    industry: "SMBs & Growing Teams",
    status: "draft",
    isPlaceholder: true,
    source: "code",
    challenge: "Replace scattered regional spreadsheets and manual invoice reconciliation with one authenticated operational portal.",
    approach: "Scoped relational schemas in PostgreSQL, role-based permissions, webhook sync, and Next.js server rendering.",
    outcome: "Ready template slot — replace with verified client metrics once public disclosure is approved.",
  },
];

function loadData() {
  try {
    const raw = localStorage.getItem(DATA_KEY);
    if (!raw) return structuredClone({ articles: CODE_ARTICLES, jobs: CODE_JOBS, caseStudies: CODE_CASE_STUDIES, applications: [], inquiries: [] });
    const parsed = JSON.parse(raw);
    return {
      articles: Array.isArray(parsed.articles) ? parsed.articles : structuredClone(CODE_ARTICLES),
      jobs: Array.isArray(parsed.jobs) ? parsed.jobs : structuredClone(CODE_JOBS),
      caseStudies: Array.isArray(parsed.caseStudies) ? parsed.caseStudies : structuredClone(CODE_CASE_STUDIES),
      applications: Array.isArray(parsed.applications) ? parsed.applications : [],
      inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : [],
    };
  } catch {
    return structuredClone({ articles: CODE_ARTICLES, jobs: CODE_JOBS, caseStudies: CODE_CASE_STUDIES, applications: [], inquiries: [] });
  }
}

function saveData(data) {
  try { localStorage.setItem(DATA_KEY, JSON.stringify(data)); } catch {}
}
function getSession() {
  try { const r = localStorage.getItem(SESSION_KEY); return r ? JSON.parse(r) : null; } catch { return null; }
}
function setSession(s) {
  try { localStorage.setItem(SESSION_KEY, JSON.stringify(s)); } catch {}
}
function clearSession() {
  try { localStorage.removeItem(SESSION_KEY); } catch {}
}
function safeRedirectPath(raw, fallback = "./index.html") {
  if (!raw || typeof raw !== "string") return fallback;
  if (/^https?:/i.test(raw) || raw.startsWith("//")) return fallback;
  return raw;
}
function escapeText(str) {
  return String(str ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function renderSimpleMarkdown(md) {
  return String(md || "")
    .split(/\n\n+/)
    .map((block) => {
      const t = block.trim();
      if (!t) return "";
      if (t.startsWith("## ")) return `<h2 style="font-family:var(--font-display);text-transform:uppercase;font-size:28px;margin:20px 0 8px">${escapeText(t.slice(3))}</h2>`;
      if (t.startsWith("### ")) return `<h3 style="font-family:var(--font-display);text-transform:uppercase;font-size:22px;margin:16px 0 6px">${escapeText(t.slice(4))}</h3>`;
      return `<p style="margin:0 0 14px;line-height:1.65;color:var(--neutral)">${escapeText(t)}</p>`;
    })
    .join("");
}

function slugify(str) {
  return String(str || "").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

// Header scroll & Mobile drawer
const siteHeader = document.querySelector(".apple-nav, .site-header");
if (siteHeader) {
  window.addEventListener("scroll", () => siteHeader.classList.toggle("scrolled", window.scrollY > 12), { passive: true });
}
const menuBtn = document.getElementById("menu-btn");
const mobileDrawer = document.getElementById("mobile-drawer");
if (menuBtn && mobileDrawer) {
  menuBtn.addEventListener("click", () => {
    const open = mobileDrawer.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(open));
  });
}

// Dropdown interactions
const navItems = Array.from(document.querySelectorAll(".nav-item[data-dropdown]"));
function closeDropdowns() {
  navItems.forEach((item) => {
    item.classList.remove("open");
    item.querySelector("button")?.setAttribute("aria-expanded", "false");
  });
}
navItems.forEach((item) => {
  const btn = item.querySelector("button");
  btn?.addEventListener("click", (e) => {
    e.stopPropagation();
    const isOpen = item.classList.contains("open");
    closeDropdowns();
    if (!isOpen) {
      item.classList.add("open");
      btn.setAttribute("aria-expanded", "true");
    }
  });
});
document.addEventListener("click", (e) => {
  if (!e.target.closest(".nav-desktop")) closeDropdowns();
  if (!e.target.closest(".account-menu")) document.querySelector(".account-menu")?.classList.remove("open");
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeDropdowns();
    document.querySelector(".account-menu")?.classList.remove("open");
  }
});

// AccountMenu hydration
function renderAccountMenus() {
  const session = getSession();
  const desktopHost = document.getElementById("account-menu-desktop");
  const mobileHost = document.getElementById("account-menu-mobile");
  if (desktopHost && session) {
    desktopHost.innerHTML = `
      <div class="account-menu">
        <button type="button" class="account-badge-btn" aria-expanded="false" aria-label="Account menu">
          <span class="account-avatar">${escapeText((session.email || "?")[0])}</span>
          <span>${session.role === "admin" ? "Admin" : "Account"}</span>
        </button>
        <div class="account-dropdown">
          <div class="account-email-row">${escapeText(session.email)}</div>
          <a href="./careers-apply.html">Careers Application</a>
          ${session.role === "admin" ? `<a href="./adminelifsi.html">Admin Console</a>` : ""}
          <button type="button" data-sign-out>Sign out</button>
        </div>
      </div>`;
    const menu = desktopHost.querySelector(".account-menu");
    const btn = desktopHost.querySelector(".account-badge-btn");
    btn?.addEventListener("click", (e) => {
      e.stopPropagation();
      btn.setAttribute("aria-expanded", String(menu.classList.toggle("open")));
    });
  }
  if (mobileHost && session) {
    mobileHost.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 4px;border-bottom:1px solid var(--border);gap:10px">
        <span class="mono-label">${escapeText(session.email)}</span>
        <div style="display:flex;gap:10px;align-items:center">
          ${session.role === "admin" ? `<a href="./adminelifsi.html" style="border:0;padding:0;font-size:13px;font-weight:600;color:var(--accent)">Admin</a>` : ""}
          <button type="button" class="btn-outline" data-sign-out>Sign out</button>
        </div>
      </div>`;
  }
  document.querySelectorAll("[data-sign-out]").forEach((b) =>
    b.addEventListener("click", () => { clearSession(); window.location.href = "./index.html"; })
  );
}
renderAccountMenus();

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Five Core Disciplines (home): one grid; its cards fade up in turn via the
// step-1 group reveal (".disc-grid" in MOTION_GROUP), so no extra code here.

// ---------------------------------------------------------------------------
// Motion system — step 2: hero "system boots up" schematic.
// Four layers appear bottom → top, connectors draw in, then request packets
// (crimson) travel down and response packets (ink) travel up.
// ---------------------------------------------------------------------------
const HERO_STACK = [
  { n: "01", title: "Client Interface", sub: "WEB · MOBILE · PORTALS",
    nodes: [["WEB", "Next.js App", "Next.js"], ["MOBILE", "React Native", "React Native"], ["ADMIN", "Ops Portal", "Ops Portal"]] },
  { n: "02", title: "API & Auth Bus", sub: "CONTRACTS · ROLES",
    nodes: [["GATEWAY", "REST / GraphQL", "REST / GQL"], ["AUTH", "Roles & Sessions", "Auth"], ["EDGE", "Rate Limits", "Rate Limits"]] },
  { n: "03", title: "AI & Automation", sub: "COPILOTS · QUEUES", accent: true,
    nodes: [["AI", "RAG Copilot", "RAG Copilot"], ["QUEUE", "Event Workers", "Workers"], ["SYNC", "Webhooks", "Webhooks"]] },
  { n: "04", title: "Data & Cloud", sub: "PERSISTENCE · BACKUPS",
    nodes: [["SQL", "PostgreSQL", "PostgreSQL"], ["VECTOR", "Embeddings", "Embeddings"], ["CLOUD", "Object Storage", "Storage"]] },
];

const HERO_LAYOUTS = {
  wide: {
    // ~15% shorter than before (H 540 → 456) so the index strip comes up sooner;
    // bands end at x 880 to leave room for the "one team" bracket on the right.
    W: 960, H: 456, headY: 36, fsHead: 10, head: "THE STACK WE BUILD END TO END",
    band: { x: 24, w: 856, h: 72, y0: 60, step: 100 },
    label: { numX: 48, numY: 25, titleX: 48, titleY: 46, subX: 48, subY: 62, fsNum: 11, fsTitle: 19, fsSub: 9.5, subAnchor: "start" },
    node: { x0: 270, w: 180, gap: 16, dy: 12, h: 48, tagY: 19, nameY: 37, fsTag: 9, fsName: 14, pad: 16, short: false },
    linkToNextNode: true,
    bracket: { x: 904, label: "ONE TEAM · ALL 4 LAYERS" },
  },
  narrow: {
    W: 360, H: 588, headY: 28, fsHead: 8.5, head: "ONE TEAM · ALL 4 LAYERS", // no room for a side bracket on phones
    band: { x: 12, w: 336, h: 104, y0: 48, step: 136 },
    label: { numX: 28, numY: 26, titleX: 52, titleY: 27, subX: 332, subY: 26, fsNum: 10, fsTitle: 15, fsSub: 8, subAnchor: "end" },
    node: { x0: 24, w: 98, gap: 9, dy: 42, h: 48, tagY: 19, nameY: 36, fsTag: 8, fsName: 11, pad: 10, short: true },
    linkToNextNode: false,
  },
};

function heroSchematicSVG(L) {
  const { W, H, band: B, label: T, node: N } = L;
  const esc = escapeText;
  const nodeX = (k) => N.x0 + k * (N.w + N.gap);
  const bandY = (i) => B.y0 + i * B.step;
  const boot = (i) => 150 + (HERO_STACK.length - 1 - i) * 230; // bottom layer first
  const parts = [];

  // Header: title + legend explaining the packets
  const cw = L.fsHead * 0.74; // mono advance (0.6em) + 0.12em letter-spacing
  const respEnd = W - B.x - 4;
  const respDot = respEnd - "RESPONSE".length * cw - 7;
  const reqEnd = respDot - 16;
  const reqDot = reqEnd - "REQUEST".length * cw - 7;
  parts.push(`<g class="hs-head">
    <text x="${B.x + 4}" y="${L.headY}" class="hs-mono" font-size="${L.fsHead}">${esc(L.head)}</text>
    <circle cx="${reqDot}" cy="${L.headY - L.fsHead * 0.35}" r="3" class="hs-req"/>
    <text x="${reqEnd}" y="${L.headY}" text-anchor="end" class="hs-mono" font-size="${L.fsHead}">REQUEST</text>
    <circle cx="${respDot}" cy="${L.headY - L.fsHead * 0.35}" r="3" class="hs-resp"/>
    <text x="${respEnd}" y="${L.headY}" text-anchor="end" class="hs-mono" font-size="${L.fsHead}">RESPONSE</text>
  </g>`);

  // Bands (layers)
  HERO_STACK.forEach((tier, i) => {
    const y = bandY(i);
    parts.push(`<g class="hs-tier" style="--d:${boot(i)}ms">
      <rect x="${B.x}" y="${y}" width="${B.w}" height="${B.h}" rx="14" class="hs-band"/>
      ${tier.accent ? `<rect x="${B.x}" y="${y + 14}" width="3" height="${B.h - 28}" rx="1.5" class="hs-accent"/>` : ""}
      <text x="${T.numX}" y="${y + T.numY}" class="hs-mono hs-num" font-size="${T.fsNum}">${tier.n}</text>
      <text x="${T.titleX}" y="${y + T.titleY}" class="hs-title" font-size="${T.fsTitle}">${esc(tier.title)}</text>
      <text x="${T.subX}" y="${y + T.subY}" text-anchor="${T.subAnchor}" class="hs-mono" font-size="${T.fsSub}">${esc(tier.sub)}</text>
    </g>`);
  });

  // Connectors + packets between consecutive layers
  for (let i = 0; i < HERO_STACK.length - 1; i++) {
    for (let k = 0; k < 3; k++) {
      const x = nodeX(k) + N.w / 2;
      const y1 = bandY(i) + N.dy + N.h;
      const y2 = L.linkToNextNode ? bandY(i + 1) + N.dy : bandY(i + 1);
      const len = y2 - y1;
      const down = k !== 1; // outer columns carry requests down, middle carries responses up
      // Requests cascade top → bottom, responses bottom → top.
      const pair = down ? i : HERO_STACK.length - 2 - i;
      const delay = 1500 + pair * 520 + k * 260;
      parts.push(`<line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" class="hs-link" style="--d:${boot(i) + 160}ms"/>`);
      parts.push(`<circle cx="${x}" cy="${down ? y1 : y2}" r="3.5" class="hs-pkt ${down ? "hs-req" : "hs-resp"}" style="--len:${down ? len : -len}px;--pd:${delay}ms"/>`);
    }
  }

  // "One team · all 4 layers": a crimson bracket spanning every layer, so the
  // diagram reads as Elifsi's own scope rather than a generic reference stack.
  if (L.bracket) {
    const bx = L.bracket.x;
    const top = bandY(0), bottom = bandY(HERO_STACK.length - 1) + B.h, mid = (top + bottom) / 2;
    parts.push(`<g class="hs-bracket" style="--d:${boot(0) + 320}ms">
      <path d="M${bx - 10} ${top}H${bx}V${bottom}H${bx - 10}" class="hs-bracket-line"/>
      <text x="${bx + 16}" y="${mid}" transform="rotate(90 ${bx + 16} ${mid})" text-anchor="middle" class="hs-mono hs-num" font-size="10">${esc(L.bracket.label)}</text>
    </g>`);
  }

  // Nodes on top
  HERO_STACK.forEach((tier, i) => {
    const y = bandY(i) + N.dy;
    tier.nodes.forEach(([tag, name, short], k) => {
      const x = nodeX(k);
      const hot = tier.accent && k === 0;
      parts.push(`<g class="hs-node" style="--d:${boot(i) + 80 + k * 60}ms">
        <rect x="${x}" y="${y}" width="${N.w}" height="${N.h}" rx="10" class="hs-node-box${hot ? " is-hot" : ""}"/>
        <text x="${x + N.pad}" y="${y + N.tagY}" class="hs-mono${hot ? " hs-num" : ""}" font-size="${N.fsTag}">${esc(tag)}</text>
        <text x="${x + N.pad}" y="${y + N.nameY}" class="hs-name" font-size="${N.fsName}">${esc(N.short ? short : name)}</text>
        <circle cx="${x + N.w - N.pad + 4}" cy="${y + N.tagY - 3}" r="2.5" class="${hot ? "hs-req" : "hs-dot"}"/>
      </g>`);
    });
  });

  return `<svg class="hero-schematic" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="hs-title hs-desc" xmlns="http://www.w3.org/2000/svg">
    <title id="hs-title">Elifsi software system architecture</title>
    <desc id="hs-desc">Four layers Elifsi builds and owns end to end: client interface (web, mobile, admin), API and auth bus, AI and automation engine, and data and cloud persistence. Requests flow down through the layers and responses flow back up.</desc>
    <defs><pattern id="hs-grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" class="hs-gridline"/></pattern></defs>
    <rect width="${W}" height="${H}" fill="url(#hs-grid)"/>
    ${parts.join("")}
  </svg>`;
}

function initHeroSchematic() {
  const host = document.getElementById("hero-visual");
  if (!host) return;
  host.classList.add("has-schematic");
  const narrowMq = window.matchMedia("(max-width: 640px)");
  const animate = document.documentElement.classList.contains("motion");
  let booted = !animate;

  const render = () => {
    host.innerHTML = heroSchematicSVG(narrowMq.matches ? HERO_LAYOUTS.narrow : HERO_LAYOUTS.wide);
    if (booted) host.classList.add("is-booted", "is-settled");
  };
  render();
  narrowMq.addEventListener("change", render);
  if (!animate) return;

  // Boot when the figure is meaningfully on screen; pause packets when it leaves.
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting && !booted) {
        booted = true;
        void host.offsetWidth; // commit the pre-boot state so the transitions run
        host.classList.add("is-booted");
        window.setTimeout(() => host.classList.add("is-settled"), 1800);
      }
      host.classList.toggle("is-paused", !entry.isIntersecting);
    });
  }, { threshold: 0.3 });
  io.observe(host);
}

initHeroSchematic();

// ---------------------------------------------------------------------------
// Motion system — step 3: Method rail progress pipeline.
// A crimson line fills along the 8 steps as you scroll; each step lights up
// when the line reaches its node. Horizontal on wide screens, vertical below.
// ---------------------------------------------------------------------------
function initStepRail() {
  const rail = document.querySelector(".step-rail");
  if (!rail) return;
  const cards = Array.from(rail.querySelectorAll(".step-card"));
  if (!cards.length) return;

  const track = document.createElement("div");
  track.className = "step-track";
  track.setAttribute("aria-hidden", "true");
  const fill = document.createElement("div");
  fill.className = "step-track-fill";
  track.appendChild(fill);
  rail.prepend(track);
  rail.classList.add("has-track");

  const wideMq = window.matchMedia("(min-width: 1100px)");
  const animate = document.documentElement.classList.contains("motion");

  const setProgress = (p) => {
    const horizontal = wideMq.matches;
    fill.style.transform = horizontal ? `scaleX(${p.toFixed(4)})` : `scaleY(${p.toFixed(4)})`;
    const railRect = rail.getBoundingClientRect();
    const size = horizontal ? railRect.width : railRect.height;
    cards.forEach((card) => {
      // Node sits at the card's leading edge (left in a row, top in a column).
      const r = card.getBoundingClientRect();
      const nodeAt = horizontal ? r.left - railRect.left + 21 : r.top - railRect.top + 27;
      card.classList.toggle("is-lit", p * size >= nodeAt - 1);
    });
  };

  if (!animate) { setProgress(1); wideMq.addEventListener("change", () => setProgress(1)); return; }

  const update = () => {
    const r = rail.getBoundingClientRect();
    const vh = window.innerHeight;
    let p;
    if (wideMq.matches) {
      // Fill while the rail travels from 80% to 35% of the viewport height.
      p = (vh * 0.8 - r.top) / (vh * 0.45);
    } else {
      // Follow a reading line at 60% of the viewport down the column.
      p = (vh * 0.6 - r.top) / r.height;
    }
    setProgress(Math.min(Math.max(p, 0), 1));
  };

  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { ticking = false; update(); });
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  wideMq.addEventListener("change", update);
  update();
}

initStepRail();

// ---------------------------------------------------------------------------
// Motion system — step 4: hover polish.
// (a) Trailing arrows (→ ›) become their own span so they can slide on hover.
// (b) Large CTAs lean gently toward the cursor (fine pointers + motion only).
// ---------------------------------------------------------------------------
function initArrowNudges() {
  const sel = ".matrix-cta, .link-btn, .ruled-meta, .row-link, .note-link .mono-label, .pill-btn";
  document.querySelectorAll(sel).forEach((el) => {
    const last = el.lastChild;
    if (!last || last.nodeType !== Node.TEXT_NODE) return;
    const m = last.textContent.match(/^([\s\S]*?)\s*([→›])\s*$/);
    if (!m) return;
    const arw = document.createElement("span");
    arw.className = "arw";
    arw.setAttribute("aria-hidden", "true");
    arw.textContent = m[2];
    last.textContent = m[1] + " ";
    el.appendChild(arw);
  });
}
initArrowNudges();

function initMagneticCtas() {
  if (!document.documentElement.classList.contains("motion")) return;
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  const MAX = 6; // px of lean, kept small so the button never feels like it's escaping
  document.querySelectorAll("main .pill-lg").forEach((btn) => {
    btn.classList.add("is-magnetic");
    btn.addEventListener("pointermove", (e) => {
      const r = btn.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
      const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
      btn.classList.add("is-following");
      btn.style.setProperty("--mx", `${(dx * MAX).toFixed(2)}px`);
      btn.style.setProperty("--my", `${(dy * MAX * 0.6).toFixed(2)}px`);
    });
    btn.addEventListener("pointerleave", () => {
      btn.classList.remove("is-following");
      btn.style.setProperty("--mx", "0px");
      btn.style.setProperty("--my", "0px");
    });
  });
}
initMagneticCtas();

// ---------------------------------------------------------------------------
// Motion system — step 5: hero index strip "live readout".
// Numbers count up, 100% also fills a thin crimson bar, "In-House" types in.
// Screen readers always get the final value; the animated copy is aria-hidden.
// ---------------------------------------------------------------------------
function initIndexReadout() {
  const strip = document.querySelector(".hero-index-strip");
  if (!strip || !document.documentElement.classList.contains("motion")) return;
  const vals = Array.from(strip.querySelectorAll(".index-val"));
  const easeOut = (t) => 1 - Math.pow(1 - t, 4);

  const jobs = vals.map((dd) => {
    const final = dd.textContent.trim();
    const width = dd.getBoundingClientRect().width;
    const m = final.match(/^(\d+)(%?)$/);
    dd.innerHTML = `<span class="vh"></span><span class="readout" aria-hidden="true"></span>`;
    dd.querySelector(".vh").textContent = final;
    const out = dd.querySelector(".readout");
    out.style.minWidth = `${Math.ceil(width)}px`; // no layout jump while digits change
    if (m) {
      const target = Number(m[1]);
      const suffix = m[2];
      out.textContent = `0${suffix}`;
      let bar = null;
      if (suffix === "%") {
        dd.insertAdjacentHTML("beforeend", `<span class="readout-bar" aria-hidden="true"><i></i></span>`);
        bar = dd.querySelector(".readout-bar i");
      }
      return (delay) => window.setTimeout(() => {
        const dur = target > 10 ? 1100 : 650;
        const t0 = performance.now();
        const tick = (now) => {
          const t = Math.min((now - t0) / dur, 1);
          const e = easeOut(t);
          out.textContent = `${Math.round(target * e)}${suffix}`;
          if (bar) bar.style.transform = `scaleX(${e.toFixed(4)})`;
          if (t < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }, delay);
    }
    // Words type in with a caret that blinks a few times, then leaves.
    out.classList.add("is-typing");
    return (delay) => window.setTimeout(() => {
      let i = 0;
      const step = () => {
        out.textContent = final.slice(0, ++i);
        if (i < final.length) window.setTimeout(step, 70);
        else window.setTimeout(() => out.classList.remove("is-typing"), 1600);
      };
      step();
    }, delay);
  });

  const io = new IntersectionObserver((entries) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    io.disconnect();
    jobs.forEach((start, i) => start(350 + i * 120));
  }, { threshold: 0.4 });
  io.observe(strip);
}
initIndexReadout();

// ---------------------------------------------------------------------------
// Evrry concierge mockup: plays the conversation message by message, with a
// typing indicator before each concierge reply, then clears and loops.
// Pauses while off screen. Without motion (reduced motion / no JS) the CSS
// shows the full conversation as a static screen.
// ---------------------------------------------------------------------------
function initEvrryChat() {
  if (!document.documentElement.classList.contains("motion")) return;
  document.querySelectorAll("[data-ev-chat]").forEach((thread) => {
    const msgs = Array.from(thread.querySelectorAll(":scope > .ev-msg"));
    let visible = false;
    let timer = 0;
    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !timer) step();
    }, { threshold: 0.3 }).observe(thread);

    let i = 0;
    const wait = (fn, ms) => { timer = window.setTimeout(() => { timer = 0; fn(); }, ms); };
    const step = () => {
      if (!visible) return; // resumes from here when back on screen
      if (i >= msgs.length) { // hold the finished conversation, then reset and loop
        wait(() => {
          thread.classList.add("is-clearing");
          wait(() => {
            msgs.forEach((m) => m.classList.remove("is-shown"));
            thread.classList.remove("is-clearing");
            i = 0;
            wait(step, 500);
          }, 550);
        }, 4200);
        return;
      }
      const msg = msgs[i];
      if (msg.classList.contains("is-ai")) {
        const typing = document.createElement("div");
        typing.className = "ev-typing";
        typing.setAttribute("aria-hidden", "true");
        typing.innerHTML = "<i></i><i></i><i></i>";
        thread.insertBefore(typing, msg);
        wait(() => {
          typing.remove();
          msg.classList.add("is-shown");
          i++;
          wait(step, msg.classList.contains("is-card") ? 1900 : 1300);
        }, msg.classList.contains("is-card") ? 1500 : 1000);
      } else {
        msg.classList.add("is-shown");
        i++;
        wait(step, 900);
      }
    };
  });
}
initEvrryChat();

const heroVisual = document.getElementById("hero-visual");
if (heroVisual && !reducedMotion) {
  window.addEventListener("scroll", () => {
    const y = Math.min(window.scrollY / 500, 1);
    heroVisual.style.transform = `scale(${(1 - y * 0.04).toFixed(3)})`;
  }, { passive: true });
}

// Contact form + stage prefill
const trackSelect = document.getElementById("track");
if (trackSelect) {
  const stage = new URLSearchParams(window.location.search).get("stage");
  if (stage && trackSelect.querySelector(`option[value="${CSS.escape(stage)}"]`)) trackSelect.value = stage;
}
const contactForm = document.getElementById("contact-form");
if (contactForm) {
  contactForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(contactForm);
    const data = loadData();
    data.inquiries.unshift({
      id: "inq-" + Date.now(),
      name: String(fd.get("name") || "").trim(),
      email: String(fd.get("email") || "").trim(),
      track: String(fd.get("track") || ""),
      brief: String(fd.get("brief") || "").trim(),
      createdAt: new Date().toISOString(),
    });
    saveData(data);
    const note = document.getElementById("form-note");
    if (note) note.hidden = false;
    contactForm.reset();
  });
}

// Dynamic Open Positions on careers.html
const careersJobsHost = document.getElementById("careers-jobs-list");
if (careersJobsHost) {
  const data = loadData();
  const openJobs = data.jobs.filter((j) => j.isOpen);
  careersJobsHost.innerHTML = openJobs.length === 0
    ? `<div class="faq-item" style="padding:26px"><h3>No open roles right now.</h3><p style="margin-top:8px">Register your interest with an Elifsi account and tell us what you build.</p><div style="margin-top:16px"><a class="pill-btn" href="./careers-apply.html">Register Your Interest →</a></div></div>`
    : `<div class="ruled-list">${openJobs.map((job) => `<div class="ruled-row"><span class="row-idx">${escapeText(job.code || "ROLE")}</span><span class="row-title">${escapeText(job.title)}</span><p class="row-desc">${escapeText(job.description)} ${escapeText(job.location)} · ${escapeText(job.type)}.</p><a class="row-link" href="./careers-apply.html?role=${encodeURIComponent(job.title)}" style="color:var(--accent)">Apply →</a></div>`).join("")}</div>`;
}

// Sign-In workflow
const signInRoot = document.getElementById("sign-in-root");
if (signInRoot) {
  const params = new URLSearchParams(window.location.search);
  const redirectTarget = safeRedirectPath(params.get("redirect"), "./index.html");
  let mode = "sign-in";
  const tabIn = document.getElementById("tab-sign-in");
  const tabUp = document.getElementById("tab-sign-up");
  const subBtn = document.getElementById("auth-submit-btn");
  const pwHint = document.getElementById("auth-pw-hint");
  const errEl = document.getElementById("auth-error");
  const notice = document.getElementById("redirect-notice");
  if (notice && params.get("redirect")) { notice.textContent = `After signing in, you will return to ${redirectTarget}.`; notice.hidden = false; }

  const setMode = (next) => {
    mode = next;
    tabIn?.classList.toggle("active", next === "sign-in");
    tabUp?.classList.toggle("active", next === "sign-up");
    if (subBtn) subBtn.textContent = next === "sign-in" ? "Sign In" : "Create Account";
    if (pwHint) pwHint.hidden = next !== "sign-up";
    if (errEl) errEl.hidden = true;
  };
  tabIn?.addEventListener("click", () => setMode("sign-in"));
  tabUp?.addEventListener("click", () => setMode("sign-up"));

  const done = (email, role, provider, override) => {
    setSession({ email, role, provider, signedInAt: new Date().toISOString() });
    window.location.href = override || redirectTarget;
  };
  document.getElementById("google-oauth-btn")?.addEventListener("click", () => {
    const em = document.getElementById("auth-email")?.value?.trim() || "builder@gmail.com";
    done(em, em.toLowerCase() === "contact@elifsi.com.np" ? "admin" : "user", "google");
  });
  document.getElementById("auth-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const em = String(document.getElementById("auth-email")?.value || "").trim();
    const pw = String(document.getElementById("auth-password")?.value || "");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em) || pw.length < 8) {
      if (errEl) { errEl.textContent = "Enter a valid email and an 8+ character password."; errEl.hidden = false; }
      return;
    }
    const role = em.toLowerCase() === "contact@elifsi.com.np" ? "admin" : "user";
    if (mode === "sign-up") {
      document.getElementById("auth-form-panel").hidden = true;
      document.getElementById("auth-check-email").hidden = false;
      document.getElementById("auth-activate-btn")?.addEventListener("click", () => done(em, role, "password"), { once: true });
      return;
    }
    done(em, role, "password");
  });
  document.getElementById("demo-applicant-btn")?.addEventListener("click", () => done("applicant@example.com", "user", "password", params.get("redirect") ? redirectTarget : "./careers-apply.html"));
  document.getElementById("demo-admin-btn")?.addEventListener("click", () => done("contact@elifsi.com.np", "admin", "password", params.get("redirect") ? redirectTarget : "./adminelifsi.html"));
}

// Gated Careers Apply
const applyRoot = document.getElementById("careers-apply-root");
if (applyRoot) {
  const session = getSession();
  if (!session) {
    window.location.replace(`./sign-in.html?redirect=${encodeURIComponent("./careers-apply.html" + window.location.search)}`);
  } else {
    document.getElementById("apply-user-email").textContent = session.email;
    const rp = new URLSearchParams(window.location.search).get("role");
    if (rp && document.getElementById("apply-role")) document.getElementById("apply-role").value = rp;
    document.getElementById("careers-apply-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(e.currentTarget);
      const data = loadData();
      data.applications.unshift({
        id: "app-" + Date.now(), email: session.email,
        fullName: String(fd.get("fullName") || "").trim(),
        roleOfInterest: String(fd.get("roleOfInterest") || "").trim(),
        department: String(fd.get("department") || "").trim(),
        portfolioUrl: String(fd.get("portfolioUrl") || "").trim(),
        message: String(fd.get("message") || "").trim(),
        createdAt: new Date().toISOString(),
      });
      saveData(data);
      e.currentTarget.hidden = true;
      document.getElementById("apply-success").hidden = false;
    });
  }
}

// Standalone IECHM-Matched Admin Console (/adminelifsi.html)
const adminRoot = document.getElementById("admin-root");
if (adminRoot) {
  const headerSignOut = document.getElementById("admin-header-signout");
  const session = getSession();

  if (session && headerSignOut) {
    headerSignOut.hidden = false;
    headerSignOut.addEventListener("click", () => {
      clearSession();
      window.location.href = "./index.html";
    });
  }

  if (!session) {
    window.location.replace("./sign-in.html?redirect=./adminelifsi.html");
  } else if (session.role !== "admin") {
    adminRoot.innerHTML = `
      <div class="auth-shell" style="max-width: 540px; padding-block: 48px">
        <div class="admin-kpi-card" style="cursor: default">
          <span class="annotation"><span class="idx">403</span> Restricted Area</span>
          <h1 class="font-display" style="font-size: 36px; text-transform: uppercase; margin-top: 14px">Admin access only</h1>
          <p style="margin-top: 12px; color: var(--neutral)">
            You are signed in as <strong>${escapeText(session.email)}</strong>, which isn&apos;t an Elifsi admin account. Access requires an authorized row in <code>public.admins</code>.
          </p>
          <div style="display:flex;flex-wrap:wrap;gap:12px;margin-top:22px;align-items:center">
            <a class="text-link-line" href="./index.html">← Back to the site</a>
            <button type="button" class="btn btn-outline" id="switch-admin-btn">Prototype: Sign in as Admin</button>
          </div>
        </div>
      </div>
    `;
    document.getElementById("switch-admin-btn")?.addEventListener("click", () => {
      setSession({ email: "contact@elifsi.com.np", role: "admin", provider: "password" });
      window.location.reload();
    });
  } else {
    let activeTab = new URLSearchParams(window.location.search).get("tab") || "dashboard";
    let editingSlug = null; // null | "new" | string
    let flashMsg = "";

    function setTab(nextTab, editTarget = null, flash = "") {
      activeTab = nextTab;
      editingSlug = editTarget;
      flashMsg = flash;
      renderAdmin();
    }

    function renderAdmin() {
      const data = loadData();
      const navItemsAdmin = [
        { id: "dashboard", label: "Dashboard" },
        { id: "articles", label: "Articles" },
        { id: "jobs", label: "Job openings" },
        { id: "applications", label: "Applications" },
        { id: "case-studies", label: "Case studies" },
        { id: "inquiries", label: "Project inquiries" },
      ];

      const flashHtml = flashMsg
        ? `<div class="status-box" style="padding:12px 16px;margin-bottom:20px;font-size:13.5px"><strong>Saved:</strong> ${escapeText(flashMsg)}</div>`
        : "";

      let mainHtml = "";

      if (activeTab === "dashboard") {
        mainHtml = `
          <span class="annotation"><span class="idx">01</span> Overview</span>
          <h1 class="page-title" style="margin-top: 12px; font-size: clamp(2rem, 3.6vw, 3rem)">Dashboard</h1>
          <div class="admin-kpi-grid" style="margin-top: 28px">
            <button type="button" class="admin-kpi-card" data-tab="articles">
              <span class="mono-label">Articles</span>
              <p class="admin-kpi-val">${data.articles.length}</p>
              <p style="margin:0;font-size:13px;color:var(--neutral)">in the database / code-written</p>
            </button>
            <button type="button" class="admin-kpi-card" data-tab="jobs">
              <span class="mono-label">Job openings</span>
              <p class="admin-kpi-val">${data.jobs.filter((j) => j.isOpen).length} / ${data.jobs.length}</p>
              <p style="margin:0;font-size:13px;color:var(--neutral)">roles, open or closed on Careers</p>
            </button>
            <button type="button" class="admin-kpi-card" data-tab="applications">
              <span class="mono-label">Applications</span>
              <p class="admin-kpi-val">${data.applications.length}</p>
              <p style="margin:0;font-size:13px;color:var(--neutral)">received from /careers-apply</p>
            </button>
            <button type="button" class="admin-kpi-card" data-tab="case-studies">
              <span class="mono-label">Case studies</span>
              <p class="admin-kpi-val">${data.caseStudies.length}</p>
              <p style="margin:0;font-size:13px;color:var(--neutral)">in the project portfolio CMS</p>
            </button>
            <button type="button" class="admin-kpi-card" data-tab="inquiries">
              <span class="mono-label">Project inquiries</span>
              <p class="admin-kpi-val">${data.inquiries.length}</p>
              <p style="margin:0;font-size:13px;color:var(--neutral)">received from /contact</p>
            </button>
          </div>
        `;
      } else if (activeTab === "articles") {
        if (editingSlug !== null) {
          const isNew = editingSlug === "new";
          const current = isNew
            ? { slug: "", title: "", category: "Architecture", topic: "", status: "draft", source: "database", author: "Elifsi Engineering", summary: "", takeaways: [], bodyMd: "## Section heading\n\nWrite article content in Markdown...", date: new Date().toISOString().slice(0, 10) }
            : data.articles.find((a) => a.slug === editingSlug) || data.articles[0];
          const isCodeOrigin = CODE_ARTICLES.some((c) => c.slug === current.slug);

          mainHtml = `
            <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:20px;flex-wrap:wrap">
              <div>
                <span class="annotation"><span class="idx">02</span> ArticleEditor</span>
                <h1 class="page-title" style="margin-top:8px;font-size:clamp(1.8rem,3vw,2.6rem)">${isNew ? "New article" : escapeText(current.title)}</h1>
              </div>
              <button type="button" class="btn btn-outline" id="back-to-list">← Back to Articles</button>
            </div>
            <form id="article-editor-form" style="background:var(--base);border:1px solid var(--border-strong);padding:24px;display:grid;gap:18px">
              <div class="field"><label for="ed-title">Title (H1)</label><input id="ed-title" required value="${escapeText(current.title)}" /></div>
              <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px">
                <div class="field"><label for="ed-slug">URL Slug</label><input id="ed-slug" required ${!isNew ? "readonly style=\"opacity:.65\"" : ""} value="${escapeText(current.slug)}" /></div>
                <div class="field"><label for="ed-status">Status</label>
                  <select id="ed-status">
                    <option value="draft" ${current.status === "draft" ? "selected" : ""}>Draft</option>
                    <option value="published" ${current.status === "published" ? "selected" : ""}>Published</option>
                  </select>
                </div>
                <div class="field"><label for="ed-cat">Category / Hub</label><input id="ed-cat" required value="${escapeText(current.category)}" /></div>
              </div>
              <div class="field"><label for="ed-summary">Summary (Editorial Lede)</label><textarea id="ed-summary" rows="2">${escapeText(current.summary || "")}</textarea></div>
              <div class="field"><label for="ed-takeaways">Key Takeaways (one per line)</label><textarea id="ed-takeaways" rows="2">${escapeText((current.takeaways || []).join("\n"))}</textarea></div>
              <div>
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
                  <label for="ed-body" class="mono-label">Markdown Body</label>
                  <div style="display:flex;gap:6px">
                    <button type="button" class="btn btn-outline" id="md-write-tab">Write</button>
                    <button type="button" class="btn btn-outline" id="md-preview-tab">Preview</button>
                  </div>
                </div>
                <textarea id="ed-body" rows="6" style="width:100%;font-family:var(--font-mono);font-size:13px">${escapeText(current.bodyMd || "")}</textarea>
                <div id="md-preview-box" hidden style="border:1px solid var(--border-strong);padding:16px;background:var(--base-soft)"></div>
              </div>
              <div style="display:flex;gap:12px;flex-wrap:wrap;justify-content:space-between;align-items:center">
                <button type="submit" class="btn btn-crimson">Save Article</button>
                ${!isNew ? `<button type="button" class="btn btn-outline" id="delete-article-btn" style="color:var(--accent);border-color:var(--accent)">${isCodeOrigin ? "Delete Override (Revert to Code)" : "Delete Article"}</button>` : ""}
              </div>
            </form>
          `;
        } else {
          mainHtml = `
            ${flashHtml}
            <div style="display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap;margin-bottom:24px">
              <div>
                <span class="annotation"><span class="idx">02</span> CMS</span>
                <h1 class="page-title" style="margin-top:10px;font-size:clamp(2rem,3.6vw,3rem)">Articles</h1>
              </div>
              <button type="button" class="btn btn-crimson" data-edit-article="new">+ New article</button>
            </div>
            <p style="margin:0 0 16px;font-size:13px;color:var(--neutral)">
              <span class="pill">Code</span> articles live in code; saving creates an <span class="pill">Edited code</span> database override (mirroring IECHM CMS).
            </p>
            <div class="admin-table-wrap">
              <table class="admin-table">
                <thead><tr><th>Title</th><th>Status / Source</th><th>Category</th><th>Date</th></tr></thead>
                <tbody>
                  ${data.articles
                    .map(
                      (a) => `
                    <tr>
                      <td>
                        <button type="button" data-edit-article="${escapeText(a.slug)}" style="background:none;border:0;padding:0;text-align:left;font-weight:600;color:var(--contrast);cursor:pointer;font-size:14px">${escapeText(a.title)}</button>
                        <div class="mono-label" style="margin-top:4px">${escapeText(a.slug)}</div>
                      </td>
                      <td>
                        <span class="pill ${a.status === "published" ? "pill-accent" : "pill-warn"}">${escapeText(a.status)}</span>
                        <span class="pill">${a.source === "override" ? "Edited code" : escapeText(a.source)}</span>
                      </td>
                      <td>${escapeText(a.category)}</td>
                      <td class="mono-label">${escapeText(a.date)}</td>
                    </tr>`
                    )
                    .join("")}
                </tbody>
              </table>
            </div>
          `;
        }
      } else if (activeTab === "jobs") {
        if (editingSlug !== null) {
          const isNew = editingSlug === "new";
          const current = isNew
            ? { slug: "", code: "ENG-0" + (data.jobs.length + 1), title: "", department: "Engineering", location: "Janakpur / Hybrid", type: "Full-time", isOpen: true, description: "" }
            : data.jobs.find((j) => j.slug === editingSlug) || data.jobs[0];
          mainHtml = `
            <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:20px;flex-wrap:wrap">
              <div>
                <span class="annotation"><span class="idx">03</span> JobEditor</span>
                <h1 class="page-title" style="margin-top:8px;font-size:clamp(1.8rem,3vw,2.6rem)">${isNew ? "New job opening" : escapeText(current.title)}</h1>
              </div>
              <button type="button" class="btn btn-outline" id="back-to-list">← Back to Jobs</button>
            </div>
            <form id="job-editor-form" style="background:var(--base);border:1px solid var(--border-strong);padding:24px;display:grid;gap:16px">
              <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px">
                <div class="field"><label for="job-title">Job Title</label><input id="job-title" required value="${escapeText(current.title)}" /></div>
                <div class="field"><label for="job-slug">ID (Slug)</label><input id="job-slug" required ${!isNew ? "readonly style=\"opacity:.65\"" : ""} value="${escapeText(current.slug)}" /></div>
                <div class="field"><label for="job-dept">Department</label><input id="job-dept" required value="${escapeText(current.department)}" /></div>
                <div class="field"><label for="job-loc">Location</label><input id="job-loc" required value="${escapeText(current.location)}" /></div>
                <div class="field"><label for="job-type">Type</label><input id="job-type" required value="${escapeText(current.type)}" /></div>
              </div>
              <label style="display:flex;align-items:center;gap:10px;font-size:14px">
                <input type="checkbox" id="job-open" ${current.isOpen ? "checked" : ""} /> Open — show on public Careers page
              </label>
              <div class="field"><label for="job-desc">Description</label><textarea id="job-desc" rows="4" required>${escapeText(current.description)}</textarea></div>
              <div style="display:flex;gap:12px;justify-content:space-between;flex-wrap:wrap">
                <button type="submit" class="btn btn-crimson">Save Role</button>
                ${!isNew ? `<button type="button" class="btn btn-outline" id="delete-job-btn" style="color:var(--accent);border-color:var(--accent)">Delete Role</button>` : ""}
              </div>
            </form>
          `;
        } else {
          mainHtml = `
            ${flashHtml}
            <div style="display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap;margin-bottom:24px">
              <div>
                <span class="annotation"><span class="idx">03</span> Hiring</span>
                <h1 class="page-title" style="margin-top:10px;font-size:clamp(2rem,3.6vw,3rem)">Job openings</h1>
              </div>
              <button type="button" class="btn btn-crimson" data-edit-job="new">+ New role</button>
            </div>
            <div class="admin-table-wrap">
              <table class="admin-table">
                <thead><tr><th>Role</th><th>Department</th><th>State</th><th>Quick Action</th></tr></thead>
                <tbody>
                  ${data.jobs
                    .map(
                      (j, idx) => `
                    <tr>
                      <td>
                        <button type="button" data-edit-job="${escapeText(j.slug)}" style="background:none;border:0;padding:0;text-align:left;font-weight:600;color:var(--contrast);cursor:pointer;font-size:14px">${escapeText(j.title)}</button>
                        <div class="mono-label" style="margin-top:4px">${escapeText(j.location)} · ${escapeText(j.type)}</div>
                      </td>
                      <td>${escapeText(j.department)}</td>
                      <td><span class="pill ${j.isOpen ? "pill-accent" : "pill-warn"}">${j.isOpen ? "Open" : "Closed"}</span></td>
                      <td><button type="button" class="btn btn-outline" data-toggle-job="${idx}">${j.isOpen ? "Close" : "Reopen"}</button></td>
                    </tr>`
                    )
                    .join("")}
                </tbody>
              </table>
            </div>
          `;
        }
      } else if (activeTab === "case-studies") {
        if (editingSlug !== null) {
          const isNew = editingSlug === "new";
          const current = isNew
            ? { slug: "", title: "", industry: "Startups & Founders", status: "draft", isPlaceholder: true, source: "database", challenge: "", approach: "", outcome: "", relatedCapabilities: ["web-mobile"] }
            : data.caseStudies.find((c) => c.slug === editingSlug) || data.caseStudies[0];
          mainHtml = `
            <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:20px;flex-wrap:wrap">
              <div>
                <span class="annotation"><span class="idx">05</span> CaseStudyEditor</span>
                <h1 class="page-title" style="margin-top:8px;font-size:clamp(1.8rem,3vw,2.6rem)">${isNew ? "New case study" : escapeText(current.title)}</h1>
              </div>
              <button type="button" class="btn btn-outline" id="back-to-list">← Back to Case Studies</button>
            </div>
            <form id="cs-editor-form" style="background:var(--base);border:1px solid var(--border-strong);padding:24px;display:grid;gap:16px">
              <div class="field"><label for="cs-title">Project Title</label><input id="cs-title" required value="${escapeText(current.title)}" /></div>
              <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px">
                <div class="field"><label for="cs-slug">URL Slug</label><input id="cs-slug" required ${!isNew ? "readonly style=\"opacity:.65\"" : ""} value="${escapeText(current.slug)}" /></div>
                <div class="field"><label for="cs-status">Status</label>
                  <select id="cs-status">
                    <option value="draft" ${current.status === "draft" ? "selected" : ""}>Draft</option>
                    <option value="published" ${current.status === "published" ? "selected" : ""}>Published</option>
                  </select>
                </div>
                <div class="field"><label for="cs-ind">Industry / Track</label><input id="cs-ind" required value="${escapeText(current.industry)}" /></div>
              </div>
              <label style="display:flex;align-items:center;gap:10px;font-size:14px">
                <input type="checkbox" id="cs-placeholder" ${current.isPlaceholder ? "checked" : ""} /> Template / placeholder (shows Template badge until real project metrics replace it)
              </label>
              <div class="field"><label for="cs-challenge">Challenge</label><textarea id="cs-challenge" rows="3" required>${escapeText(current.challenge)}</textarea></div>
              <div class="field"><label for="cs-approach">Approach</label><textarea id="cs-approach" rows="3" required>${escapeText(current.approach)}</textarea></div>
              <div class="field"><label for="cs-outcome">Outcome</label><textarea id="cs-outcome" rows="3" required>${escapeText(current.outcome)}</textarea></div>
              <div style="display:flex;gap:12px;justify-content:space-between;flex-wrap:wrap">
                <button type="submit" class="btn btn-crimson">Save Case Study</button>
              </div>
            </form>
          `;
        } else {
          mainHtml = `
            ${flashHtml}
            <div style="display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap;margin-bottom:24px">
              <div>
                <span class="annotation"><span class="idx">05</span> Portfolio CMS</span>
                <h1 class="page-title" style="margin-top:10px;font-size:clamp(2rem,3.6vw,3rem)">Case studies</h1>
              </div>
              <button type="button" class="btn btn-crimson" data-edit-cs="new">+ New case study</button>
            </div>
            <div class="admin-table-wrap">
              <table class="admin-table">
                <thead><tr><th>Project</th><th>Track</th><th>Flags</th></tr></thead>
                <tbody>
                  ${data.caseStudies
                    .map(
                      (c) => `
                    <tr>
                      <td>
                        <button type="button" data-edit-cs="${escapeText(c.slug)}" style="background:none;border:0;padding:0;text-align:left;font-weight:600;color:var(--contrast);cursor:pointer;font-size:14px">${escapeText(c.title)}</button>
                        <div class="mono-label" style="margin-top:4px">/projects/${escapeText(c.slug)}</div>
                      </td>
                      <td>${escapeText(c.industry)}</td>
                      <td>
                        <span class="pill ${c.status === "published" ? "pill-accent" : "pill-warn"}">${escapeText(c.status)}</span>
                        ${c.isPlaceholder ? `<span class="pill pill-warn">Template</span>` : ""}
                        <span class="pill">${escapeText(c.source)}</span>
                      </td>
                    </tr>`
                    )
                    .join("")}
                </tbody>
              </table>
            </div>
          `;
        }
      } else if (activeTab === "applications") {
        mainHtml = `
          <span class="annotation"><span class="idx">04</span> Candidates</span>
          <h1 class="page-title" style="margin:10px 0 24px;font-size:clamp(2rem,3.6vw,3rem)">Applications</h1>
          ${
            data.applications.length === 0
              ? `<div class="faq-item" style="background:var(--base);padding:24px"><p style="margin:0;color:var(--neutral)">No applications yet. Submissions from <a href="./careers-apply.html" style="color:var(--accent);text-decoration:underline">careers-apply.html</a> appear here.</p></div>`
              : `<ul class="inbox-list">
                  ${data.applications
                    .map(
                      (app) => `
                    <li style="background:var(--base)">
                      <details class="faq-item" style="border-bottom:1px solid var(--border-strong);border-top:1px solid var(--border-strong);padding:0 18px">
                        <summary>${escapeText(app.fullName)} — ${escapeText(app.roleOfInterest || app.department || "General interest")}</summary>
                        <p><strong>Email:</strong> ${escapeText(app.email)} ${app.portfolioUrl ? ` · <a href="${escapeText(app.portfolioUrl)}" target="_blank" rel="noreferrer" style="color:var(--accent)">Portfolio ↗</a>` : ""}</p>
                        <p style="margin-top:6px;white-space:pre-wrap">${escapeText(app.message)}</p>
                      </details>
                    </li>`
                    )
                    .join("")}
                </ul>`
          }
        `;
      } else if (activeTab === "inquiries") {
        mainHtml = `
          <span class="annotation"><span class="idx">06</span> Client Leads</span>
          <h1 class="page-title" style="margin:10px 0 24px;font-size:clamp(2rem,3.6vw,3rem)">Project inquiries</h1>
          ${
            data.inquiries.length === 0
              ? `<div class="faq-item" style="background:var(--base);padding:24px"><p style="margin:0;color:var(--neutral)">No project inquiries yet. Submissions from <a href="./contact.html" style="color:var(--accent);text-decoration:underline">contact.html</a> appear here.</p></div>`
              : `<ul class="inbox-list">
                  ${data.inquiries
                    .map(
                      (inq) => `
                    <li style="background:var(--base)">
                      <details class="faq-item" style="border-bottom:1px solid var(--border-strong);border-top:1px solid var(--border-strong);padding:0 18px">
                        <summary>${escapeText(inq.name)} — ${escapeText(inq.track)}</summary>
                        <p><strong>Email:</strong> ${escapeText(inq.email)}</p>
                        <p style="margin-top:6px;white-space:pre-wrap">${escapeText(inq.brief)}</p>
                      </details>
                    </li>`
                    )
                    .join("")}
                </ul>`
          }
        `;
      }

      adminRoot.innerHTML = `
        <div class="admin-layout">
          <aside class="admin-sidebar">
            <div class="mono-label" style="color:var(--accent)">Elifsi Admin</div>
            <div style="font-size:12px;color:var(--neutral);margin-top:6px;overflow:hidden;text-overflow:ellipsis">${escapeText(session.email)}</div>
            <ul class="admin-nav">
              ${navItemsAdmin
                .map(
                  (n) => `<li><button type="button" class="admin-nav-btn ${activeTab === n.id ? "active" : ""}" data-tab="${n.id}">${n.label}</button></li>`
                )
                .join("")}
            </ul>
          </aside>
          <div>${mainHtml}</div>
        </div>
      `;

      // Bind navigation + editors
      adminRoot.querySelectorAll("[data-tab]").forEach((btn) => {
        btn.addEventListener("click", () => setTab(btn.getAttribute("data-tab")));
      });
      document.getElementById("back-to-list")?.addEventListener("click", () => setTab(activeTab));

      adminRoot.querySelectorAll("[data-edit-article]").forEach((btn) => {
        btn.addEventListener("click", () => setTab("articles", btn.getAttribute("data-edit-article")));
      });
      adminRoot.querySelectorAll("[data-edit-job]").forEach((btn) => {
        btn.addEventListener("click", () => setTab("jobs", btn.getAttribute("data-edit-job")));
      });
      adminRoot.querySelectorAll("[data-edit-cs]").forEach((btn) => {
        btn.addEventListener("click", () => setTab("case-studies", btn.getAttribute("data-edit-cs")));
      });

      adminRoot.querySelectorAll("[data-toggle-job]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const idx = Number(btn.getAttribute("data-toggle-job"));
          const d = loadData();
          d.jobs[idx].isOpen = !d.jobs[idx].isOpen;
          saveData(d);
          setTab("jobs", null, `${d.jobs[idx].title} marked ${d.jobs[idx].isOpen ? "Open" : "Closed"}`);
        });
      });

      // ArticleEditor interactions
      const artForm = document.getElementById("article-editor-form");
      if (artForm) {
        const titleEl = document.getElementById("ed-title");
        const slugEl = document.getElementById("ed-slug");
        if (editingSlug === "new") {
          titleEl?.addEventListener("input", () => {
            if (slugEl) slugEl.value = slugify(titleEl.value);
          });
        }
        const bodyTa = document.getElementById("ed-body");
        const prevBox = document.getElementById("md-preview-box");
        document.getElementById("md-write-tab")?.addEventListener("click", () => {
          if (bodyTa) bodyTa.hidden = false;
          if (prevBox) prevBox.hidden = true;
        });
        document.getElementById("md-preview-tab")?.addEventListener("click", () => {
          if (bodyTa) bodyTa.hidden = true;
          if (prevBox) {
            prevBox.innerHTML = renderSimpleMarkdown(bodyTa?.value || "");
            prevBox.hidden = false;
          }
        });
        artForm.addEventListener("submit", (e) => {
          e.preventDefault();
          const d = loadData();
          const slug = slugEl.value.trim() || slugify(titleEl.value);
          const isCode = CODE_ARTICLES.some((c) => c.slug === slug);
          const nextRow = {
            slug,
            title: titleEl.value.trim(),
            status: document.getElementById("ed-status").value,
            category: document.getElementById("ed-cat").value.trim(),
            topic: document.getElementById("ed-cat").value.trim(),
            source: isCode ? "override" : "database",
            author: "Elifsi Engineering",
            summary: document.getElementById("ed-summary").value.trim(),
            takeaways: document.getElementById("ed-takeaways").value.split("\n").map((s) => s.trim()).filter(Boolean),
            bodyMd: bodyTa.value,
            date: new Date().toISOString().slice(0, 10),
          };
          const idx = d.articles.findIndex((a) => a.slug === slug);
          if (idx >= 0) d.articles[idx] = nextRow;
          else d.articles.unshift(nextRow);
          saveData(d);
          setTab("articles", null, `Saved "${nextRow.title}"`);
        });
        document.getElementById("delete-article-btn")?.addEventListener("click", () => {
          const d = loadData();
          const slug = slugEl.value;
          const origCode = CODE_ARTICLES.find((c) => c.slug === slug);
          if (origCode) {
            const idx = d.articles.findIndex((a) => a.slug === slug);
            if (idx >= 0) d.articles[idx] = structuredClone(origCode);
            saveData(d);
            setTab("articles", null, `Reverted "${slug}" to code version`);
          } else {
            d.articles = d.articles.filter((a) => a.slug !== slug);
            saveData(d);
            setTab("articles", null, `Deleted "${slug}"`);
          }
        });
      }

      // JobEditor interactions
      const jobForm = document.getElementById("job-editor-form");
      if (jobForm) {
        const jTitle = document.getElementById("job-title");
        const jSlug = document.getElementById("job-slug");
        if (editingSlug === "new") {
          jTitle?.addEventListener("input", () => {
            if (jSlug) jSlug.value = slugify(jTitle.value);
          });
        }
        jobForm.addEventListener("submit", (e) => {
          e.preventDefault();
          const d = loadData();
          const slug = jSlug.value.trim() || slugify(jTitle.value);
          const nextJob = {
            slug,
            code: d.jobs.find((j) => j.slug === slug)?.code || "ENG-0" + (d.jobs.length + 1),
            title: jTitle.value.trim(),
            department: document.getElementById("job-dept").value.trim(),
            location: document.getElementById("job-loc").value.trim(),
            type: document.getElementById("job-type").value.trim(),
            isOpen: document.getElementById("job-open").checked,
            description: document.getElementById("job-desc").value.trim(),
          };
          const idx = d.jobs.findIndex((j) => j.slug === slug);
          if (idx >= 0) d.jobs[idx] = nextJob;
          else d.jobs.unshift(nextJob);
          saveData(d);
          setTab("jobs", null, `Saved role "${nextJob.title}"`);
        });
        document.getElementById("delete-job-btn")?.addEventListener("click", () => {
          const d = loadData();
          d.jobs = d.jobs.filter((j) => j.slug !== jSlug.value);
          saveData(d);
          setTab("jobs", null, "Deleted role");
        });
      }

      // CaseStudyEditor interactions
      const csForm = document.getElementById("cs-editor-form");
      if (csForm) {
        const cTitle = document.getElementById("cs-title");
        const cSlug = document.getElementById("cs-slug");
        if (editingSlug === "new") {
          cTitle?.addEventListener("input", () => {
            if (cSlug) cSlug.value = slugify(cTitle.value);
          });
        }
        csForm.addEventListener("submit", (e) => {
          e.preventDefault();
          const d = loadData();
          const slug = cSlug.value.trim() || slugify(cTitle.value);
          const nextCs = {
            slug,
            title: cTitle.value.trim(),
            status: document.getElementById("cs-status").value,
            industry: document.getElementById("cs-ind").value.trim(),
            isPlaceholder: document.getElementById("cs-placeholder").checked,
            source: CODE_CASE_STUDIES.some((c) => c.slug === slug) ? "override" : "database",
            challenge: document.getElementById("cs-challenge").value.trim(),
            approach: document.getElementById("cs-approach").value.trim(),
            outcome: document.getElementById("cs-outcome").value.trim(),
            relatedCapabilities: ["web-mobile"],
          };
          const idx = d.caseStudies.findIndex((c) => c.slug === slug);
          if (idx >= 0) d.caseStudies[idx] = nextCs;
          else d.caseStudies.unshift(nextCs);
          saveData(d);
          setTab("case-studies", null, `Saved case study "${nextCs.title}"`);
        });
      }
    }

    renderAdmin();
  }
}
