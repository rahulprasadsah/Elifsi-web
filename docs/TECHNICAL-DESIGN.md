# Elifsi Website: Technical Design

**Related:** [PRD.md](PRD.md) · [DATA-MODEL.md](DATA-MODEL.md) · [PAGE-MAP.md](PAGE-MAP.md) · [DEPLOYMENT.md](DEPLOYMENT.md)

This explains *how* v1 is built. The architecture follows the working IECHM site (`/home/rahul/codes/iechm`), which already solves sign-in, gated careers applications, an admin CMS, email and testing. The difference is the backend: IECHM uses **Supabase**, and Elifsi uses **Firebase**. The table in §9 maps each IECHM piece to its Firebase replacement.

---

## 1. Stack

| Layer | Choice | Why |
|---|---|---|
| Framework | **Next.js 16** (App Router, TypeScript, React 19), the same major version as IECHM | Server code for secrets and admin checks, first-class on Vercel, static pages where possible |
| Styling | The existing `UI/styles.css` imported as global CSS; no Tailwind | The design is finished. Re-expressing it in another system would risk drift. Component-specific additions go in CSS Modules. |
| Fonts | `next/font/local` with `UI/assets/fonts/*.woff2` | Self-hosted, preloaded, no layout shift |
| Auth | **Firebase Authentication** (email/password + Google) | As requested |
| Database | **Cloud Firestore** | As requested |
| Files | **Cloud Storage for Firebase** (CVs, article images) | Needs the Blaze plan |
| Server access to Firebase | **firebase-admin** SDK in route handlers / server actions (Node.js runtime) | Bypasses rules safely on the server, verifies sessions, signs download URLs |
| Email | **Resend** | Already used and tested in IECHM |
| Spam protection | **Cloudflare Turnstile** | Free, privacy-friendly, Cloudflare is already in use |
| Analytics | **Vercel Web Analytics** | Cookie-free |
| Tests | **Vitest** (unit/integration), **@firebase/rules-unit-testing** against the Firebase Emulator (security rules), **Playwright** (end-to-end) | Same test layers as IECHM, plus rule tests |
| Hosting / DNS | **Vercel** / **Cloudflare DNS** | As requested |

## 2. Repository layout

The repo root is `/home/rahul/codes/Elifsi web` (git, branch `master`). The static prototype stays in `UI/` as the visual reference until launch, then gets archived.

```
docs/                      These documents
UI/                        Static prototype (reference only; not deployed)
web/                       The Next.js app (deployed to Vercel)
  src/
    app/                   Routes (see PAGE-MAP.md)
      (site)/              Public pages, sharing header + footer
      admin/               Admin panel (own layout, noindex)
      api/                 Route handlers: auth/session, careers/apply, contact, admin/*
      sitemap.ts, robots.ts, not-found.tsx
    components/
      layout/              Header (desktop nav + dropdowns + mobile drawer), Footer, AccountMenu
      motion/              Client components ported from UI/app.js (see §6)
      sections/            HeroSchematic, HeroVisual, IndexStrip, StepRail, EvrryChat, ArticleBody, PageBlocks (shared inner-page blocks)
      forms/               ContactForm, ApplyForm, SignInForm (client components)
      admin/               Tables, editors, status badges
      ui/                  Photo (Unsplash srcset image)
    lib/
      firebase/client.ts   Browser SDK init (public config)
      firebase/admin.ts    Admin SDK init (server only, `import "server-only"`)
      auth.ts              getCurrentUser(), requireUser(), requireAdmin()
      data/                Code-written content: navigation, home, services, audiences, process, articles, contact (enquiry types), jobs-seed
      cms/                 Merge code content with Firestore rows (articles, jobs)
      email/               Resend client + templates
      limits.ts            Rate limiting (Firestore counters)
      turnstile.ts         Server-side token verification
      validation.ts        Zod schemas shared by forms and API
      markdown.ts          Article Markdown dialect → blocks (no raw HTML)
      redirect.ts          safeRedirectPath()
      seo.ts, site-config.ts, structured-data.tsx
    styles/                globals.css (= UI/styles.css), admin.css
  firestore.rules, storage.rules, firestore.indexes.json, firebase.json
  scripts/set-admin.mjs    Grant or revoke the admin claim
  tests/unit, tests/integration, tests/rules, tests/e2e
```

## 3. Rendering strategy

| Route type | Rendering | Notes |
|---|---|---|
| Marketing pages (home, services, audiences, process, company, Evrry, privacy, terms) | **Static** (built at deploy) | Content from `lib/data`. Fastest possible. |
| Careers list, job pages, Insights list and articles | **Static with on-demand revalidation** | Admin saves call `revalidatePath()`, so changes are live within seconds without a redeploy. |
| `/careers/apply`, `/sign-in` | **Dynamic** (`force-dynamic`) | Need the session on every request |
| `/admin/**` | **Dynamic**, server-guarded by `requireAdmin()` in the admin layout | Plus security rules as the second wall |

## 4. Authentication flow

1. **Sign in in the browser** with the Firebase client SDK: `signInWithEmailAndPassword`, `createUserWithEmailAndPassword` (+ `sendEmailVerification`), or `signInWithPopup(GoogleAuthProvider)`.
2. The browser gets an **ID token** and `POST`s it to `/api/auth/session`.
3. The server checks the token with `adminAuth.verifyIdToken(token, true)`. It rejects email/password accounts whose email isn't verified, then creates a **session cookie** (`adminAuth.createSessionCookie`, 7 days) set as `__session`, `HttpOnly`, `Secure`, `SameSite=Lax`.
4. Server components and route handlers call `getCurrentUser()`, which runs `verifySessionCookie(cookie, true)` and returns `{ uid, email, admin }`. `requireUser()` redirects to `/sign-in?redirect=<path>`. `requireAdmin()` triggers `notFound()` for non-admins, so the admin area's existence isn't revealed.
5. **Sign out:** `DELETE /api/auth/session` clears the cookie and calls `revokeRefreshTokens(uid)`. The browser SDK uses in-memory persistence and signs out right after the cookie is set, so the cookie is the only signed-in state.
   Also: the session is only created from a sign-in less than 5 minutes old, and `POST`/`DELETE` check the `Origin` header (login CSRF). A failed `users/{uid}` write is logged but doesn't block sign-in.
6. **Admin role:** a Firebase **custom claim** `admin: true`, set with `scripts/set-admin.mjs <email>` (service-account credentials, run locally). Security rules check `request.auth.token.admin == true`.
7. **Redirect safety:** the `redirect` parameter only allows same-site relative paths: `safeRedirectPath()` in `src/lib/redirect.ts` (from IECHM, also rejecting backslashes and control characters; unit-tested).
8. **Google sign-in on Safari and other browsers that block third-party storage:** set `authDomain` to `elifsi.com.np` and proxy `/__/auth/*` to `<project>.firebaseapp.com/__/auth/*` with a Next.js rewrite. This is Firebase's documented fix, so the sign-in popup stays first-party.

## 5. Key request flows

### 5.1 Apply for a job
1. `/careers/apply?job=<slug>` calls `requireUser()` on the server and loads the job (open only).
2. The applicant picks a CV, and the browser uploads it **directly to Cloud Storage** at `cvs/{uid}/{uploadId}/{fileName}`. Storage rules allow only the owner, PDF/DOC/DOCX, and ≤ 5 MB. Direct upload avoids Vercel's 4.5 MB request-body limit.
3. The form `POST`s `/api/careers/apply` with the fields, `cvPath` and the Turnstile token.
4. The server, in order:
   1. verifies the session;
   2. verifies Turnstile;
   3. validates the fields with Zod;
   4. checks the rate limits (3 per 24 h, 1 per job);
   5. confirms `cvPath` starts with `cvs/{uid}/` and the file exists (Admin SDK);
   6. writes `applications/{id}` through the Admin SDK;
   7. sends both emails.
5. Email failure is logged but does **not** fail the request, because the record is already saved (same rule as IECHM).
6. Clients can never write `applications` directly: the rules deny it.

### 5.2 Contact / Evrry enquiry
1. `POST /api/contact` takes `{ type, name, email, company?, message, sourcePage, turnstileToken }`.
2. The server verifies Turnstile, applies the IP rate limit (5 per hour; the IP is hashed, never stored raw), validates, writes `inquiries/{id}` and emails Elifsi.
3. The `type` values map to the prototype's `?stage=` values (`idea`, `design`, `automation`, `team`, …, `evrry`, `evrry-partner`), so all existing links keep working.

### 5.3 Admin: download a CV
`GET /api/admin/applications/[id]/cv` runs `requireAdmin()` and redirects to a **signed URL** valid for 10 minutes (`bucket.file(cvPath).getSignedUrl`). CVs are never exposed by a public URL.

### 5.4 Admin: edit content
Admin pages use **Server Actions**. Each action calls `requireAdmin()` first, validates with Zod, writes with the Admin SDK, records `updatedBy`/`updatedAt`, and calls `revalidatePath()` for the affected public pages.

## 6. Porting the prototype (UI → Next.js)

| Prototype piece | Becomes |
|---|---|
| `UI/styles.css` | `src/styles/globals.css`: the `@font-face` block removed (replaced by `next/font/local`), font tokens pointed at next/font variables, plus a few rules marked "Next.js port" (see AGENTS.md §4a) |
| `illustrations.css` / `illustrations.js` | Not ported. Header photos replaced the drawn diagrams, as decided. Kept in `UI/` for reference. |
| `<head>` motion flag script | Inline `<script>` in the root layout (must run before paint, as now) |
| `initMotion` (reveals, split headings, index digits), `initArrowNudges` | Splitting is server-rendered by `components/motion/text.tsx` (`SplitHeading`, `Idx`, `WithArrow`); `components/motion/MotionRoot.tsx` (client) runs the reveals, using the same CSS classes |
| Hero schematic, step rail, index readout, magnetic CTAs, arrow nudges, Evrry chat | One client component each, same logic and timings |
| Header dropdowns, mobile drawer, account menu | `components/layout/Header.tsx` + `AccountMenu.tsx` (client). The account state comes from the server cookie via `GET /api/auth/session`, fetched in the browser, so marketing pages stay static (reading cookies in the layout would make every page dynamic) |
| `loadData()` / `localStorage` (articles, jobs, applications, inquiries, session) | **Removed.** Replaced by Firestore and Firebase Auth. |
| `adminelifsi.html` + `admin.css` | `/admin` routes; `admin.css` reused for the admin look |

Page-by-page mapping is in [PAGE-MAP.md](PAGE-MAP.md).

## 7. Security model (defence in depth)

1. **Server guard:** `requireAdmin()` / `requireUser()` on every protected page, action and route.
2. **Firestore and Storage rules:** deny by default; owners read only their own data; only admins read applications, enquiries and CVs. Full rules are in [DATA-MODEL.md](DATA-MODEL.md).
3. **Server-only writes** for anything that triggers email or needs rate limits (applications, enquiries).
4. **Validation:** Zod on the server for every input, plus length limits. Text is escaped in emails (IECHM `escape-html`).
5. **Secrets:** only in Vercel environment variables. `firebase/admin.ts` imports `server-only`, so the build fails if it's ever bundled for the browser.
6. **Headers:** a strict `Content-Security-Policy` (self + Firebase, Turnstile and Unsplash origins), `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, HSTS.
7. **App Check** (P1): Firebase App Check with reCAPTCHA Enterprise, so only our site can call Firebase.

## 8. Testing

| Layer | What | Tool |
|---|---|---|
| Unit | Validation schemas, slug and redirect helpers, CMS merge, rate-limit maths, email templates | Vitest |
| Integration | `/api/careers/apply`, `/api/contact`, `/api/auth/session` with Admin SDK, Resend and Turnstile mocked | Vitest |
| Security rules | Each collection and Storage path: anonymous, owner, other user, admin; read and write | Firebase Emulator + `@firebase/rules-unit-testing` |
| End-to-end | Navigation, all public pages, sign-in redirect, apply happy path, contact form, admin CRUD; desktop and mobile | Playwright against the emulators (no real Firebase or email) |

`npm run test:all` runs lint, then unit and integration tests, then rule tests, then the production build, then end-to-end tests. It must pass before every deploy. The end-to-end run uses its own build folder (`.next-e2e`), demo- project IDs and `EMAIL_DISABLED=1`, so it can never reach `elifsi-np` or send email; details in AGENTS.md §4a "Tests".

## 9. IECHM → Elifsi mapping

| IECHM (Supabase) | Elifsi (Firebase) |
|---|---|
| `lib/supabase/client.ts`, `server.ts` | `lib/firebase/client.ts`, `admin.ts` |
| `proxy.ts` refreshes the Supabase cookie | Session cookie verified per request in `getCurrentUser()`; `proxy.ts` only adds security headers |
| `api/auth/callback` | `api/auth/session` (create/delete cookie) |
| `lib/auth.ts` `getCurrentUser()` | Same API, Firebase implementation |
| SQL migrations + Row Level Security | `firestore.rules`, `storage.rules`, `firestore.indexes.json` |
| `public.admins` table + `is_admin()` | `admin` custom claim + `scripts/set-admin.mjs` |
| `job_applications` table | `applications` collection |
| `lib/cms` merge (code + DB by slug) | Same pattern, Firestore source |
| `lib/resend.ts`, `email.ts`, `escape-html.ts` | Reused almost as-is |
| `careers-limits.ts`, `contact-limits.ts` | `lib/limits.ts` on Firestore counters |
| Vitest + Playwright setup | Reused, plus a rules-test layer |
