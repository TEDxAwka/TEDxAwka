# TEDxAwka

Next.js 15 App Router application for the TEDxAwka public website and admin CMS. It uses TypeScript, Tailwind, MongoDB Atlas with Mongoose, Zod, Auth.js credentials, Tiptap, Resend, S3-compatible object storage, and pnpm.

## Local setup

1. Use Node.js 22+ and pnpm. Install dependencies with `pnpm install`.
2. Copy `.env.example` to `.env` and configure `MONGODB_URI`, `AUTH_SECRET` (at least 32 characters), `AUTH_URL`, `SEED_ADMIN_EMAIL`, and `SEED_ADMIN_PASSWORD` (at least 12 characters).
3. Allow the development machine’s IP in MongoDB Atlas Network Access and create a database user with access to the application database.
4. Run `pnpm seed` to create or update the admin and insert idempotent sample content. Seeded sample content stays draft except for the FAQs; review all names and details before publishing.
5. Run `pnpm dev` and open `http://localhost:3000`. Sign in at `/login` with the seed admin credentials.

The placeholder MongoDB URI in `.env.example` cannot connect. Keep real credentials in `.env` or the deployment secret store; never commit them.

## Admin and content

The admin CMS includes dashboard, events, speakers, programme, news, sponsors, tickets, team, FAQs, media, settings, and inbox. Content mutations validate input, enforce roles, write audit entries, and revalidate public content tags. Public database reads use cached server services and DTOs.

News supports draft and published articles, unique slugs, sanitized Tiptap JSON/HTML, authenticated unsaved previews at `/api/preview`, a public `/news` index, and `/news/[slug]` detail pages. Preview sanitization allows a limited set of rich-text elements and HTTP/HTTPS links only.

Contact messages and newsletter subscriptions are stored in MongoDB. Both forms validate inputs, use honeypots and MongoDB-backed hashed-IP rate limits. Contact email notifications are sent through Resend when configured; a notification failure does not discard a saved message. Admin Settings and Media show whether required integration configuration is present.

Media uploads use S3-compatible storage. Configure `STORAGE_BUCKET`, `STORAGE_REGION`, `STORAGE_ACCESS_KEY_ID`, and `STORAGE_SECRET_ACCESS_KEY`; set `STORAGE_ENDPOINT` for a compatible non-AWS service. Upload a test image to verify actual bucket permissions and retrieval.

## Ticket checkout

Ticket checkout uses Moniepoint hosted checkout links. Create and verify one HTTPS payment link per ticket in TEDxAwka’s Moniepoint Business account, then add it to that ticket in Admin → Tickets. The public `/go/ticket/[id]` route requires a published ticket and event, an open sales window, and a valid HTTPS URL; it records a click and issues a 302 redirect.

This link flow does not verify successful payments or create orders, receipts, QR tickets, refunds, or check-ins. Those require a separate, explicitly scoped Moniepoint API integration. Never use a live checkout to test a payment.

## Commands

- `pnpm dev` — local development
- `pnpm exec tsc --noEmit` — TypeScript check
- `pnpm lint` — ESLint
- `pnpm test` — unit tests for role decisions, rich-text sanitization, checkout URLs, and ticket availability rules
- `pnpm build` — production build
- `pnpm seed` — idempotent sample data and admin setup

## Before production launch

- Set production `AUTH_URL`, MongoDB access, Resend sender/API key, and S3-compatible storage credentials.
- Verify the production domain, MongoDB network access, email delivery, media upload/read, admin login, form submissions, and Moniepoint checkout links.
- Confirm the project owner has approved all public copy, media, speaker/team profiles, ticket prices, checkout URLs, and TEDx license wording.
- Review public and admin screens against the supplied Figma references and check mobile/accessibility behavior.
- Run `pnpm exec tsc --noEmit`, `pnpm lint`, `pnpm test`, and `pnpm build` before deployment.

The sitemap is served at `/sitemap.xml` and robots rules at `/robots.txt`; both use `AUTH_URL` as the public site base. Set it to the deployed HTTPS origin in production.
