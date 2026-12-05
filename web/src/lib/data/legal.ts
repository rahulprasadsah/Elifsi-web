// Privacy Policy and Terms of Use (docs/PRD.md §5.1, §6). Written in the
// Markdown dialect of lib/markdown.ts and rendered by ArticleBody.
//
// DRAFT (2026-12-05): written from what the site actually does (see AGENTS.md).
// The founder must review it, ideally with a lawyer, before launch. If the
// site's data handling changes (new service, new field, new retention rule),
// update this text in the same change.

export const LEGAL_UPDATED = "2026-12-05";

export const privacyMd = `
Elifsi Technologies Private Limited ("Elifsi", "we") runs elifsi.com.np. This policy explains what personal data the site collects, why, who processes it for us, how long we keep it, and what you can ask us to do with it.

## What we collect

### When you send an enquiry
Through the contact form (including Evrry early-access and partner requests) we collect your **name, email address, company (optional), enquiry type and message**, plus the page you sent it from. We use it only to reply to you and to follow up on your request.

### When you create an account
Accounts exist so candidates can apply with a verified email. We store your **email address**, and if you sign in with Google, the **name** on your Google account. Passwords are handled by Google Firebase Authentication; we never see or store them.

### When you apply for a role
We collect your **name, email, phone number (optional), the role and area you're applying for, your portfolio link (optional), your message and your CV**. We use it only to consider you for roles at Elifsi.

### Technical data
- **Sign-in cookie.** When you sign in we set one cookie, named “__session”, which keeps you signed in for up to 7 days. It is strictly necessary for accounts and is not used for tracking.
- **Spam protection.** Our forms use Cloudflare Turnstile, which checks your browser and network signals to tell people from bots.
- **Rate limits.** To stop abuse, we count form submissions per visitor using a one-way, salted hash of your IP address. We never store the IP address itself, and these counters are deleted after about an hour.
- **Analytics.** We use Vercel Web Analytics, which counts page views without cookies and without identifying you.

## Who processes data for us
We use these services to run the site. Each processes data only on our instructions:

- **Google Firebase** (accounts, database and file storage; our database is in Mumbai, India)
- **Vercel** (hosting and cookie-free analytics)
- **Resend** (sending our emails)
- **Cloudflare** (DNS and Turnstile spam protection)
- **Unsplash** (some photos are loaded from Unsplash's servers, which receive your IP address like any website you load images from)

We don't sell personal data and don't share it for advertising.

## How long we keep it
- **Applications and CVs:** 12 months after the last change to your application, unless you join Elifsi.
- **Enquiries:** 24 months, so we can follow up on ongoing conversations.
- **Accounts:** until you ask us to delete yours.

We may delete anything earlier.

## Your choices and rights
You can ask us to show you the personal data we hold about you, correct it, or delete it, including your account, applications and CV. Email [contact@elifsi.com.np](mailto:contact@elifsi.com.np) from the address you used, and we'll reply within 30 days. You can also withdraw an application at any time by emailing [careers@elifsi.com.np](mailto:careers@elifsi.com.np).

## Security
Data travels over HTTPS. CVs are never public: only you and Elifsi's hiring team can open them, and our team gets short-lived download links. Access to submissions is limited to authorised Elifsi staff.

## Children
The site is not meant for children under 16, and we don't knowingly collect their data.

## Changes
If we change this policy, we'll update this page and the date below.

## Contact
Elifsi Technologies Private Limited, Janakpur, Nepal. Email [contact@elifsi.com.np](mailto:contact@elifsi.com.np).
`;

export const termsMd = `
These terms apply when you use elifsi.com.np, run by Elifsi Technologies Private Limited ("Elifsi", "we"). By using the site you agree to them.

## Using the site
You may browse the site and use its forms for genuine enquiries and job applications. Don't misuse it: no spam, automated submissions, attempts to break its security, or content that is unlawful or infringes someone else's rights.

## Accounts
You're responsible for keeping your sign-in details safe and for what's done with your account. Give accurate information. We may suspend accounts that misuse the site.

## Job applications
Applying doesn't guarantee a reply, an interview or a job. Only send information and documents you have the right to share. How we handle your application is explained in our [Privacy Policy](/privacy).

## Enquiries and project work
Information on this site, including service descriptions and timelines, is general and not an offer. Any project work is agreed separately in writing.

## Evrry
Evrry is a product built by Elifsi. Descriptions of Evrry on this site may change as the product develops. Separate terms will apply to using the Evrry app itself.

## Content and trademarks
The site's text, design, code and the Elifsi and Evrry names and logos belong to Elifsi or its licensors. Some photos are used under the Unsplash licence. Don't copy or reuse our content beyond normal browsing and sharing links without our permission.

## No warranties
We work to keep the site accurate and available, but it is provided "as is". To the extent the law allows, we aren't liable for losses arising from using the site or relying on its general information.

## Links
Links to other websites are for convenience. We aren't responsible for their content.

## Changes
We may update these terms. The date below shows the latest version.

## Law
These terms are governed by the laws of Nepal.

## Contact
Questions about these terms: [contact@elifsi.com.np](mailto:contact@elifsi.com.np).
`;
