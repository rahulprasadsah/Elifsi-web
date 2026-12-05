# Elifsi Website: Data Model (Firebase)

**Related:** [PRD.md](PRD.md) · [TECHNICAL-DESIGN.md](TECHNICAL-DESIGN.md)

Firestore holds all structured data. Cloud Storage holds uploaded files. Every timestamp is a Firestore `Timestamp` set by the server (`FieldValue.serverTimestamp()`). Fields marked *server* are only ever written by the Admin SDK.

---

## 1. Collections

### `users/{uid}`
Created by the server on first successful session.

| Field | Type | Notes |
|---|---|---|
| `email` | string | From Firebase Auth |
| `displayName` | string \| null | |
| `provider` | `"password"` \| `"google.com"` | |
| `createdAt`, `lastSignInAt` | timestamp | *server* |

The admin role is **not** stored here. It's the `admin` custom claim on the auth token, so a user can never grant it to themselves.

### `jobs/{slug}`
The document ID is the URL slug, e.g. `full-stack-developer`.

| Field | Type | Notes |
|---|---|---|
| `title` | string | "Full-Stack Software Developer" |
| `code` | string | "ENG-01" (shown in lists, as in the UI) |
| `department` | `"Engineering"` \| `"AI Systems"` \| `"Design"` \| `"Operations"` \| `"Other"` | |
| `location` | string | "Janakpur / Hybrid" |
| `employmentType` | `"Full-time"` \| `"Part-time"` \| `"Contract"` \| `"Internship"` | |
| `summary` | string | 1–2 sentences for the list |
| `descriptionMd` | string | Markdown body: responsibilities, requirements, benefits |
| `status` | `"draft"` \| `"open"` \| `"closed"` | Only `open` is public |
| `openedAt`, `closesAt` | timestamp \| null | `closesAt` is optional and shown on the page and in JobPosting JSON-LD |
| `createdAt`, `updatedAt` | timestamp | *server* |
| `updatedBy` | string (uid) | *server* |

Seed data: the three roles in the prototype (`ENG-01`, `AI-02`, `DES-03`) are imported as **draft**, so nothing goes public until an admin opens it.

### `applications/{applicationId}`
Auto-generated ID. **Written by the server only.**

| Field | Type | Notes |
|---|---|---|
| `uid` | string | Applicant's auth uid |
| `jobSlug` | string \| null | null = "General interest" |
| `jobTitle` | string | Snapshot at time of applying (survives job edits) |
| `name`, `email` | string | `email` comes from the verified session |
| `phone` | string \| null | |
| `department` | string | |
| `portfolioUrl` | string \| null | Validated `https://` URL |
| `message` | string | ≤ 3,000 chars |
| `cv` | `{ path, fileName, contentType, size }` | Path in Storage (see §3) |
| `status` | `"new"` \| `"reviewing"` \| `"interview"` \| `"offer"` \| `"hired"` \| `"rejected"` | Starts `new` |
| `adminNotes` | string | Admin-only, never shown to the applicant |
| `statusHistory` | array of `{ status, at, by }` | Appended by admin actions |
| `createdAt`, `updatedAt` | timestamp | *server* |
| `retainUntil` | timestamp | `updatedAt` + 12 months (unless hired); a scheduled clean-up deletes the doc and its CV (P1) |

### `inquiries/{inquiryId}`
Auto-generated ID. **Written by the server only.**

| Field | Type | Notes |
|---|---|---|
| `type` | `"individual"` \| `"idea"` \| `"design"` \| `"automation"` \| `"agency"` \| `"government"` \| `"team"` \| `"maintenance"` \| `"careers"` \| `"evrry"` \| `"evrry-partner"` | Same values as the prototype's contact-form options and `?stage=` links |
| `name`, `email` | string | |
| `company` | string \| null | |
| `message` | string | ≤ 5,000 chars |
| `sourcePage` | string | Path the form was sent from |
| `status` | `"new"` \| `"replied"` \| `"archived"` | |
| `adminNotes` | string | |
| `createdAt`, `updatedAt` | timestamp | *server* |

### `articles/{slug}`
These override or extend the code-written articles in `src/lib/data/articles`. A document with the same slug as a code article replaces it.

| Field | Type | Notes |
|---|---|---|
| `title`, `summary` | string | `summary` is 40–60 words |
| `category` | string | "Architecture", "AI Systems", … |
| `readMinutes` | number | |
| `keyTakeaways` | string[] | |
| `bodyMd` | string | Markdown |
| `coverImage` | `{ path, alt, width, height }` \| null | P1 |
| `status` | `"draft"` \| `"published"` | |
| `publishedAt`, `createdAt`, `updatedAt` | timestamp | |
| `updatedBy` | string (uid) | |

**Display fields used by the code articles** (`web/src/lib/data/articles.ts`), to add here when the article editor is built in Phase 4, or leave to the page's defaults: `lead`, `metaTitle`, `takeawayLabel`, `inlineCta {label, stage}`, `closingCta {label, stage}`, `photo`.

### `rateLimits/{key}`
**Server only. No client access.** `key` is e.g. `apply:{uid}` or `contact:{ipHash}`.

| Field | Type |
|---|---|
| `count` | number |
| `windowStart` | timestamp |
| `expiresAt` | timestamp (Firestore TTL policy deletes old docs) |

## 2. Indexes (`firestore.indexes.json`)

| Collection | Fields | Used by |
|---|---|---|
| `jobs` | `status` ASC, `openedAt` DESC | Careers list |
| `applications` | `status` ASC, `createdAt` DESC | Admin filter |
| `applications` | `jobSlug` ASC, `createdAt` DESC | Admin filter by job |
| `applications` | `uid` ASC, `createdAt` DESC | "My applications", duplicate check |
| `inquiries` | `type` ASC, `createdAt` DESC | Admin filter |
| `inquiries` | `status` ASC, `createdAt` DESC | Admin inbox |
| `articles` | `status` ASC, `publishedAt` DESC | Insights list |

TTL policy: `rateLimits.expiresAt`.

## 3. Cloud Storage layout

| Path | Contents | Who can write | Who can read |
|---|---|---|---|
| `cvs/{uid}/{uploadId}/{fileName}` | Applicant CVs | The owner only (PDF/DOC/DOCX, ≤ 5 MB) | The owner + admins (admins normally via signed URL) |
| `articles/{slug}/{fileName}` | Article images (P1) | Admins (image/*, ≤ 2 MB) | Public |

## 4. Firestore security rules

The deployed source of truth is `web/firestore.rules`; it is tested in `web/tests/rules/` (`npm run test:rules`). Keep this copy in step.

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function signedIn() { return request.auth != null; }
    function isAdmin()  { return signedIn() && request.auth.token.get('admin', false) == true; }
    function isOwner(uid) { return signedIn() && request.auth.uid == uid; }

    match /users/{uid} {
      allow read: if isOwner(uid) || isAdmin();
      allow write: if false;                       // server only
    }

    match /jobs/{slug} {
      allow read: if resource.data.status == 'open' || isAdmin();
      allow write: if isAdmin();
    }

    match /applications/{id} {
      allow read: if isAdmin() || isOwner(resource.data.uid);
      allow create, delete: if false;              // server only
      allow update: if isAdmin();
    }

    match /inquiries/{id} {
      allow read, update: if isAdmin();
      allow create, delete: if false;              // server only
    }

    match /articles/{slug} {
      allow read: if resource.data.status == 'published' || isAdmin();
      allow write: if isAdmin();
    }

    match /rateLimits/{key} {
      allow read, write: if false;                 // server only
    }

    match /{document=**} {
      allow read, write: if false;                 // deny everything else
    }
  }
}
```

In practice the public site and the admin panel read through the **Admin SDK on the server**. The rules exist so that nothing leaks even if the client SDK is pointed at Firestore directly.

## 5. Storage security rules

The deployed source of truth is `web/storage.rules`, tested in `web/tests/rules/storage.test.ts`. Keep this copy in step.

```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    function isAdmin() { return request.auth != null && request.auth.token.get('admin', false) == true; }

    match /cvs/{uid}/{uploadId}/{fileName} {
      allow read: if (request.auth != null && request.auth.uid == uid) || isAdmin();
      allow create: if request.auth != null && request.auth.uid == uid
        && resource == null                          // new files only: a CV can't be replaced
        && request.resource.size <= 5 * 1024 * 1024
        && request.resource.contentType.matches(
             'application/pdf|application/msword|application/vnd.openxmlformats-officedocument.wordprocessingml.document');
      allow update, delete: if false;
    }

    match /articles/{slug}/{fileName} {
      allow read: if true;
      allow write: if isAdmin()
        && request.resource.size <= 2 * 1024 * 1024
        && request.resource.contentType.matches('image/.*');
    }

    match /{allPaths=**} {
      allow read, write: if false;
    }
  }
}
```

## 6. Rule tests (must pass before deploy)

For each path, test **anonymous / signed-in other user / owner / admin** × **read / create / update / delete**. In particular:
- a signed-in non-admin cannot list `applications` or `inquiries`;
- a user cannot read another user's CV;
- a user cannot upload a CV over 5 MB or in a non-document format;
- nobody can write `applications`, `inquiries` or `rateLimits` from the client.
