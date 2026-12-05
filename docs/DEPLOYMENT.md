# Elifsi Website: Environments, Deployment and Launch

**Related:** [PRD.md](PRD.md) · [TECHNICAL-DESIGN.md](TECHNICAL-DESIGN.md) · [DATA-MODEL.md](DATA-MODEL.md)

## 1. Environments

| Environment | URL | Firebase project | Vercel environment |
|---|---|---|---|
| Local | `http://localhost:3000` | **Emulators** for automated tests; `elifsi-np` for manual work | n/a |
| Preview | `elifsi-web-git-<branch>.vercel.app` + a fixed alias `preview.elifsi.com.np` | `elifsi-np` (real data!) | Preview |
| Production | `https://elifsi.com.np` (`www` redirects to it) | `elifsi-np` | Production |

**Decision (2026-12-05): one Firebase project, `elifsi-np`, for development and production.** It is simpler to run, at the cost of test data living next to real data. To keep that safe:
- Automated tests (Vitest integration, rules tests, Playwright) run against the **Firebase Emulator**, never `elifsi-np`.
- Manual test accounts and test applications/enquiries are deleted before launch (checklist §7), and test admin claims are revoked.
- Preview deployments use the same project, so anything submitted on a preview is real data.

Preview deployments get a fixed `preview.elifsi.com.np` alias because Firebase's list of allowed sign-in domains doesn't accept wildcards like `*.vercel.app`.

## 2. Firebase setup (project `elifsi-np`)

1. **Create the project** in the Firebase console and switch it to the **Blaze** plan. Then set a **budget alert** in Google Cloud Billing (e.g. US$5/month) so any unexpected cost is noticed early.
2. **Firestore:** create the database in **`asia-south1` (Mumbai)**, the closest region to Nepal. ⚠️ The location can't be changed later.
3. **Storage:** create the default bucket in the same region.
4. **Authentication → Sign-in method:** enable **Email/Password** and **Google**. Set the support email to `contact@elifsi.com.np`.
5. **Authentication → Settings → Authorized domains:** `localhost`, `elifsi.com.np`, `www.elifsi.com.np` (prod); `localhost`, `preview.elifsi.com.np` (dev).
6. **Authentication → Templates:** set the sender name to "Elifsi Technologies" for verification and password-reset emails.
7. **Project settings → General → Your apps:** add a **Web app** and copy its config. These are the `NEXT_PUBLIC_FIREBASE_*` values, which are safe to be public.
8. **Project settings → Service accounts → Generate new private key.** This downloads a JSON file. ⚠️ It's a secret. Never commit it or paste it into chat. Put its three values into Vercel (§4) and your own `.env.local`, then delete the file.
9. **Deploy rules** from `web/`: `npm run deploy-rules` (Admin SDK with the key in `.env.local`, no CLI login; `firestore` or `storage` to deploy one). Storage needs its bucket first. No composite indexes are needed (`firestore.indexes.json` is empty: the code filters in memory).
10. **Firestore TTL:** enable a TTL policy on `rateLimits.expiresAt`.
11. **Backups (P1):** turn on scheduled Firestore backups (daily, keep 7 days) on `elifsi-np`.

### Grant the first admin
After `contact@elifsi.com.np` has signed in to the site once:

```bash
cd web && npm run set-admin -- contact@elifsi.com.np
```

This ends that user's sessions; they sign in again to get the Admin link. To revoke, add `--revoke`.

## 3. Third-party services

| Service | Setup |
|---|---|
| **Resend** (email) | Add domain `elifsi.com.np` in Resend. It shows DNS records (an SPF `TXT` and an `MX` on the `send` subdomain, plus a DKIM `TXT` at `resend._domainkey`). Add them in Cloudflare (§5) and wait for "Verified". These records **don't touch** the MX records of your existing `contact@elifsi.com.np` inbox. Create an API key with "Sending access". |
| **Cloudflare Turnstile** | Cloudflare dashboard → Turnstile → add a site for `elifsi.com.np`, `www.elifsi.com.np`, `preview.elifsi.com.np`, `localhost`, in "Managed" mode. Copy the site key and the secret key. |
| **Vercel** | Import the git repo, set **Root Directory** to `web`, framework Next.js. The function region **`bom1` (Mumbai)** comes from `web/vercel.json`. Turn on **Web Analytics**. Set all env vars (§4) **before the first build**: the careers and article pages are built from Firestore. |
| **Google OAuth client** (for Google sign-in with `authDomain` = `elifsi.com.np`) | Google Cloud console → APIs & Services → Credentials → the "Web client (auto created by Google Service)" → **Authorized redirect URIs**: add `https://elifsi.com.np/__/auth/handler` (and `https://preview.elifsi.com.np/__/auth/handler`). **Authorized JavaScript origins**: add `https://elifsi.com.np`. Without this, Google sign-in fails in production with `redirect_uri_mismatch`. |

## 4. Environment variables

Set in **Vercel → Project → Settings → Environment Variables**. One Firebase project serves both, so Preview and Production share values except `NEXT_PUBLIC_SITE_URL` and `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`. Locally they go in `web/.env.local`, which is gitignored. The repo ships `web/.env.local.example` with empty values.

| Variable | Public? | Example / source |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | public | `https://elifsi.com.np` (Preview: `https://preview.elifsi.com.np`). Used for canonical URLs, the sitemap and email links |
| `NEXT_PUBLIC_FIREBASE_API_KEY` | public | Firebase web app config |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | public | `elifsi.com.np` in prod (see TECHNICAL-DESIGN §4.8); `<project>.firebaseapp.com` elsewhere |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | public | `elifsi-np` |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | public | from web app config |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | public | from web app config |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | public | from web app config |
| `FIREBASE_ADMIN_PROJECT_ID` | **secret** | `project_id` from the service-account JSON |
| `FIREBASE_ADMIN_CLIENT_EMAIL` | **secret** | `client_email` from the JSON |
| `FIREBASE_ADMIN_PRIVATE_KEY` | **secret** | `private_key` from the JSON (keep the `\n` line breaks; the code converts them) |
| `RESEND_API_KEY` | **secret** | Resend |
| `RESEND_FROM` | server | `Elifsi Technologies <noreply@elifsi.com.np>` |
| `RESEND_NOTIFY_EMAIL` | server | `contact@elifsi.com.np` |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | public | Turnstile |
| `TURNSTILE_SECRET_KEY` | **secret** | Turnstile |
| `RATE_LIMIT_SALT` | **secret** | Random string, used to hash IPs (`openssl rand -hex 32`) |

Never set `NEXT_PUBLIC_FIREBASE_EMULATORS`, `EMAIL_DISABLED`, `NEXT_DIST_DIR` or `*_EMULATOR_HOST` in Vercel: they are for the automated tests only.

## 5. Cloudflare DNS for `elifsi.com.np`

Add the domain in **Vercel → Project → Settings → Domains** first. Vercel then shows the exact records to create. Use those values; typically:

| Type | Name | Content | Proxy |
|---|---|---|---|
| `A` | `@` | `76.76.21.21` (or the value Vercel shows) | **DNS only** (grey cloud) |
| `CNAME` | `www` | `cname.vercel-dns.com` (or the value Vercel shows) | **DNS only** |
| `CNAME` | `preview` | `cname.vercel-dns.com` | **DNS only** |
| Resend records | `send`, `resend._domainkey` | as shown in Resend | DNS only |
| `TXT` (recommended) | `_dmarc` | `v=DMARC1; p=none; rua=mailto:contact@elifsi.com.np` | n/a |

Keep Vercel records on **DNS only**. Vercel issues the HTTPS certificate itself, and Cloudflare's proxy in front of it causes certificate and caching conflicts. Leave your existing `MX` records for the contact inbox untouched.

## 6. Release process

1. Work on a branch, then open a pull request. Vercel builds a **Preview** on `elifsi-np`.
2. `npm run test:all` passes: lint, then unit and integration tests, then rule tests, then build, then end-to-end tests.
3. Review the preview on desktop and phone.
4. Merge to `main`. Vercel deploys to **Production** automatically.
5. If Firestore or Storage rules or indexes changed, deploy them to `elifsi-np` **before** merging.
6. Rollback: Vercel → Deployments → "Promote" the previous deployment (instant).

## 7. Launch checklist

**Before DNS switch**
- [ ] All P0 items in PRD §5 work on the Preview URL
- [ ] `npm run test:all` green; rule tests cover every collection and Storage path
- [ ] Production Firebase: Storage bucket created, `npm run deploy-rules` run, TTL on `rateLimits.expiresAt`; Blaze plus a budget alert set
- [ ] Google OAuth client: `https://elifsi.com.np/__/auth/handler` added as a redirect URI
- [ ] Firebase authorized domains: `elifsi.com.np`, `preview.elifsi.com.np` added
- [ ] Test accounts, test applications, test enquiries and test CVs deleted from `elifsi-np`; test admin claims revoked
- [ ] First admin granted on `elifsi-np`
- [ ] The three seed roles (imported as **open** on 2026-12-05) and their drafted descriptions reviewed; close any that aren't really hiring
- [ ] Privacy Policy and Terms reviewed by Elifsi
- [ ] Resend domain **Verified**; Turnstile keys set for the production domains
- [ ] All Production env vars set in Vercel; no secrets in git (`git grep -i "private_key"` returns nothing)

**Switch and verify**
- [ ] Cloudflare records created (DNS only); Vercel shows the domain as "Valid", with HTTPS active
- [ ] `www.elifsi.com.np` redirects to `elifsi.com.np`
- [ ] Sign up (email), verify the email, sign in, then sign out; Google sign-in, **including on Safari/iPhone**
- [ ] Apply to a job with a PDF CV: record in admin, both emails received, CV downloads from admin
- [ ] Contact form, Evrry early-access and partner requests: records plus email
- [ ] A non-admin account gets 404 on `/admin`
- [ ] `sitemap.xml` and `robots.txt` correct; submit the sitemap to Google Search Console
- [ ] Lighthouse (mobile, homepage): Perf ≥ 90, A11y ≥ 95, SEO 100
- [ ] No console errors; Vercel logs clean for 24 h

**After launch**
- [ ] Delete test applications and enquiries
- [ ] Schedule the retention clean-up promised in the Privacy Policy (applications 12 months, enquiries 24 months)
- [ ] Turn on Firestore backups (P1) and App Check (P1)
- [ ] Replace Company/Careers stock photos with real ones
