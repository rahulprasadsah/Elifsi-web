# AGENTS.md: Elifsi website (handover for AI coding agents)

Read this first. It replaces the long design conversation (Nov–Dec 2026) that produced the current UI and the build plan. Keep it up to date when something important changes.

---

## 1. What this project is

The marketing website + careers + admin panel for **Elifsi Technologies Private Limited** (Janakpur, Nepal): a software engineering company building web/mobile apps, AI systems, automation, dedicated squads and maintenance for individuals, startups, SMBs, agencies, enterprises and governments. It also presents Elifsi's own product, **Evrry** (an AI-concierge super app).

- **Domain:** `https://elifsi.com.np` (`www` redirects to it). Contact: `contact@elifsi.com.np`.
- **Tagline:** "Building Software. Creating Possibilities." Hero headline: "Engineering software that scales with you."
- **Owner/user:** the founder (writes in short, informal English; prefers plain explanations, one decision at a time, and seeing changes verified in the browser).

## 2. Current status (2026-12-04, Phase 0 done)

| Stage | State |
|---|---|
| UI prototype (`UI/`) | **Complete.** Static HTML/CSS/JS, the visual source of truth. |
| Planning docs (`docs/`) | **Complete.** PRD, technical design, data model, page map, deployment. |
| Production app (`web/`, Next.js + Firebase) | **Phase 0 done** (not committed yet): Next.js 16.5.0 app, design system + fonts ported, folder structure, placeholder home. No Firebase yet. **Next: Phase 1.** |
| Git | 2 commits on `master`; Phase 0 work in `web/` is uncommitted. |

### Next steps (from `docs/PRD.md` §9; ≈12–16 working days total)
0. ~~Setup: Next.js 16 app in `web/`, port `UI/styles.css` + fonts, env files.~~ Done. (Firebase dev project moves to Phase 2.)
1. Rebuild the 26 public pages as routes/components (see `docs/PAGE-MAP.md`).
2. Firebase Auth (email/password + Google) with server session cookies.
3. Careers: jobs from Firestore, apply form with CV upload to Storage, limits, emails.
4. Admin panel: dashboard, jobs, applications pipeline, enquiries, articles.
5. Contact + Evrry forms: Firestore + Resend email + Turnstile.
6. SEO (metadata, sitemap, robots, JSON-LD) + Privacy, Terms, 404.
7. Tests (Vitest, Firebase rules tests on emulator, Playwright).
8. Launch on Vercel; Cloudflare DNS; Resend domain verification.

### Waiting on the user
- Firebase **dev** project web config (safe to paste in chat).
- Service-account key: the user puts it into `web/.env.local` / Vercel themselves. **Never ask for it in chat, never commit it.**
- Confirm PRD §8 assumptions. The defaults if silent: Firestore region `asia-south1` (Mumbai, permanent); first admin `contact@elifsi.com.np`; sign-in required to apply; retention 12 months (applications) / 24 months (enquiries); Blaze plan treated as enabled.

## 3. Where things are

```
AGENTS.md / CLAUDE.md   This handover (CLAUDE.md just imports this file)
docs/
  PRD.md                What v1 must do, priorities, assumptions, estimate
  TECHNICAL-DESIGN.md   Stack, folder layout, auth/session flow, request flows, security, tests, IECHM→Firebase mapping
  DATA-MODEL.md         Firestore collections/fields, indexes, Storage paths, draft security rules
  PAGE-MAP.md           Every UI/*.html page and the Next.js route it becomes; admin + API routes
  DEPLOYMENT.md         Firebase setup, env vars, Cloudflare DNS, Resend, Turnstile, release + launch checklist
  design-direction.md   Original design principles (light-first, crimson accent, claims stay true)
UI/                     Static prototype (reference; not deployed)
brand identites/        Brand files (logo source: "Elifsi logo.png"; copy changes into UI/assets/elifsi-logo.png)
.claude/launch.json     Preview servers: "elifsi-ui" serves UI/ on :5173 (python http.server); "elifsi-web" runs the Next.js dev server on :3000
web/                    The Next.js app (see §4a)
```

**Reference implementation:** `/home/rahul/codes/iechm` is a production Next.js 16 site with the same workflow (auth, gated careers apply, `/admin` CMS for jobs/articles/case studies, Resend email, rate limits, Vitest + Playwright). It uses **Supabase**; Elifsi uses **Firebase**. Reuse its structure, helpers (`escape-html`, `resend`, `seo`, `structured-data`, `redirect`, limits) and tests, and swap the data layer. **Next.js 16 has breaking changes** (e.g. `middleware.ts` → `proxy.ts`); read `node_modules/next/dist/docs/` before writing framework code.

## 4. Chosen stack (decided)

Next.js 16 (App Router, TS, React 19) on **Vercel** (region `bom1`) · **Firebase** Auth + Firestore + Storage (Blaze) · firebase-admin on the server · **Resend** email · **Cloudflare Turnstile** · **Cloudflare DNS** (Vercel records set to *DNS only*) · Vercel Web Analytics · existing `UI/styles.css` as global CSS (no Tailwind) · fonts via `next/font/local` from `UI/assets/fonts`. Details in `docs/TECHNICAL-DESIGN.md`.

## 4a. The Next.js app (`web/`): how Phase 0 set it up

- **Versions:** `next` **16.5.0** (pinned), React 19.3. IECHM is on 16.3.4, but 16.0–16.4.4 has critical security advisories, so don't downgrade to match it. Read `web/node_modules/next/dist/docs/` before writing framework code (`web/AGENTS.md`, written by `next dev`, says the same).
- **Styles:** `web/src/styles/globals.css` = `UI/styles.css` minus the `@font-face` block. The only other change is the 4 font tokens in `:root` (`--font`, `--serif`, `--mono`, `--font-mono`), which now point at next/font variables. When the prototype CSS changes, copy it over the same way. `admin.css` is copied but not wired up yet (Phase 4).
- **Fonts:** `web/src/app/fonts.ts`, `next/font/local`, one call per family *and subset* (Latin + Latin Extended, each with its `unicode-range`), with files in `web/src/fonts/`. Only Plus Jakarta Sans Latin is preloaded, as in the prototype. next/font options must be literal values (no shared constants) or the build fails.
- **Root layout:** inline motion-flag script in `<head>` (same code as the prototype), `suppressHydrationWarning` on `<html>` because that script changes its class. Until Phase 1 ports the motion code, `html.motion` hides reveal targets for 3 s and then the fallback removes it. That's expected.
- **Assets:** `web/public/assets/` (logo, hero fallback photo). No favicon yet (`/icon` comes in Phase 6).
- **Config:** `next.config.ts` has basic security headers (`X-Frame-Options: DENY`), `www` → apex and `/evrry` → `/products/evrry` redirects, and Unsplash allowed for `next/image`. CSP comes in Phase 6.
- **Env:** `web/.env.local.example` lists every variable from DEPLOYMENT §4 (`.gitignore` ignores `.env*` except this file).
- **Tests:** Vitest (`npm test`, config copied from IECHM). Playwright and rules tests come in Phase 7.
- **Checks:** `cd web && npm run lint && npm test && npm run build`.

## 5. The UI prototype: how it's built

- **Pages:** 27 HTML files (26 public + `adminelifsi.html`). Shared header (desktop nav with dropdowns: Services, Who We Build For, **Products**; mobile drawer; account menu) and a 5-column footer, copied into each file.
- **`UI/styles.css`** (~1,080 lines): tokens on `:root` (`--accent #f51f3d`, `--accent-hover #c8102e`, `--ink #1d1d1f`, `--soft #f5f5f7`, fonts), then components, then labelled blocks: *Motion system steps 1–5*, *Photography*, *Evrry*, *Audience tiles*.
- **`UI/app.js`** (~1,400 lines), in order: motion system (`initMotion`), localStorage data layer (`CODE_ARTICLES`, `CODE_JOBS`, demo session; **to be replaced by Firebase**), header/dropdowns/account menu, disciplines note, hero schematic (`HERO_STACK`, `HERO_LAYOUTS`, `heroSchematicSVG`, `initHeroSchematic`), `initStepRail`, `initArrowNudges`, `initMagneticCtas`, `initIndexReadout`, `initEvrryChat`, contact form, careers list, sign-in, careers apply, admin console.
- **`UI/illustrations.js/.css`**: code-drawn header diagrams for service/partner/insight pages. **Disabled in practice:** when a page has a `.page-photo`, the photo takes the right column instead. Don't port it to Next.js.
- **Motion contract:** an inline `<head>` script adds `html.motion` (skipped for reduced motion; removed after 3 s if JS fails). CSS pre-hides reveal targets before first paint. The selector lists `MOTION_SPLIT`, `MOTION_SINGLE` and `MOTION_GROUP` in `app.js` **must match** the pre-hide selectors in `styles.css`. Only `transform`/`opacity` are animated; everything respects `prefers-reduced-motion`; hover effects only apply under `(hover: hover) and (pointer: fine)`.
- **Photos:** Unsplash, hot-linked from `images.unsplash.com` with `srcset` (800/1600/2400). One treatment for all: `filter: saturate(0.72) contrast(1.04)` (**muted colour, not black & white**). Placeholders for now; Company and Careers photos are to be replaced with real ones later.

### Homepage sections (in order)
Hero (meta strip; headline; lead; CTAs; animated **4-layer stack diagram**: Client Interface / API & Auth Bus / AI & Automation / Data & Cloud, with request/response packets and a crimson "ONE TEAM · ALL 4 LAYERS" bracket; index strip with count-ups) → **01 Five Core Disciplines** (one grid: tall Web & Mobile feature card + 2×2, clear photos on top, whole card clickable) → **02 Position** + "Where are you today?" (bold heading) + 4 matrix cards → **03 Who We Build For** (6 audience tiles; photo at top fading into a solid area under the text; Enterprise tile is dark) → **04 Our Product: Evrry** (text only, no phone) → **05 Method** (8-step rail with a scroll-driven crimson progress line) → **06 Engineering Notes** → **07 Enquiries**.

### Evrry (Elifsi's product)
AI-first super app. An AI concierge takes "what you want + budget", asks preferences, builds the cart; the user confirms before paying. Food + grocery delivery, in-app chat/calls, payments (cash on delivery, eSewa, Khalti, card, dynamic QR), own delivery staff, live tracking, cancel until cooking starts. Page `evrry.html` (→ `/products/evrry`) has a looping phone chat mockup. Source brief: `~/Downloads/Evrry Business Brief.pdf` (investor-facing; **don't** put commission, risks, ownership, competitors or go-to-market on the site).

## 6. Decisions the user made (don't undo without asking)

- **Photos are muted colour.** Full black & white was rejected as dull.
- **No pinned/scroll-jacking sections.** The disciplines section was pinned once and rejected ("it stops the screen"); then one-at-a-time panels were rejected; the **single grid** was accepted.
- **Hero background stays plain.** Grid-signals, cursor-grid and code-margin backgrounds were built as previews and rejected.
- The hero eyebrow "00 · Software & AI Engineering Studio" was **removed, but its vertical space is kept** (`.hero-stage .hero-center { padding-top: 39px }`).
- The hero headline's `max-width` is **`10.6em` (not `ch`)**, so the layout survives if the web font fails.
- **Evrry:** under a **Products** nav dropdown (no "New" tag). **No roadmap, no "in development", no "launching first in Nepal"** anywhere. The homepage section has no phone mockup.
- Audience tiles: one consistent treatment (photo fades into a solid text area); hovering doesn't dim the other tiles.
- The diagram's top label is "THE STACK WE BUILD END TO END"; on mobile it reads "ONE TEAM · ALL 4 LAYERS".
- **Claims stay true** (from design-direction.md): no fake clients, testimonials, metrics or restaurant names. Stock photos must not show recognisable public figures.

## 7. Working conventions

- **Verify in the browser** (preview server `elifsi-ui`) at ~1310–1440px desktop and 375px phone, and check for no horizontal scroll and no console errors before saying something is done. The preview pane is often hidden, which throttles timers and animations. To inspect final states, inject `*{transition-duration:0s!important;transition-delay:0s!important}` and read computed styles rather than trusting a mid-animation screenshot. Use `?v=N` on URLs to bust the cache.
- When changing a shared header, footer or nav, update **all 26 public pages** (the admin page has its own layout) and check every file afterwards.
- After a scripted edit, check that it didn't hit unintended matches. (A global `sed` once stripped the numbers from the audience-tile labels by mistake.)
- The scratchpad (`/tmp/claude-…`) gets wiped. Never keep the only copy of anything there. Back up to git.
- Commits/pushes only when the user asks.
- Secrets: Firebase service account, Resend, Turnstile and rate-limit salt go only in env vars (`web/.env.local`, Vercel). The Firebase **web** config is public by design.
- The user writes casually (voice-typed). Confirm genuinely ambiguous asks with a short multiple-choice question; otherwise act and report plainly, in short sections.
