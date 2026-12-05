import type { CSSProperties } from "react";

// Hero "system boots up" diagram (prototype: heroSchematicSVG in UI/app.js).
// Both layouts are rendered on the server; CSS shows the wide one above 640px
// and the narrow one below. HeroVisual adds the boot/settle/pause classes.

type Tier = { n: string; title: string; sub: string; accent?: boolean; nodes: [string, string, string][] };

const HERO_STACK: Tier[] = [
  { n: "01", title: "Client Interface", sub: "WEB · MOBILE · PORTALS",
    nodes: [["WEB", "Next.js App", "Next.js"], ["MOBILE", "React Native", "React Native"], ["ADMIN", "Ops Portal", "Ops Portal"]] },
  { n: "02", title: "API & Auth Bus", sub: "CONTRACTS · ROLES",
    nodes: [["GATEWAY", "REST / GraphQL", "REST / GQL"], ["AUTH", "Roles & Sessions", "Auth"], ["EDGE", "Rate Limits", "Rate Limits"]] },
  { n: "03", title: "AI & Automation", sub: "COPILOTS · QUEUES", accent: true,
    nodes: [["AI", "RAG Copilot", "RAG Copilot"], ["QUEUE", "Event Workers", "Workers"], ["SYNC", "Webhooks", "Webhooks"]] },
  { n: "04", title: "Data & Cloud", sub: "PERSISTENCE · BACKUPS",
    nodes: [["SQL", "PostgreSQL", "PostgreSQL"], ["VECTOR", "Embeddings", "Embeddings"], ["CLOUD", "Object Storage", "Storage"]] },
];

type Layout = {
  W: number; H: number; headY: number; fsHead: number; head: string;
  band: { x: number; w: number; h: number; y0: number; step: number };
  label: { numX: number; numY: number; titleX: number; titleY: number; subX: number; subY: number; fsNum: number; fsTitle: number; fsSub: number; subAnchor: "start" | "end" };
  node: { x0: number; w: number; gap: number; dy: number; h: number; tagY: number; nameY: number; fsTag: number; fsName: number; pad: number; short: boolean };
  linkToNextNode: boolean;
  bracket?: { x: number; label: string };
};

const HERO_LAYOUTS: Record<"wide" | "narrow", Layout> = {
  wide: {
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

const d = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

function Schematic({ variant }: { variant: "wide" | "narrow" }) {
  const L = HERO_LAYOUTS[variant];
  const { W, H, band: B, label: T, node: N } = L;
  const nodeX = (k: number) => N.x0 + k * (N.w + N.gap);
  const bandY = (i: number) => B.y0 + i * B.step;
  const boot = (i: number) => 150 + (HERO_STACK.length - 1 - i) * 230; // bottom layer first
  const ids = { title: `hs-title-${variant}`, desc: `hs-desc-${variant}`, grid: `hs-grid-${variant}` };

  // Header legend positions
  const cw = L.fsHead * 0.74; // mono advance (0.6em) + 0.12em letter-spacing
  const respEnd = W - B.x - 4;
  const respDot = respEnd - "RESPONSE".length * cw - 7;
  const reqEnd = respDot - 16;
  const reqDot = reqEnd - "REQUEST".length * cw - 7;
  const dotY = L.headY - L.fsHead * 0.35;

  const links = [];
  for (let i = 0; i < HERO_STACK.length - 1; i++) {
    for (let k = 0; k < 3; k++) {
      const x = nodeX(k) + N.w / 2;
      const y1 = bandY(i) + N.dy + N.h;
      const y2 = L.linkToNextNode ? bandY(i + 1) + N.dy : bandY(i + 1);
      const len = y2 - y1;
      const down = k !== 1; // outer columns carry requests down, middle carries responses up
      const pair = down ? i : HERO_STACK.length - 2 - i; // requests cascade top → bottom, responses bottom → top
      const delay = 1500 + pair * 520 + k * 260;
      links.push(
        <line key={`l${i}${k}`} x1={x} y1={y1} x2={x} y2={y2} className="hs-link" style={d(boot(i) + 160)} />,
        <circle
          key={`p${i}${k}`}
          cx={x}
          cy={down ? y1 : y2}
          r="3.5"
          className={`hs-pkt ${down ? "hs-req" : "hs-resp"}`}
          style={{ "--len": `${down ? len : -len}px`, "--pd": `${delay}ms` } as CSSProperties}
        />,
      );
    }
  }

  let bracket = null;
  if (L.bracket) {
    const bx = L.bracket.x;
    const top = bandY(0);
    const bottom = bandY(HERO_STACK.length - 1) + B.h;
    const mid = (top + bottom) / 2;
    bracket = (
      <g className="hs-bracket" style={d(boot(0) + 320)}>
        <path d={`M${bx - 10} ${top}H${bx}V${bottom}H${bx - 10}`} className="hs-bracket-line" />
        <text x={bx + 16} y={mid} transform={`rotate(90 ${bx + 16} ${mid})`} textAnchor="middle" className="hs-mono hs-num" fontSize="10">
          {L.bracket.label}
        </text>
      </g>
    );
  }

  return (
    <svg
      className={`hero-schematic hs-${variant}`}
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-labelledby={`${ids.title} ${ids.desc}`}
      xmlns="http://www.w3.org/2000/svg"
    >
      <title id={ids.title}>Elifsi software system architecture</title>
      <desc id={ids.desc}>
        Four layers Elifsi builds and owns end to end: client interface (web, mobile, admin), API and auth bus, AI and
        automation engine, and data and cloud persistence. Requests flow down through the layers and responses flow back up.
      </desc>
      <defs>
        <pattern id={ids.grid} width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M24 0H0V24" fill="none" className="hs-gridline" />
        </pattern>
      </defs>
      <rect width={W} height={H} fill={`url(#${ids.grid})`} />

      <g className="hs-head">
        <text x={B.x + 4} y={L.headY} className="hs-mono" fontSize={L.fsHead}>{L.head}</text>
        <circle cx={reqDot} cy={dotY} r="3" className="hs-req" />
        <text x={reqEnd} y={L.headY} textAnchor="end" className="hs-mono" fontSize={L.fsHead}>REQUEST</text>
        <circle cx={respDot} cy={dotY} r="3" className="hs-resp" />
        <text x={respEnd} y={L.headY} textAnchor="end" className="hs-mono" fontSize={L.fsHead}>RESPONSE</text>
      </g>

      {HERO_STACK.map((tier, i) => {
        const y = bandY(i);
        return (
          <g key={tier.n} className="hs-tier" style={d(boot(i))}>
            <rect x={B.x} y={y} width={B.w} height={B.h} rx="14" className="hs-band" />
            {tier.accent ? <rect x={B.x} y={y + 14} width="3" height={B.h - 28} rx="1.5" className="hs-accent" /> : null}
            <text x={T.numX} y={y + T.numY} className="hs-mono hs-num" fontSize={T.fsNum}>{tier.n}</text>
            <text x={T.titleX} y={y + T.titleY} className="hs-title" fontSize={T.fsTitle}>{tier.title}</text>
            <text x={T.subX} y={y + T.subY} textAnchor={T.subAnchor} className="hs-mono" fontSize={T.fsSub}>{tier.sub}</text>
          </g>
        );
      })}

      {links}
      {bracket}

      {HERO_STACK.map((tier, i) => {
        const y = bandY(i) + N.dy;
        return tier.nodes.map(([tag, name, short], k) => {
          const x = nodeX(k);
          const hot = tier.accent && k === 0;
          return (
            <g key={`${tier.n}-${tag}`} className="hs-node" style={d(boot(i) + 80 + k * 60)}>
              <rect x={x} y={y} width={N.w} height={N.h} rx="10" className={hot ? "hs-node-box is-hot" : "hs-node-box"} />
              <text x={x + N.pad} y={y + N.tagY} className={hot ? "hs-mono hs-num" : "hs-mono"} fontSize={N.fsTag}>{tag}</text>
              <text x={x + N.pad} y={y + N.nameY} className="hs-name" fontSize={N.fsName}>{N.short ? short : name}</text>
              <circle cx={x + N.w - N.pad + 4} cy={y + N.tagY - 3} r="2.5" className={hot ? "hs-req" : "hs-dot"} />
            </g>
          );
        });
      })}
    </svg>
  );
}

export function HeroSchematic() {
  return (
    <>
      <Schematic variant="wide" />
      <Schematic variant="narrow" />
    </>
  );
}
