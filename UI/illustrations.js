// Elifsi code-drawn page-header illustrations.
// One SVG scene per inner page, drawn in the brand system (ink, grey grounds,
// crimson accents, mono labels). Animates in when visible: transform/opacity
// only, and only when <html class="motion"> (skipped for reduced motion).
// Loaded after app.js on inner pages; styles live in illustrations.css.
(() => {
  const W = 560, H = 400;
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  // ---- Primitives -------------------------------------------------------
  // d = boot delay (ms). Everything with il-a fades/rises in at its delay.
  const a = (d, inner) => `<g class="il-a" style="--d:${d}ms">${inner}</g>`;
  const mono = (x, y, t, o = {}) =>
    `<text x="${x}" y="${y}" class="il-mono${o.hot ? " il-hot" : ""}" font-size="${o.fs || 9}"${o.end ? ' text-anchor="end"' : ""}${o.mid ? ' text-anchor="middle"' : ""}>${esc(t)}</text>`;
  const title = (x, y, t, fs = 13, o = {}) =>
    `<text x="${x}" y="${y}" class="il-title" font-size="${fs}"${o.mid ? ' text-anchor="middle"' : ""}${o.end ? ' text-anchor="end"' : ""}>${esc(t)}</text>`;
  const box = (x, y, w, h, o = {}) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.r ?? 10}" class="il-box${o.hot ? " is-hot" : ""}${o.soft ? " is-soft" : ""}${o.ink ? " is-ink" : ""}"/>`;
  const bar = (x, y, w, o = {}) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${o.h || 6}" rx="${(o.h || 6) / 2}" class="${o.hot ? "il-fill-hot" : o.ink ? "il-fill-ink" : "il-fill"}"/>`;
  const dot = (x, y, r = 3, o = {}) =>
    `<circle cx="${x}" cy="${y}" r="${r}" class="${o.hot ? "il-fill-hot" : o.ink ? "il-fill-ink" : "il-fill"}${o.blink ? " il-blink" : ""}"/>`;
  const card = (x, y, w, h, tag, name, o = {}) =>
    box(x, y, w, h, o) + mono(x + 14, y + 20, tag, { hot: o.hot }) + (name ? title(x + 14, y + 39, name, o.fs || 13) : "");
  // Straight dashed link that draws in, plus an optional looping packet.
  const link = (x1, y1, x2, y2, d, pkt) => {
    const horiz = y1 === y2;
    const len = horiz ? x2 - x1 : y2 - y1;
    let s = `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="il-link ${horiz ? "is-h" : "is-v"}" style="--d:${d}ms"/>`;
    if (pkt) {
      const tx = horiz ? len : 0, ty = horiz ? 0 : len;
      s += `<circle cx="${x1}" cy="${y1}" r="3.5" class="il-pkt ${pkt.ink ? "il-fill-ink" : "il-fill-hot"}" style="--tx:${tx}px;--ty:${ty}px;--pd:${pkt.d}ms"/>`;
    }
    return s;
  };
  // Window chrome (browser / app frame)
  const windowFrame = (x, y, w, h, label) =>
    box(x, y, w, h, { r: 12 }) +
    `<line x1="${x}" y1="${y + 26}" x2="${x + w}" y2="${y + 26}" class="il-rule"/>` +
    dot(x + 14, y + 13, 3) + dot(x + 25, y + 13, 3) + dot(x + 36, y + 13, 3) +
    (label ? mono(x + w - 14, y + 17, label, { end: true, fs: 8 }) : "");
  const phone = (x, y, w, h) =>
    box(x, y, w, h, { r: 22, ink: true }) + box(x + 6, y + 6, w - 12, h - 12, { r: 17 }) +
    `<rect x="${x + w / 2 - 18}" y="${y + 12}" width="36" height="6" rx="3" class="il-fill-ink"/>`;
  // Sparkline revealed by a wiping cover (transform only)
  const spark = (x, y, w, h, pts, d, hot = true) => {
    const step = w / (pts.length - 1);
    const p = pts.map((v, i) => `${(x + i * step).toFixed(1)},${(y + h - v * h).toFixed(1)}`).join(" ");
    return `<polyline points="${p}" class="il-line${hot ? " is-hot" : ""}"/>` +
      `<rect x="${x - 2}" y="${y - 4}" width="${w + 6}" height="${h + 8}" class="il-cover" style="--d:${d}ms"/>`;
  };
  const bars = (x, y, w, h, vals, d, hotIdx = -1) => {
    const bw = w / vals.length;
    return vals.map((v, i) =>
      `<rect x="${(x + i * bw + 2).toFixed(1)}" y="${(y + h - v * h).toFixed(1)}" width="${(bw - 4).toFixed(1)}" height="${(v * h).toFixed(1)}" rx="2" class="il-grow ${i === hotIdx ? "il-fill-hot" : "il-fill-ink2"}" style="--d:${d + i * 50}ms"/>`
    ).join("");
  };
  const check = (cx, cy, d) =>
    a(d, `<circle cx="${cx}" cy="${cy}" r="9" class="il-fill-hot"/><path d="M${cx - 4} ${cy}l3 3 5-6" class="il-tick"/>`);
  const lock = (x, y, hot = true) =>
    `<path d="M${x + 4} ${y + 9}v-3a6 6 0 0 1 12 0v3" class="il-stroke${hot ? " is-hot" : ""}"/>` +
    `<rect x="${x}" y="${y + 9}" width="20" height="15" rx="3" class="${hot ? "il-fill-hot" : "il-fill-ink"}"/>`;
  const gauge = (cx, cy, r, val, label, metric, d) => {
    const ang = -90 + val * 180; // needle angle
    return a(d,
      `<path d="M${cx - r} ${cy}A${r} ${r} 0 0 1 ${cx + r} ${cy}" class="il-arc"/>` +
      `<path d="M${cx - r} ${cy}A${r} ${r} 0 0 1 ${(cx + r * Math.cos(Math.PI * 0.7)).toFixed(1)} ${(cy - r * Math.sin(Math.PI * 0.7)).toFixed(1)}" class="il-arc is-hot"/>` +
      `<g class="il-needle" style="--rot:${ang}deg;--d:${d + 200}ms;transform-origin:${cx}px ${cy}px"><line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy - r + 10}" class="il-needle-line"/></g>` +
      dot(cx, cy, 4, { ink: true }) +
      mono(cx, cy + 24, metric, { mid: true, fs: 10, hot: true }) + title(cx, cy + 42, label, 12, { mid: true }));
  };

  // ---- Scenes -----------------------------------------------------------
  const SCENES = {
    "service-web-mobile": () =>
      a(0, windowFrame(24, 44, 380, 268, "APP.ELIFSI.DEV")) +
      a(150, box(36, 82, 86, 218, { soft: true }) + bar(48, 98, 52, { hot: true }) + bar(48, 118, 60) + bar(48, 138, 44) + bar(48, 158, 56)) +
      a(250, card(136, 82, 254, 120, "REVENUE", "Weekly active")) + spark(150, 140, 226, 46, [0.2, 0.35, 0.3, 0.55, 0.5, 0.72, 0.65, 0.9], 700) +
      a(350, card(136, 214, 122, 86, "USERS", "12.4k") + card(268, 214, 122, 86, "UPTIME", "99.9%")) +
      a(450, phone(392, 96, 144, 262)) +
      a(600, bar(410, 140, 70, { hot: true }) + box(410, 158, 108, 56, { soft: true, r: 8 }) + bar(410, 228, 96) + bar(410, 244, 74) + box(410, 262, 108, 56, { soft: true, r: 8 })),

    "service-ai-systems": () =>
      a(0, mono(24, 34, "GROUNDED RETRIEVAL · ACCESS-AWARE")) +
      a(100, card(24, 70, 140, 58, "DOC", "Policies.pdf") + card(24, 140, 140, 58, "DOC", "Pricing.md") + card(24, 210, 140, 58, "DB", "Orders")) +
      link(164, 169, 214, 169, 500, { d: 1300 }) +
      a(300, box(214, 104, 150, 130, { hot: true }) + mono(230, 126, "AI · COPILOT", { hot: true }) + title(230, 150, "RAG Copilot", 15) + bar(230, 170, 110) + bar(230, 186, 84) + bar(230, 202, 98, { hot: true })) +
      link(364, 169, 414, 169, 600, { d: 1800 }) +
      a(450, card(414, 118, 122, 102, "ANSWER", "Cited") + bar(428, 178, 80) + bar(428, 194, 60)) + check(522, 136, 900) +
      a(550, box(214, 262, 150, 52, { soft: true }) + lock(230, 274) + mono(260, 286, "ACCESS POLICY") + mono(260, 302, "PRE-RETRIEVAL", { fs: 8 })) +
      link(289, 234, 289, 262, 700),

    "service-automation": () =>
      a(0, mono(24, 34, "SPREADSHEET → QUEUE → PORTAL")) +
      a(100, box(24, 70, 150, 230) + Array.from({ length: 7 }, (_, r) => `<line x1="24" y1="${100 + r * 28}" x2="174" y2="${100 + r * 28}" class="il-rule"/>`).join("") +
        `<line x1="74" y1="70" x2="74" y2="300" class="il-rule"/><line x1="124" y1="70" x2="124" y2="300" class="il-rule"/>` + mono(36, 90, "SHEET_FINAL_v7", { fs: 8 }) + `<rect x="76" y="158" width="46" height="24" class="il-err"/>`) +
      link(174, 185, 224, 185, 400, { d: 1200 }) +
      a(350, box(224, 96, 120, 178, { soft: true }) + mono(238, 118, "EVENT QUEUE") +
        [0, 1, 2, 3].map((i) => box(238, 132 + i * 34, 92, 26, { r: 6, hot: i === 0 }) + mono(248, 149 + i * 34, `JOB-${410 + i}`, { fs: 8, hot: i === 0 })).join("")) +
      link(344, 185, 394, 185, 600, { d: 1700 }) +
      a(500, card(394, 70, 142, 230, "PORTAL", "Ops dashboard")) + bars(410, 130, 110, 90, [0.4, 0.55, 0.5, 0.7, 0.62, 0.85], 900, 5) +
      a(700, bar(410, 240, 96) + bar(410, 256, 70) + bar(410, 272, 84, { hot: true })),

    "service-squads": () => {
      const lanes = [["DESIGN", 110], ["FRONTEND", 170], ["BACKEND", 230], ["AI", 290]];
      let s = a(0, mono(24, 34, "ONE TEAM · ONE REPOSITORY · WEEKLY STAGING"));
      s += a(100, `<line x1="60" y1="70" x2="500" y2="70" class="il-main"/>` + mono(24, 74, "MAIN", { hot: true }));
      lanes.forEach(([name, y], i) => {
        const x0 = 90 + i * 30, x1 = 380 + i * 22;
        s += a(200 + i * 120, mono(24, y + 4, name) +
          `<path d="M${x0} 70V${y - 14}q0 14 14 14H${x1 - 14}q14 0 14 -14V70" class="il-branch"/>` +
          [0.25, 0.5, 0.75].map((t) => dot(x0 + 14 + (x1 - x0 - 28) * t, y, 4.5, { ink: true })).join(""));
      });
      s += a(800, [140, 260, 380, 500].map((x, i) => dot(x, 70, 6, { hot: true }) + mono(x, 56, `W${i + 1}`, { mid: true, fs: 8 })).join(""));
      s += a(950, box(330, 316, 206, 48, { hot: true }) + mono(346, 336, "STAGING", { hot: true }) + title(346, 354, "Shipped every week", 12));
      return s;
    },

    "service-maintenance": () =>
      a(0, mono(24, 34, "PRODUCTION · 24/7 MONITORING")) +
      a(100, card(24, 56, 340, 176, "UPTIME · 30 DAYS", "99.98%", { fs: 18 })) + spark(40, 120, 306, 90, [0.86, 0.88, 0.87, 0.9, 0.89, 0.91, 0.6, 0.9, 0.92, 0.91, 0.93, 0.92], 600) +
      a(250, box(24, 246, 340, 70) + mono(40, 268, "SERVICES") +
        Array.from({ length: 14 }, (_, i) => dot(46 + i * 22, 292, 6, { hot: i === 9, blink: i === 9 })).join("")) +
      a(400, card(380, 56, 156, 260, "ALERTS", "Timeline")) +
      [["02:14", "Latency spike", true], ["02:16", "Auto-scaled", false], ["02:21", "Resolved", false], ["09:00", "Patch applied", false]]
        .map(([t, l, hot], i) => a(550 + i * 120, dot(398, 120 + i * 48, 4, { hot }) + mono(410, 116 + i * 48, t, { fs: 8 }) + title(410, 133 + i * 48, l, 11))).join("") +
      a(300, `<line x1="398" y1="124" x2="398" y2="264" class="il-rule"/>`),

    "partner-startups": () => {
      let s = a(0, mono(24, 34, "IDEA → MVP → V1 → SCALE"));
      s += a(100, phone(40, 60, 150, 300)) + a(300, mono(60, 106, "V1 · LIVE", { hot: true }) + title(60, 126, "Onboarding", 13) + box(56, 140, 118, 74, { soft: true, r: 10 }) + bar(60, 228, 100) + bar(60, 244, 78) + `<rect x="60" y="264" width="110" height="30" rx="15" class="il-fill-hot"/>`);
      s += a(200, `<line x1="236" y1="210" x2="530" y2="210" class="il-rule"/>`);
      [["IDEA", "Discovery"], ["MVP", "Validate"], ["V1", "Paying users"], ["SCALE", "Grow team"]].forEach(([t, l], i) => {
        const x = 250 + i * 92;
        s += a(450 + i * 150, dot(x, 210, i === 2 ? 8 : 6, { hot: i <= 2, ink: i > 2 }) + mono(x, 186, t, { mid: true, hot: i === 2 }) + title(x, 240, l, 11, { mid: true }));
      });
      s += a(1100, box(236, 270, 300, 60, { soft: true }) + mono(252, 292, "CODEBASE") + title(252, 314, "Built to keep, not throw away", 12));
      return s;
    },

    "partner-enterprise": () =>
      a(0, mono(24, 34, "PRIVATE AI · AUDITED ACCESS")) +
      a(100, box(120, 60, 320, 230, { soft: true }) + mono(136, 82, "TENANT · ORG-01")) +
      a(250, box(150, 96, 260, 170) + mono(166, 118, "IDENTITY · SSO") + bar(166, 132, 180) + bar(166, 148, 130)) +
      a(400, box(180, 168, 200, 78, { hot: true }) + lock(196, 182) + mono(226, 196, "ROLE: FINANCE", { hot: true }) + title(226, 214, "Scoped access", 12)) +
      a(550, card(24, 310, 250, 62, "AUDIT LOG", "Every action recorded")) +
      a(650, card(286, 310, 250, 62, "DATA", "Stays in your cloud")) +
      link(280, 266, 280, 310, 700, { d: 1500, ink: true }),

    "partner-smbs": () =>
      a(0, mono(24, 34, "INVOICES · LEDGER · ONE PORTAL")) +
      a(100, card(24, 56, 220, 270, "INVOICE", "#INV-2041")) +
      a(250, [["Design sprint", "1,200"], ["Build · Week 3", "3,400"], ["Hosting", "180"]].map(([l, v], i) =>
        title(40, 132 + i * 34, l, 11) + mono(228, 132 + i * 34, v, { end: true, fs: 10 }) + `<line x1="40" y1="${142 + i * 34}" x2="228" y2="${142 + i * 34}" class="il-rule"/>`).join("") +
        mono(40, 260, "TOTAL") + title(228, 262, "4,780", 18, { end: true }) + box(40, 280, 120, 30, { hot: true, r: 15 }) + mono(100, 299, "PAID", { mid: true, fs: 9 })) +
      link(244, 190, 300, 190, 500, { d: 1300 }) +
      a(450, card(300, 56, 236, 270, "LEDGER", "Synced")) +
      [0, 1, 2, 3, 4].map((i) => a(600 + i * 100, bar(318, 124 + i * 36, 120 - (i % 3) * 20))).join("") +
      [0, 1, 2, 3, 4].map((i) => check(510, 127 + i * 36, 800 + i * 100)).join(""),

    "partner-agencies": () =>
      a(0, mono(24, 34, "YOUR BRAND ON TOP · OUR ENGINEERING UNDERNEATH")) +
      a(100, box(60, 110, 360, 240, { soft: true }) + mono(76, 302, "ENGINEERING · ELIFSI") + bar(76, 316, 180) + bar(76, 332, 120)) +
      a(350, windowFrame(130, 60, 380, 220, "CLIENT.COM")) +
      a(500, box(150, 104, 54, 54, { hot: true, r: 14 }) + mono(150, 176, "YOUR LOGO", { fs: 8 }) + title(220, 124, "Client portal", 16) + bar(220, 140, 200) + bar(220, 156, 150)) +
      a(650, box(150, 196, 110, 66, { soft: true }) + box(270, 196, 110, 66, { soft: true }) + box(390, 196, 102, 66, { soft: true })) +
      a(850, mono(500, 300, "WHITE-LABEL", { end: true, hot: true })),

    "partner-governments": () =>
      a(0, mono(24, 34, "ACCESSIBLE · MULTILINGUAL · SECURE")) +
      a(100, windowFrame(24, 56, 512, 300, "PORTAL.GOV")) +
      a(250, `<path d="M60 150h80M64 150v-34M80 150v-34M96 150v-34M112 150v-34M128 150v-34M58 116h84l-42-22z" class="il-stroke"/>`) +
      a(350, title(170, 118, "Apply for a permit", 20) + bar(170, 134, 260) + bar(170, 150, 200)) +
      a(450, box(410, 96, 56, 22, { hot: true, r: 11 }) + mono(438, 111, "EN", { mid: true }) + box(470, 96, 56, 22, { r: 11 }) + mono(498, 111, "NE", { mid: true })) +
      a(550, [0, 1, 2].map((i) => box(48 + i * 162, 186, 150, 110, { soft: true }) + mono(62 + i * 162, 208, ["STEP 1", "STEP 2", "STEP 3"][i], { hot: i === 0 }) + bar(62 + i * 162, 224, 100) + bar(62 + i * 162, 240, 70)).join("")) +
      a(750, box(48, 310, 140, 32, { r: 16 }) + `<circle cx="66" cy="326" r="8" class="il-stroke is-hot"/>` + mono(82, 330, "WCAG 2.2 AA", { hot: true })),

    "partner-individuals": () =>
      a(0, mono(24, 34, "YOUR IDEA · CLEAN CODE · YOURS TO KEEP")) +
      a(100, box(24, 56, 340, 250, { ink: true, r: 12 }) + dot(40, 72, 3) + dot(51, 72, 3) + dot(62, 72, 3)) +
      [["$ npm create tool", false], ["✓ scaffolded 14 files", false], ["$ npm test", false], ["✓ 32 passing", true], ["$ git push origin main", false], ["✓ deployed", true]]
        .map(([l, hot], i) => a(300 + i * 160, `<text x="44" y="${110 + i * 28}" class="il-term${hot ? " is-hot" : ""}" font-size="12">${esc(l)}</text>`)).join("") +
      a(1300, `<rect x="44" y="270" width="8" height="14" class="il-fill-hot il-blink"/>`) +
      a(400, card(380, 96, 156, 96, "FILE", "script.ts") + bar(394, 156, 110) + bar(394, 170, 80)) +
      a(600, card(380, 206, 156, 100, "README", "Documented") + bar(394, 266, 120) + bar(394, 280, 90)),

    "insight-architecture": () => {
      const tiers = ["Client Interface", "API & Auth", "AI & Automation", "Data & Cloud"];
      let s = a(0, mono(24, 34, "SINGLE-TEAM OWNERSHIP"));
      tiers.forEach((t, i) => {
        const y = 336 - i * 70; // bottom → top
        s += a(150 + i * 180, box(70, y - 48, 400, 56, { hot: i === 1 }) + mono(88, y - 24, `0${4 - i}`, { hot: true }) + title(116, y - 22, tiers[3 - i], 14));
        if (i < 3) s += link(270, y - 62, 270, y - 48, 300 + i * 180, null);
      });
      s += a(950, `<path d="M492 78h16v266h-16" class="il-stroke is-hot"/>` + `<text x="526" y="211" class="il-mono il-hot" font-size="10" transform="rotate(90 526 211)" text-anchor="middle">ONE TEAM</text>`);
      return s;
    },

    "insight-ai-systems": () => {
      const steps = [["QUERY", "User asks"], ["AUTH", "Check role"], ["RETRIEVE", "Hybrid search"], ["MODEL", "Grounded"], ["ANSWER", "With sources"]];
      let s = a(0, mono(24, 34, "PERMISSIONS BEFORE PROMPTS"));
      steps.forEach(([t, l], i) => {
        const x = 24 + i * 106;
        s += a(150 + i * 150, card(x, 150, 94, 84, t, null, { hot: i === 1 }) + title(x + 14, 206, l, 11));
        if (i < 4) s += link(x + 94, 192, x + 106, 192, 250 + i * 150, { d: 1200 + i * 260 });
      });
      s += a(950, lock(130, 254) + mono(158, 270, "DETERMINISTIC ACCESS CHECK", { hot: true }));
      return s;
    },

    "insight-automation": () =>
      a(0, mono(24, 34, "IDEMPOTENT WEBHOOKS · RETRY WITH AUDIT")) +
      a(100, card(24, 150, 110, 80, "WEBHOOK", "Payment")) +
      link(134, 190, 184, 190, 300, { d: 1200 }) +
      a(250, box(184, 130, 140, 120, { soft: true }) + mono(198, 150, "QUEUE") + [0, 1, 2].map((i) => box(198, 162 + i * 26, 112, 20, { r: 5, hot: i === 0 })).join("")) +
      link(324, 190, 374, 190, 450, { d: 1600 }) +
      a(400, card(374, 150, 110, 80, "WORKER", "Process")) +
      a(600, `<path d="M429 150v-40H254v20" class="il-branch"/>` + mono(342, 100, "RETRY ×3", { mid: true, hot: true })) +
      link(429, 230, 429, 290, 700, { d: 2000 }) +
      a(800, card(354, 290, 150, 60, "POSTGRESQL", "Single source")) +
      a(900, card(24, 290, 200, 60, "AUDIT LOG", "Every attempt kept")),

    "insight-performance-seo": () =>
      a(0, mono(24, 34, "CORE WEB VITALS · MEASURED FROM SPRINT 1")) +
      gauge(110, 200, 70, 0.22, "Largest paint", "LCP 1.4s", 150) +
      gauge(280, 200, 70, 0.18, "Interaction", "INP 90ms", 350) +
      gauge(450, 200, 70, 0.12, "Layout shift", "CLS 0.02", 550) +
      a(800, box(24, 300, 512, 56, { soft: true }) + mono(40, 322, "<script type=\"application/ld+json\">", { fs: 9 }) + bar(40, 334, 260, { hot: true })),
  };

  // ---- Mount -------------------------------------------------------------
  const page = (location.pathname.split("/").pop() || "").replace(/\.html$/, "");
  const scene = SCENES[page];
  const header = document.querySelector(".page-header .frame");
  if (!scene || !header) return;

  const text = document.createElement("div");
  text.className = "ph-text";
  // A header photo (Unsplash placeholder, chosen over the drawn scene for now)
  // takes the right-hand column instead of the SVG. Remove the photo's
  // <figure class="page-photo"> from the page to bring the drawing back.
  const photo = header.querySelector(".page-photo");
  if (photo) photo.remove();
  while (header.firstChild) text.appendChild(header.firstChild);
  if (photo) {
    header.append(text, photo);
    header.closest(".page-header").classList.add("has-illo", "has-photo");
    return;
  }
  const fig = document.createElement("figure");
  fig.className = "illo";
  fig.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Illustration: ${esc(header.ownerDocument.title.split(" — ")[0])}" xmlns="http://www.w3.org/2000/svg">
    <defs><pattern id="il-grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" class="il-gridline"/></pattern></defs>
    <rect width="${W}" height="${H}" fill="url(#il-grid)"/>${scene()}</svg>`;
  header.append(text, fig);
  header.closest(".page-header").classList.add("has-illo");

  if (!document.documentElement.classList.contains("motion")) { fig.classList.add("is-on"); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting && !fig.classList.contains("is-on")) {
        void fig.offsetWidth;
        fig.classList.add("is-on");
      }
      fig.classList.toggle("is-paused", !e.isIntersecting);
    });
  }, { threshold: 0.25 });
  io.observe(fig);
})();
