# Elifsi Website: Product Requirements (v1)

**Owner:** Elifsi Technologies Private Limited
**Domain:** https://elifsi.com.np
**Status:** Draft for approval. Written 2026-12-04.
**Related docs:** [TECHNICAL-DESIGN.md](TECHNICAL-DESIGN.md) · [DATA-MODEL.md](DATA-MODEL.md) · [PAGE-MAP.md](PAGE-MAP.md) · [DEPLOYMENT.md](DEPLOYMENT.md) · [design-direction.md](design-direction.md)

---

## 1. Why we're building this

The finished UI in `UI/` is a static prototype. It looks and moves like the real site, but:

- the careers application, contact form and admin panel save data only in the visitor's own browser (`localStorage`), so nothing reaches Elifsi;
- sign-in is simulated (a "demo admin" button signs anyone in as admin);
- job posts, articles and enquiries can't be managed by anyone but a developer.

v1 turns the prototype into a production website: the same design, but with real accounts, real data in Firebase, a real admin panel, emails that arrive, and hosting on Vercel at elifsi.com.np.

## 2. Goals

1. **Win project enquiries.** Every contact or Evrry form submission reaches the Elifsi inbox within a minute and is kept in the admin panel.
2. **Hire.** Candidates can see open roles, apply with a CV, and get a confirmation. Admins can post and close roles and move applicants through a hiring pipeline.
3. **Publish without a developer.** Admins can write, edit and unpublish Insights articles.
4. **Keep it fast, findable and trustworthy.** It should keep the current design and motion, pass Core Web Vitals, have proper search metadata, and keep personal data secure.

## 3. Non-goals for v1

- No payments, client portal or project tracking for clients.
- No public case-studies page. The prototype has an admin tab for case studies but no public page for them, so case studies move to a later phase.
- No multi-language site (English only).
- No visual page builder. Service, audience, process and company pages stay as content in code (see [PAGE-MAP.md](PAGE-MAP.md)), edited by a developer.
- No Evrry app functionality. The website only describes Evrry and collects early-access and partner requests.

## 4. Users

| User | Who | What they need |
|---|---|---|
| **Visitor** | Prospective clients, partners, people who heard of Evrry | Understand what Elifsi does, read insights, send an enquiry, request Evrry early access |
| **Applicant** | Job seekers | Browse open roles, create an account, apply with a CV, get confirmation |
| **Admin** | Elifsi staff (initially the founder, `contact@elifsi.com.np`) | Post and close jobs, review applications, handle enquiries, publish articles |

## 5. Features and requirements

Priority: **P0** is required for launch, **P1** is wanted for launch and can slip a week, **P2** comes after launch.

### 5.1 Public site (P0)
- Every page in the UI prototype is rebuilt with the same layout, styles, photos and motion. The full list is in [PAGE-MAP.md](PAGE-MAP.md).
- Content can still change later. Wording is not frozen.
- Self-hosted fonts (already in `UI/assets/fonts`), so text never depends on Google Fonts.
- Reduced-motion support and keyboard access stay as built.
- New pages: **Privacy Policy**, **Terms of Use** and a branded **404**. These are required because we collect CVs and personal data.

### 5.2 Accounts (P0)
- Sign up and sign in with **email + password** (email verification required) or **Google**.
- Password reset by email.
- Account menu in the header shows the signed-in email, plus "Admin" for admins and "Sign out".
- Sessions are server-checked (secure, httpOnly cookie). Pages that need a session redirect to `/sign-in?redirect=…` and come back afterwards.

### 5.3 Careers (P0)
- `/careers` lists **open** jobs from the database. If none are open, it shows a "Register your interest" state, as the UI does today.
- Each job has its own page (`/careers/[slug]`) with the description, location, type and department, plus an Apply button.
- `/careers/apply` (sign-in required):
  - Fields: full name, email (pre-filled, read-only), phone (optional), role (pre-filled from the job or "General interest"), department, portfolio/GitHub/LinkedIn URL, message, **CV upload** (PDF/DOC/DOCX, max 5 MB).
  - Spam protection with Cloudflare Turnstile.
  - Limits: max **3 applications per account per 24 h**, and one application per account per job.
  - After submitting: an on-page confirmation, a confirmation email to the applicant, and a notification email to Elifsi.
- **P1:** "My applications" on the apply page shows the applicant's past applications and their current status.

### 5.4 Contact and Evrry forms (P0)
- The contact form (name, email, enquiry type, brief) and the Evrry **Early access** and **Partner** requests save to the database and email Elifsi.
- No sign-in needed. Protected by Turnstile and a per-IP rate limit (max 5 per hour).
- The visitor sees a clear success or error message. Email failure never loses the submission, because it is saved first.

### 5.5 Admin panel `/admin` (P0 unless marked)
Admins only. Everyone else gets a 404, enforced on the server and in Firebase security rules, not just hidden in the UI.

| Area | Requirements |
|---|---|
| **Dashboard** | Counts: new applications, new enquiries, open jobs. Links to each. |
| **Jobs** | List, create, edit, set status (Draft / Open / Closed), delete. Fields in [DATA-MODEL.md](DATA-MODEL.md). Slug is auto-generated and editable. |
| **Applications** | Table with filters (job, status, date) and search (name/email). Detail view shows all fields plus a **CV download** through a short-lived secure link. Status pipeline: New → Reviewing → Interview → Offer → Hired / Rejected. Private admin notes. Status history (who, when). **P1:** CSV export. |
| **Enquiries** | Inbox of contact and Evrry submissions, filterable by type. Status: New / Replied / Archived. "Reply by email" opens the visitor's address in the mail app. |
| **Articles** | List, create, edit (Markdown with preview), publish/unpublish, delete. Fields: title, slug, category, summary, key takeaways, body, cover image (P1), date. Code-written articles stay as defaults; a database article with the same slug overrides one. |
| **Admins** | P1: list admins. Granting admin is done with a script in v1 (see [DEPLOYMENT.md](DEPLOYMENT.md)). |

### 5.6 SEO and analytics (P0)
- Per-page title, description, canonical URL and Open Graph tags; `sitemap.xml` (includes open jobs and published articles); `robots.txt` (excludes `/admin`, `/sign-in`, `/careers/apply`).
- JSON-LD: Organization, WebSite, BreadcrumbList, Article, JobPosting (for open jobs).
- Vercel Web Analytics, which is cookie-free so no consent banner is needed.

## 6. Data, privacy and security
- Personal data collected: name, email, phone, links, message, CV. Purpose: hiring and replying to enquiries. This is stated in the Privacy Policy.
- **Retention:** applications and CVs are deleted 12 months after the last status change unless the applicant is hired. Enquiries are kept 24 months. Admins can delete anything earlier. (Proposed; confirm.)
- CVs are never public. Only the uploader and admins can read them, and admins get time-limited download links.
- Secrets (Firebase service account, Resend and Turnstile keys) live only in server environment variables, never in the browser or in git.

## 7. Success criteria for launch
- All P0 features work on the production domain, on desktop and on a phone.
- A test application with a CV and a test enquiry each produce a database record and both emails.
- A non-admin account cannot read applications, enquiries or CVs. This is proven by automated security-rule tests.
- Lighthouse on the homepage (mobile): Performance ≥ 90, Accessibility ≥ 95, SEO 100.
- No errors in the browser console or server logs during the launch checklist ([DEPLOYMENT.md](DEPLOYMENT.md)).

## 8. Assumptions and open decisions

| # | Item | Current assumption | Owner |
|---|---|---|---|
| 1 | Firebase plan | Blaze (pay-as-you-go) is enabled. Needed for Cloud Storage. | Elifsi |
| 2 | First admin | `contact@elifsi.com.np` | Elifsi |
| 3 | Apply needs sign-in | Yes (as in the UI) | Elifsi |
| 4 | Canonical domain | `https://elifsi.com.np`; `www` redirects to it | Elifsi |
| 5 | Sender address | `noreply@elifsi.com.np` sends; notifications go to `contact@elifsi.com.np` | Elifsi |
| 6 | Retention periods | 12 months for applications, 24 months for enquiries | Elifsi |
| 7 | Privacy/Terms wording | We draft them; Elifsi reviews them (ideally with a lawyer) before launch | Elifsi |
| 8 | Stock photos | Unsplash placeholders stay for launch; Company/Careers photos get replaced later | Elifsi |

## 9. Delivery plan and estimate

The estimate assumes the documents are approved, Firebase (Blaze), Vercel, Cloudflare and Resend access is ready, and the coding is done with AI assistance (Claude Code) and reviewed by you. "Days" are focused working days.

| Phase | Work | Estimate |
|---|---|---|
| 0. Setup | Git repo, Next.js project, port design system and fonts, Firebase dev project, environments | 0.5 day |
| 1. Public site | Rebuild all 26 public pages as routes and components; port motion scripts; content into data files | 2–3 days |
| 2. Accounts | Firebase Auth (email + Google), session cookies, sign-in page, account menu, route protection | 1–1.5 days |
| 3. Careers | Jobs from Firestore, job pages, apply form with CV upload, limits, emails | 1.5–2 days |
| 4. Admin panel | Dashboard, Jobs, Applications pipeline, Enquiries, Articles editor | 3–4 days |
| 5. Forms and email | Contact + Evrry forms, Turnstile, Resend templates, rate limits | 1 day |
| 6. SEO and legal | Metadata, sitemap, robots, JSON-LD, Privacy, Terms, 404 | 0.5–1 day |
| 7. Testing | Unit, API, security-rule tests (emulator) and browser end-to-end tests; fixes | 1.5–2 days |
| 8. Launch | Vercel production, Cloudflare DNS, Resend domain, final checklist | 0.5–1 day |
| **Total** | | **≈ 12–16 working days** |

Expect **about 3 weeks** of calendar time. The things that usually add time are not the coding: reviewing each phase, writing final copy, DNS and email-domain verification (can take hours to a day), and decisions about the open items in §8. Without AI help, the same scope would typically take a single developer 5–7 weeks.
