# AGENTS.md: Elifsi website (handover for AI coding agents)

Read this first. It replaces the long design conversation (Nov–Dec 2026) that produced the current UI and the build plan. Keep it up to date when something important changes.

---

## 1. What this project is

The marketing website + careers + admin panel for **Elifsi Technologies Private Limited** (Janakpur, Nepal): a software engineering company building web/mobile apps, AI systems, automation, dedicated squads and maintenance for individuals, startups, SMBs, agencies, enterprises and governments. It also presents Elifsi's own product, **Evrry** (an AI-concierge super app).

- **Domain:** `https://elifsi.com.np` (`www` redirects to it). Contact: `contact@elifsi.com.np`; careers: `careers@elifsi.com.np`.
- **Tagline:** "Building Software. Creating Possibilities." Hero headline: "Engineering software that scales with you."
- **Owner/user:** the founder (writes in short, informal English; prefers plain explanations, one decision at a time, and seeing changes verified in the browser).

## 2. Current status (2026-12-05, Phases 0–6 built)

| Stage | State |
|---|---|
| UI prototype (`UI/`) | **Complete.** Static HTML/CSS/JS, the visual source of truth. |
| Planning docs (`docs/`) | **Complete.** PRD, technical design, data model, page map, deployment. |
| Production app (`web/`, Next.js + Firebase) | **Phase 0** (commit `a6943ad`) and **Phase 1** (commit `049ec77`) done: header, footer, motion runtime and all 26 public pages match the prototype exactly (text, section heights, titles) at 1440px and 375px. **Phase 2 (Firebase Auth)** committed (`ef80693`, see §4a "Auth"). **Phase 3 (careers)** committed (`fd7f8c4`); still waiting for the Storage bucket, the rules deploy and an end-to-end application test. **Phase 4 (admin)** committed (`fd7f8c4`, `dc7abf6`). **Phase 5 (contact + Evrry forms)** committed (`dc7abf6`), no live submission yet (founder skipped it: it sends a real email). **Phase 6 (SEO, legal, 404, CSP)** committed (`3d80a5b`). **Phase 7 (tests)** built, all green, **not committed**. **Next: Phase 8 (launch)**, which needs the founder's accounts. |
| Git | On `master`; Phases 0–5 committed, not pushed. `apiand.txt` in the root is the user's: don't commit it. |

### Next steps (from `docs/PRD.md` §9; ≈12–16 working days total)
0. ~~Setup: Next.js 16 app in `web/`, port `UI/styles.css` + fonts, env files.~~ Done.
1. ~~Rebuild the 26 public pages as routes/components.~~ Done (`/careers/[slug]` added in Phase 3).
2. ~~Firebase Auth (email/password + Google) with server session cookies.~~ Built (see §4a "Auth"). Tested end to end on localhost on 2026-12-05 with throwaway accounts, since deleted: unverified account held back (browser and server), sign-in → redirect → apply page, `users/{uid}` row, `set-admin` → session ended → Admin badge, sign-out. **Not yet tested:** the real verification email link, and Google sign-in (needs the founder's Google account in the popup).
3. **In progress →** Careers: jobs from Firestore, apply form with CV upload to Storage, limits, emails.
4. ~~Admin panel: dashboard, jobs, applications pipeline, enquiries, articles.~~ Done (see §4a "Admin"). P1 left: CSV export, admins list.
5. ~~Contact + Evrry forms~~ Built (see §4a "Contact"). Not yet sent for real (it emails contact@elifsi.com.np).
6. ~~SEO (metadata, sitemap, robots, JSON-LD) + Privacy, Terms, 404.~~ Built (see §4a "SEO"). Privacy/Terms text is a **draft for the founder to review**.
7. ~~Tests (Vitest, Firebase rules tests on emulator, Playwright).~~ Built (see §4a "Tests").
8. **In progress →** Launch on Vercel; Cloudflare DNS (Resend is already verified). **Done 2026-12-05:** Vercel project **`elifsi-web`** (`prj_l3BvBJDaXXOo3DK0foEfuhWL5N4U`, team `elifsitechnologies-4249`, root `web`, Next.js, Node 24 via `engines`, region `bom1` via `web/vercel.json`) with the non-secret env vars set (Firebase web config, admin project id, Resend from/notify; production site URL `https://elifsi.com.np` + auth domain `elifsi.com.np`; preview site URL `https://preview.elifsi.com.np` + auth domain `elifsi-np.firebaseapp.com` + Turnstile **test** keys). The GitHub repo `rahulprasadsah/Elifsi-web` is **public** (founder's choice). **Founder still to do:** push (no GitHub credentials on this machine), connect the repo in Vercel (its GitHub app had no access), paste the secrets in Vercel (admin client email + private key, Resend key, `RATE_LIMIT_SALT`, production Turnstile keys), Firebase/Google console steps, domain + DNS. Secrets are deliberately never passed through the chat. **Before launch: `npm run deploy-rules`** (the rules changed in Phase 7 and were never deployed; Storage needs the bucket first).

### Waiting on the user
- ~~Firebase web config~~ received: project **`elifsi-np`**, saved in `web/.env.local` (gitignored). **Decision: one project for dev and production** (docs/DEPLOYMENT.md §1); automated tests use the emulator, test data gets deleted before launch. Firebase Analytics (`measurementId`) is deliberately not used: it sets cookies; we use cookie-free Vercel Analytics.
- Firebase console: Email/Password sign-in is on, Firestore exists and the service-account key is in `web/.env.local` (all confirmed 2026-12-05). Still unconfirmed: **Google** sign-in enabled. **Never ask for the key in chat, never commit it.** `FIREBASE_ADMIN_PRIVATE_KEY` must be the whole key in double quotes, `"-----BEGIN PRIVATE KEY-----\n…\n-----END PRIVATE KEY-----\n"` (it was once pasted without the BEGIN line, and the Admin SDK failed with "Failed to parse private key").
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
.claude/launch.json     Preview servers: "elifsi-ui" serves UI/ on :5173 (python http.server); "elifsi-web" runs the Next.js dev server on :3000; "elifsi-web-prod" serves the last production build on :3001
web/                    The Next.js app (see §4a)
```

**Reference implementation:** `/home/rahul/codes/iechm` is a production Next.js 16 site with the same workflow (auth, gated careers apply, `/admin` CMS for jobs/articles/case studies, Resend email, rate limits, Vitest + Playwright). It uses **Supabase**; Elifsi uses **Firebase**. Reuse its structure, helpers (`escape-html`, `resend`, `seo`, `structured-data`, `redirect`, limits) and tests, and swap the data layer. **Next.js 16 has breaking changes** (e.g. `middleware.ts` → `proxy.ts`); read `node_modules/next/dist/docs/` before writing framework code.

## 4. Chosen stack (decided)

Next.js 16 (App Router, TS, React 19) on **Vercel** (region `bom1`) · **Firebase** Auth + Firestore + Storage (Blaze) · firebase-admin on the server · **Resend** email · **Cloudflare Turnstile** · **Cloudflare DNS** (Vercel records set to *DNS only*) · Vercel Web Analytics · existing `UI/styles.css` as global CSS (no Tailwind) · fonts via `next/font/local` from `UI/assets/fonts`. Details in `docs/TECHNICAL-DESIGN.md`.

## 4a. The Next.js app (`web/`): how it's set up

- **Versions:** `next` **16.5.0** (pinned), React 19.3. IECHM is on 16.3.4, but 16.0–16.4.4 has critical security advisories, so don't downgrade to match it. Read `web/node_modules/next/dist/docs/` before writing framework code (`web/AGENTS.md`, written by `next dev`, says the same).
- **Styles:** `web/src/styles/globals.css` = `UI/styles.css` minus the `@font-face` block. The only other change is the 4 font tokens in `:root` (`--font`, `--serif`, `--mono`, `--font-mono`), which now point at next/font variables. When the prototype CSS changes, copy it over the same way. `admin.css` is copied but not wired up yet (Phase 4).
- **Fonts:** `web/src/app/fonts.ts`, `next/font/local`, one call per family *and subset* (Latin + Latin Extended, each with its `unicode-range`), with files in `web/src/fonts/`. Only Plus Jakarta Sans Latin is preloaded, as in the prototype. next/font options must be literal values (no shared constants) or the build fails.
- **Root layout:** inline motion-flag script in `<head>` (same code as the prototype), `suppressHydrationWarning` on `<html>` because that script changes its class. `data-scroll-behavior="smooth"` is set on `<html>` as Next 16 asks (the CSS uses smooth scrolling).
- **Assets:** `web/public/assets/` (logo, hero fallback photo). Favicon `app/icon.svg` (the logo's three crimson bars), `app/apple-icon.tsx`, share image `app/opengraph-image.tsx` (Phase 6).
- **Config:** `next.config.ts` has the security headers (CSP from `lib/csp.ts`, HSTS in production, `X-Frame-Options: DENY`; relaxed to same-origin framing on `/__/auth/*`), `www` → apex and `/evrry` → `/products/evrry` redirects, the `/__/auth/*` rewrite, and Unsplash allowed for `next/image`.
- **Env:** `web/.env.local.example` lists every variable from DEPLOYMENT §4 (`.gitignore` ignores `.env*` except this file).
- **Tests:** see "Tests (Phase 7)" below. `npm run test:all` = lint → unit → rules → build → e2e (≈6 min).
- **Checks:** `cd web && npm run lint && npm test && npm run build`.

### Auth (Phase 2)
- **Flow** (TECHNICAL-DESIGN §4): the browser signs in with the Firebase SDK (`lib/firebase/client.ts`, in-memory persistence), `lib/auth-client.ts` `startSession()` POSTs the ID token to `app/api/auth/session/route.ts`, which sets the 7-day `__session` cookie, then the browser SDK signs out. The cookie is the only signed-in state.
- **Route rules** live in `lib/session-rules.ts` (pure, unit-tested): sign-in < 5 min old, email required, email/password accounts must be verified, same-`Origin` only on POST/DELETE. The `users/{uid}` write runs in `after()` because the Firestore transaction takes 1–2 s from here (sign-in POST went from 3.5–5.6 s to ≈1 s). `GET` returns `{ user: { email, admin } | null }` for the header. `DELETE` clears the cookie and revokes refresh tokens (ends every session of that user).
- **Server helpers:** `lib/auth.ts` `getCurrentUser()` (cached per request; `null` if `FIREBASE_ADMIN_*` are missing), `requireUser(returnTo)` → `/sign-in?redirect=`, `requireAdmin()` → 404. `lib/firebase/admin.ts` is `server-only`. Reading the cookie makes a page dynamic: only `/sign-in` and `/careers/apply` do; **never read it in the `(site)` layout** (that would make every marketing page dynamic). The header gets the account from `GET /api/auth/session` instead.
- **Sign-in page:** `SignInForm.tsx` gets `redirectTo` from the server (already `safeRedirectPath`-checked); a signed-in visitor is sent straight on. Modes: sign in, create account (→ verification email → the prototype's "Check your email" box with continue / resend / different account), reset password, Google popup. Error texts in `lib/auth-messages.ts` (wrong password and unknown email share one message).
- **Admin role:** `cd web && npm run set-admin -- <email> [--revoke]` sets the `admin` custom claim and revokes that user's sessions, so they must sign in again to see the change.
- **`/__/auth/*`** is rewritten to `<project>.firebaseapp.com` (`next.config.ts`), with `X-Frame-Options: SAMEORIGIN` on those paths only (Firebase frames `/__/auth/iframe`). Locally `authDomain` stays `elifsi-np.firebaseapp.com`; set it to `elifsi.com.np` in Vercel production.
- **Known, not fixed:** below ~400px the header logo is squeezed by `.nav-actions` (already in Phase 1, signed in or out). On phones the account badge shows only the avatar letter (`globals.css`, "Next.js port (Phase 2)").

### Careers (Phase 3)
- **Jobs:** `lib/cms/jobs.ts` reads Firestore `jobs` (status `open`, not past `closesAt`) through `unstable_cache` (tag `jobs`, 5 min). `/careers` and `/careers/[slug]` are static with `revalidate = 300`; Phase 4 admin saves must call `revalidateTag("jobs")` / `revalidatePath`. Order: oldest `openedAt` first, then the number in `code`.
- **Seeds:** `npm run seed-jobs` (`scripts/seed-jobs.mjs`, imports `lib/data/jobs-seed.ts` via Node's TS support; skips existing docs unless `--force`). The 3 roles were imported as **open** on 2026-12-05 (founder's call, not draft as the docs first said). Their `descriptionMd` are **drafts awaiting the founder's review**.
- **Job page:** `/careers/[slug]` with facts aside, Markdown body (`ArticleBody`) and JobPosting JSON-LD (`lib/job-posting.ts`).
- **Apply flow:** `ApplyForm.tsx` validates with the shared zod schema (`lib/careers/application.ts`), gets a one-time custom token from `POST /api/careers/upload-token`, signs in with it **only for the upload** to `cvs/{uid}/{uuid}/{safeName}`, signs out, then POSTs `/api/careers/apply`. The route checks session → schema → Turnstile → job still open → CV path is the user's + exists (type/size from Storage metadata) → limits + write in one transaction (3/24 h, 1 per job; queries `applications where uid ==`, no composite index needed) → emails via `after()` (best effort, logged).
- **Email:** `lib/email/` (`send.ts` Resend, `layout.ts` shared card + escaped rows, `application.ts` templates). Resend domain `elifsi.com.np` is verified.
- **Turnstile:** `components/forms/Turnstile.tsx`; `.env.local` has Cloudflare's always-pass **test keys**. Real keys go in Vercel (DEPLOYMENT §4).
- **Rules:** `web/firestore.rules`, `web/storage.rules` (= DATA-MODEL §4/§5), `firebase.json` (emulator ports for Phase 7). Deploy with `npm run deploy-rules [firestore|storage]` (Admin SDK, no CLI login).

### Admin (Phase 4)
- **Look:** built on the admin classes already in `globals.css` (`.admin-layout`, `.admin-nav-btn`, `.admin-kpi-*`, `.admin-table*`, `.pill*`) plus a few extras marked "Next.js port (Phase 4)". **`styles/admin.css` is not used**: it is a separate design system (other fonts, overlapping class names) that would need its own root layout. The prototype's `admin.css` look was not carried over; the admin uses the site's look.
- **Guard:** `app/admin/layout.tsx` calls `requireAdmin()` (404 for everyone else, signed out included), and so does **every page and Server Action** (layouts don't re-run on navigation). noindex. The layout drops `html.motion` (the site's MotionRoot doesn't run there).
- **Data:** `lib/admin/data.ts` (server-only reads), `lib/admin/job-schema.ts` + `application-status.ts` (pure, unit-tested). Applications list loads the newest 500 and filters in memory (no composite indexes, no text search in Firestore).
- **Mutations:** `app/admin/actions.ts` Server Actions. Job saves call `updateTag("jobs")` + `revalidatePath` so public pages update at once. Job slug is fixed after creation (it's the doc ID and applications refer to it); `apply` is reserved. Status changes append `statusHistory {status, at, by: admin email}` and reset `retainUntil` (+12 months; `null` once hired).
- **Forms submit via `onSubmit` + `startTransition(action)`**, not `<form action>`: React 19 resets uncontrolled fields after a form action, which would wipe the editor on a validation error.
- **CV download:** `GET /api/admin/applications/[id]/cv` checks the file exists, then 302s to a 10-minute signed V4 URL.
- **Enquiries:** `/admin/inquiries` (archived hidden unless filtered), detail with "Reply by email" (mailto with subject), status New/Replied/Archived, notes. Empty until Phase 5 writes `inquiries`.
- **Articles:** `lib/cms/articles.ts` merges the code articles with **published** Firestore `articles` (same slug replaces; a draft never does, so the built-in text stays live while an edit is prepared). Homepage "Engineering Notes", `/insights` and `/insights/[slug]` read it (static, `revalidate = 300`, `updateTag("articles")` on save). Order is **oldest first**, as in the prototype; the homepage shows the first 4, so a new article only appears on the homepage if the list order is changed (open question for the founder). Editor `components/admin/ArticleEditor.tsx`: all display fields, Write/Preview, reading-time estimate. "Delete my version" on an edited built-in article restores the built-in text.

### Contact (Phase 5)
- One form (`components/forms/ContactForm.tsx`) takes contact, Evrry early access (`?stage=evrry`) and partner (`?stage=evrry-partner`) enquiries. Added an optional **Company** field (from DATA-MODEL) and a hidden honeypot (`website`).
- `POST /api/contact`: same origin → zod (`lib/contact-schema.ts`) → honeypot (fake 201, nothing saved) → Turnstile → **5 per hour per IP** (`lib/rate-limit.ts`: `rateLimits/contact:{sha256(salt:ip)}`, fixed window in a transaction; IPs never stored) → `inquiries` doc → notification email to Elifsi via `after()` (`lib/email/enquiry.ts`, reply-to = visitor).
- **No auto-reply to the visitor**, on purpose: it would let anyone make our domain email any address.
- `RATE_LIMIT_SALT` was generated into `web/.env.local`; Vercel needs its own (`openssl rand -hex 32`). A Firestore **TTL policy on `rateLimits.expiresAt`** must be enabled at launch (console → Firestore → TTL).
- `sourcePage` = the same-site page the visitor came from (e.g. `/products/evrry`), else `/contact?…`.
- Fixed a Phase 1 bug: below 960px `.grid-12`'s 11 column gaps (352px) pushed `.col-*` 1px past a 375px screen (contact, articles); `column-gap: 0` there.

### SEO, legal, 404, security headers (Phase 6)
- **Metadata:** every public page uses `pageMetadata()` (`lib/seo.ts`): title (template `%s — Elifsi Technologies` unless `absoluteTitle`), description clamped to ~160 chars, canonical, Open Graph + Twitter. **Next merges metadata shallowly**, so a page's `openGraph` drops inherited images: the helper always names an image (the page's Unsplash photo at 1200×630, else `/opengraph-image`). URLs use `NEXT_PUBLIC_SITE_URL` (must be `https://elifsi.com.np` in Vercel production).
- **Structured data** (`lib/structured-data.ts`, `components/seo/JsonLd.tsx`): Organization + WebSite in the `(site)` layout; BreadcrumbList rendered **inside `<Breadcrumbs>`** from the same items; Article on article pages; JobPosting on job pages.
- **`/sitemap.xml`** (`app/sitemap.ts`, 5-min revalidate): fixed pages, services, audiences, live articles, open jobs. **`/robots.txt`**: disallows `/admin`, `/api/`, `/sign-in`, `/careers/apply`, `/__/`; on non-production Vercel deployments (`VERCEL_ENV`) it disallows everything.
- **Privacy / Terms** (`/privacy`, `/terms`): text in `lib/data/legal.ts` (Markdown dialect), written from what the site really does (data, processors, retention, the `__session` cookie). **Draft: the founder must review it (ideally with a lawyer) before launch**, and it must be updated whenever data handling changes. Footer links added. The enquiry 24-month / application 12-month deletion is promised there but not automated yet (P1 clean-up job; do it before or soon after launch).
- **404:** `app/not-found.tsx` (brings its own Header/Footer/MotionRoot, since it renders in the root layout) handles unknown URLs and every `notFound()`.
- **Admin titles don't leak:** admin pages use `generateMetadata = () => adminMetadata("…")` (`lib/admin/metadata.ts`): non-admins get "Page not found — Elifsi Technologies", so `/admin` is indistinguishable from any 404. Never add a fixed title or title template under `app/admin`.
- **CSP** (`lib/csp.ts`, unit-tested): scripts `'self' 'unsafe-inline'` + Turnstile + `apis.google.com` (nonces would make every page dynamic); connect to the Firebase Auth/Storage APIs; frames Turnstile + the Firebase auth domain; images self + Unsplash; `object-src 'none'`, `frame-ancestors 'none'`, `form-action 'self'`. Dev adds `'unsafe-eval'`, `ws:`. **When adding a third-party script, API or frame, add it here** or it will be blocked. Checked on a production build: homepage (all photos), contact (Turnstile), sign-in (Firebase + Google popup helper) show no violations.
- **Vercel Web Analytics** (`@vercel/analytics`) renders only when `process.env.VERCEL` is set.

### Tests (Phase 7)
- **Unit** (`npm test`, Vitest, `tests/unit/`, ~120 tests): schemas, helpers, email templates, CMS merges, CSP, and the API routes with Firebase/Turnstile/email mocked.
- **Security rules** (`npm run test:rules`, `tests/rules/`, 18 tests): `firestore.rules` and `storage.rules` in the emulator (project `demo-elifsi-rules`) as anonymous, owner, other user, admin and a fake `admin: "true"` claim. They found a real gap: **a CV could be overwritten by its owner** (Storage treated it as a create); fixed with `resource == null`. Rules use `request.auth.token.get('admin', false)`.
- **End-to-end** (`npm run test:e2e`, Playwright 1.65 + cached Chromium 1255, `tests/e2e/`, 52 tests ≈3 min): `firebase emulators:exec` (auth, firestore, storage; project **`demo-elifsi-e2e`**) → `tests/e2e/seed.mjs` (applicant, admin, one open + one draft job) → `next build` into **`.next-e2e`** + `next start -p 3100` → tests. Desktop 1440 runs everything; phone 375 runs the public pages. Covers: every public page (200, one h1, no console errors, no sideways scroll), nav, robots/sitemap/canonical/JSON-LD/headers, `/admin` plain 404, sign-in gate + redirect, **apply with a CV upload** + duplicate refused, contact (Evrry partner), admin review + status + enquiry, admin job create/publish/delete.
- **Isolation from `elifsi-np`** (`tests/e2e/env.ts`): demo- project IDs (Firebase refuses real services for them), emulator hosts, blank service-account vars (the real key is never loaded), `EMAIL_DISABLED=1`, Turnstile test keys. App switches used only there: `NEXT_PUBLIC_FIREBASE_EMULATORS=1` (client connects to emulators; CSP allows 127.0.0.1), `NEXT_DIST_DIR`, `EMAIL_DISABLED`, and `lib/firebase/admin.ts` "emulator mode" (emulator host set **and** project starts with `demo-`).
- Emulator ports 8080 / 9099 / 9199 must be free (stop other emulators first). Java 25 is installed.
- **This machine has ~3.4 GB RAM.** A `next build` can be killed (exit 137) if a preview server, the emulators or another build is still running. Stop them (preview_stop) and run builds one at a time.

### How the prototype's motion and markup were ported (Phase 1)
- **Split on the server, not in the browser.** `components/motion/text.tsx` renders what `app.js` used to build at runtime: `<SplitHeading>` (headline words, adds `is-split`), `<Idx>` (section index digits), `<Arw>`/`<WithArrow>` (hover-nudged arrows). Use them for every `.display-section`, `.page-title`, `.matrix-title`, hero `h1`, `.idx` and trailing `→`/`›` on `.link-btn`, `.pill-btn`, `.matrix-cta` etc. Plain text arrows won't animate.
- Because of that, 3 small CSS changes in `globals.css` (marked "Next.js port"): `.split-wi` and `.idx-ch` are only hidden under `html.motion` (otherwise reduced-motion users would see nothing), and both hero diagram layouts are rendered with CSS choosing `.hs-wide`/`.hs-narrow` at 640px.
- **`components/motion/MotionRoot.tsx`** (in the `(site)` layout) starts once and watches `<main>` with a MutationObserver, so pages reached by in-app navigation (whose DOM can arrive after the URL changes) and late client-rendered content get revealed too. Its `MOTION_SPLIT/SINGLE/GROUP` lists must match the pre-hide selectors in `globals.css`. It only adds/removes classes; it never changes the DOM structure.
- **Interactive pieces are client components:** `layout/Header.tsx` (dropdowns, drawer, scrolled state, account state), `layout/AccountMenu.tsx`, `sections/HeroVisual.tsx` (diagram boot/pause + scroll scale), `sections/IndexStrip.tsx` (count-ups), `sections/StepRail.tsx` (scroll progress line). The diagram SVG itself is the server component `sections/HeroSchematic.tsx`.
- **Photos:** `components/ui/Photo.tsx` hot-links Unsplash with the same 800/1600/2400 `srcset` as the prototype (plain `<img>`, not `next/image`). The logo uses `next/image`.
- **Content:** `lib/data/navigation.ts` (header + footer links), `lib/data/home.ts`, `lib/data/articles.ts` (the 4 code articles, full text), `lib/data/services.ts` and `lib/data/audiences.ts` (extracted from the prototype HTML with a script, so the text matches word for word; edit them directly from now on).
- **Inner-page blocks:** `components/sections/PageBlocks.tsx` has `PageHeader` (with a photo it renders the prototype's two-column `.has-illo.has-photo` layout, whose CSS was copied from `illustrations.css` into `globals.css`), `SpecSection`, `StatementSection`, `RuledList`, `FaqSection`, `EnquiryCta`, `Breadcrumbs`, `Annotation`. Reuse them for process, company, Evrry, etc.
- **Articles:** `lib/data/articles.ts` follows the Firestore `articles` model (`keyTakeaways`, `bodyMd`, `readMinutes`…) plus optional display fields (`lead`, `photo`, `takeawayLabel`, `inlineCta`, `closingCta`, `metaTitle`). Bodies are Markdown in a small dialect (`lib/markdown.ts`, unit-tested; `> text` is the crimson callout) rendered by `components/sections/ArticleBody.tsx` without raw HTML. When the admin article editor is built (Phase 4), add those optional fields to the Firestore model or fall back to the defaults the page already uses.
- **Forms and placeholders (to replace in later phases):**
  - `components/forms/ContactForm.tsx`: `?stage=` pre-selects the type (values in `lib/data/contact.ts`, guarded by `tests/unit/stages.test.ts`). Until `/api/contact` exists (Phase 5), submitting opens the visitor's email app with the enquiry filled in.
  - `/careers/apply` + `components/forms/ApplyForm.tsx`: `?job=<slug>` fills role and area; the page calls `requireUser()` and shows the real email. Phase 3 wired the full form (see "Careers" above).
  - `EnquiryCta` takes an optional `cta.href` (Careers points it at `/careers/apply`).
- Careers email is `careers@elifsi.com.np` (`siteConfig.careersEmail`; the prototype's `careers@elifsi.com` was wrong).
- `lib/data/process.ts` holds the 8 steps for both `/process` and the homepage rail. `components/sections/EvrryChat.tsx` is the state-driven port of `initEvrryChat`.
- Page titles use the template `%s — Elifsi Technologies`, as in the prototype; pages whose prototype title differs (Evrry, Insights, articles) set it exactly with `title: { absolute }`. Pages have no meta descriptions in the prototype, so the intro paragraph is used until Phase 6.
- **Testing motion:** in dev, React StrictMode runs effects twice (expected), and editing a file mid-test triggers Fast Refresh, which can leave reveals half-done. Reload before measuring. A hidden pane throttles everything, and the prototype misbehaves there too, so show the pane and scroll slowly (≈700 ms per step) before judging. In a throttled pane the dev build can take over 3 s to start, so the fallback turns motion off. Test motion on a production build: `npm run build`, then the `elifsi-web-prod` preview (port 3001).
- **Comparing with the prototype:** with `html.motion` removed, compare `main` text (hash of `innerText`) and each `main > section`'s `offsetHeight` against the matching `UI/*.html` page. The site sends `X-Frame-Options: DENY`, so measure by navigating, not in iframes.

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

- **Verify in the browser** (`elifsi-web` for the Next.js app, `elifsi-ui` for the prototype to compare against) at ~1310–1440px desktop and 375px phone, and check for no horizontal scroll and no console errors before saying something is done. The preview pane is often hidden, which throttles timers and animations. To inspect final states, inject `*{transition-duration:0s!important;transition-delay:0s!important}` and read computed styles rather than trusting a mid-animation screenshot. Use `?v=N` on URLs to bust the cache.
- In `web/`, header, footer and nav are single components (`components/layout/`), with links in `lib/data/navigation.ts`. In the old prototype they're copied into all 26 HTML files, so a prototype change must be made in every file.
- After a scripted edit, check that it didn't hit unintended matches. (A global `sed` once stripped the numbers from the audience-tile labels by mistake.)
- The scratchpad (`/tmp/claude-…`) gets wiped. Never keep the only copy of anything there. Back up to git.
- Commits/pushes only when the user asks.
- Secrets: Firebase service account, Resend, Turnstile and rate-limit salt go only in env vars (`web/.env.local`, Vercel). The Firebase **web** config is public by design.
- The user writes casually (voice-typed). Confirm genuinely ambiguous asks with a short multiple-choice question; otherwise act and report plainly, in short sections.
