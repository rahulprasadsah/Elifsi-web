# Elifsi Website: Page Map

**Related:** [PRD.md](PRD.md) · [TECHNICAL-DESIGN.md](TECHNICAL-DESIGN.md)

Each prototype file in `UI/` and the route it becomes. **Source** says where its content comes from:

- **Code** means a typed data file in `src/lib/data/`, edited by a developer.
- **CMS** means Firestore, edited in `/admin`.
- **Code + CMS** means code defaults that admins can override by slug.

The prototype's `.html` addresses were never public, so no redirects are needed for them. The `?stage=` contact links keep working unchanged.

## Public pages

| Prototype file | Route | Source | Rendering | Notes |
|---|---|---|---|---|
| `index.html` | `/` | Code | Static | Hero diagram, disciplines grid, Position + "Where are you today?", audience tiles, Evrry section, Method rail, Insights preview (latest 4 published), closing CTA |
| `services.html` | `/services` | Code | Static | |
| `service-web-mobile.html` | `/services/web-mobile` | Code | Static | One template, `/services/[slug]` |
| `service-ai-systems.html` | `/services/ai-systems` | Code | Static | |
| `service-automation.html` | `/services/automation` | Code | Static | |
| `service-squads.html` | `/services/squads` | Code | Static | |
| `service-maintenance.html` | `/services/maintenance` | Code | Static | |
| `partners.html` | `/who-we-build-for` | Code | Static | Address matches the nav label |
| `partner-individuals.html` | `/who-we-build-for/individuals` | Code | Static | One template, `/who-we-build-for/[slug]` |
| `partner-startups.html` | `/who-we-build-for/startups` | Code | Static | |
| `partner-smbs.html` | `/who-we-build-for/smbs` | Code | Static | |
| `partner-agencies.html` | `/who-we-build-for/agencies` | Code | Static | |
| `partner-enterprise.html` | `/who-we-build-for/enterprise` | Code | Static | |
| `partner-governments.html` | `/who-we-build-for/governments` | Code | Static | |
| `evrry.html` | `/products/evrry` | Code | Static | Under the "Products" nav menu. `/evrry` redirects here. |
| `process.html` | `/process` | Code | Static | |
| `insights.html` | `/insights` | Code + CMS | Static + revalidate | Lists published articles |
| `insight-architecture.html` | `/insights/single-team-ownership` | Code + CMS | Static + revalidate | One template, `/insights/[slug]` |
| `insight-ai-systems.html` | `/insights/reliable-ai-copilots` | Code + CMS | Static + revalidate | |
| `insight-automation.html` | `/insights/replacing-spreadsheet-operations` | Code + CMS | Static + revalidate | |
| `insight-performance-seo.html` | `/insights/structured-data-and-web-vitals` | Code + CMS | Static + revalidate | |
| `company.html` | `/company` | Code | Static | |
| `careers.html` | `/careers` | CMS (`jobs`) | Static + revalidate | Open jobs, or "Register your interest" when none are open |
| (new) | `/careers/[slug]` | CMS (`jobs`) | Static + revalidate | Job detail + JobPosting JSON-LD |
| `careers-apply.html` | `/careers/apply` | Form → `applications` | Dynamic, sign-in required | `?job=<slug>` (replaces the prototype's `?role=`); CV upload added |
| `contact.html` | `/contact` | Form → `inquiries` | Static page, form posts to `/api/contact` | `?stage=` pre-selects the type |
| `sign-in.html` | `/sign-in` | Firebase Auth | Dynamic | `?redirect=` supported; demo buttons removed |
| (new) | `/privacy` | Code | Static | Required before launch |
| (new) | `/terms` | Code | Static | |
| (new) | `not-found` | Code | Static | Branded 404 |

## Admin pages (all dynamic, admin-only, `noindex`)

| Prototype | Route | Purpose |
|---|---|---|
| `adminelifsi.html` (overview) | `/admin` | Dashboard counts and recent items |
| tab: Jobs | `/admin/jobs`, `/admin/jobs/new`, `/admin/jobs/[slug]` | List, create, edit, change status |
| tab: Applications | `/admin/applications`, `/admin/applications/[id]` | Filterable table; detail, CV download, status, notes |
| tab: Inquiries | `/admin/inquiries`, `/admin/inquiries/[id]` | Inbox; status, notes |
| tab: Articles | `/admin/articles`, `/admin/articles/new`, `/admin/articles/[slug]` | Markdown editor with preview, publish |
| tab: Case Studies | not in v1 | Moves to a later phase with a public case-studies page |

## API routes

| Route | Method | Auth | Purpose |
|---|---|---|---|
| `/api/auth/session` | POST / DELETE | ID token / session | Create or clear the session cookie |
| `/api/careers/apply` | POST | Signed-in user | Submit an application |
| `/api/contact` | POST | Public + Turnstile | Submit an enquiry (incl. Evrry) |
| `/api/admin/applications/[id]/cv` | GET | Admin | Redirect to a 10-minute signed CV link |
| `/__/auth/*` | rewrite | n/a | Proxy to Firebase Auth handler (Google sign-in on Safari) |

Admin create/update/delete runs through **Server Actions** inside the admin pages, not public API routes.

## Status

All 26 public routes above exist in `web/` (Phase 1). Not built yet: `/careers/[slug]` (Phase 3), `/privacy`, `/terms`, branded `not-found` (Phase 6), admin routes (Phase 4), API routes (Phases 2, 3, 5).

## Navigation (unchanged from the UI)

Services ▾ · Who We Build For ▾ · Products ▾ (Evrry) · Process · Insights · Careers · Company · Contact, plus Sign In / account menu and the "Start a Project" button. The footer keeps its current columns. Privacy and Terms links are added to the footer's bottom row.

## Generated files

`/sitemap.xml` (all static pages, open jobs, published articles) · `/robots.txt` · `/opengraph-image` (static, from the brand assets) · `/icon` (from the logo mark).
