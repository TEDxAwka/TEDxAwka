# TEDxAwka project rules

Build the public website and admin CMS in one Next.js 15 App Router application.

## Design source of truth

Figma file key: `obBj4F94nBZoEwpUUjhwNL`. Use `get_design_context` one frame at a time and match layout, spacing, type, color, and components. Do not invent design. If Figma MCP is unavailable, request exported screenshots before implementing frame-specific visuals.

Admin frames: `3:3` Dashboard, `3:122` Events, `3:225` Speakers, `3:334` Programme, `3:443` News, `3:546` Sponsors, `3:649` Tickets, `3:752` Media, `3:855` Settings.

Public frames: `55:640` Landing, `88:42` About, `89:276` Contact, `147:118` Registration, `155:385` Registration overlay (speaker detail), `73:141` Footer, `55:875` and `122:176` Splash preloader.

All admin list/editor screens use one `ListEditorShell` with ALL/PUBLISHED/DRAFT filters, table, side editor panel, and Save draft / Preview / Publish actions. Configure it per entity. Team, FAQs, Inbox (contact messages and newsletter subscribers), and public News list/detail follow the evidenced visual style.

## Stack

Use strict TypeScript, Tailwind, shadcn/ui, MongoDB Atlas with Mongoose, Zod, Auth.js credentials with `admin` and `editor` roles, Tiptap storing JSON with sanitized HTML, Resend, and pnpm. Do not substitute technologies.

## MongoDB

- `src/server/db/connection.ts` caches the Mongoose connection on `globalThis` for hot reload and serverless use. Read `MONGODB_URI` from Zod-validated env.
- Define one Mongoose model per collection in `src/server/db/models/`. Use schema validation, timestamps, and declare all indexes in schemas. Required indexes include unique speaker/post slugs, unique user/subscriber emails, ticket click `{ ticketTypeId, createdAt }`, and status/sortOrder where relevant.
- Embed data read together (ticket benefits, social links); reference shared data by ObjectId (session speaker, sponsor logo media, event references). Use `lean()` for public reads.
- Never pass ObjectIds or Mongoose documents to client components. Map service results to plain DTOs with string IDs.
- No migration tool. Schema changes are code changes. Seed with idempotent `scripts/seed.ts`.

## Data and content

- Event name, date, venue, phone, email, socials, footer copy, hero text, and FAQs come from the database (`events`, `settings`, `faqs`); never hardcode them into public pages.
- Seed 27 May 2027 at Genesis Cinema, Awka.
- Do not copy leftover template text such as Founder Institute, “135+ Startups”, or a web development newsletter blurb.
- Collections: `users`, `events`, `speakers`, `sessions`, `posts`, `sponsors`, `tickettypes`, `ticketclicks`, `media`, `teammembers`, `faqs`, `contactmessages`, `newslettersubscribers`, `settings`, `auditlogs`.
- Content collections have `draft | published | archived` status, timestamps, and `sortOrder` where relevant.
- Store money as integer kobo. Seed Regular, Premium, and VIP at ₦10,000, ₦20,000, and ₦50,000 with Landing frame benefits.

## Payments and ticket links

Use Moniepoint, never Paystack. Each ticket type has `checkoutUrl` with a Moniepoint payment link. “Book your Spot” goes to `/go/ticket/[id]`, which inserts a `ticketclicks` document and returns a 302 to a validated HTTPS checkout URL. Closed tickets are disabled. Dashboard click counts come from `ticketclicks`. Say “Moniepoint” in admin copy. Do not build in-app payments unless explicitly requested (optional Phase 6).

## Engineering rules

- Keep routes/pages thin and business logic in `src/server/services`; only services use models.
- Every admin mutation calls `requireRole()`, validates with Zod, and writes an `auditlogs` entry. Publish/unpublish calls `revalidateTag`.
- Public pages are cached server components. Draft preview is authenticated at `/api/preview`.
- Validate environment variables in `src/lib/env.ts`; maintain `.env.example` with MongoDB, Auth, Resend, and storage keys.
- Contact/newsletter forms use Zod, honeypot, rate limiting, database storage, and Resend notification.
- Responsive, mobile-first, accessible, SEO metadata and sitemap. No `any` or dead code.
- Seed one admin, sample event, three speakers, sessions, sponsors, tickets, FAQs, and team.

## Phases

Stop after each phase and summarize changes and run instructions.

1. Scaffold, env, `AGENTS.md`, Mongoose connection/models/seed, auth, admin shell (sidebar/topbar), and `ListEditorShell`.
2. Admin CRUD: events, speakers, programme (PDF export), news, sponsors, tickets, team, FAQs, media upload, settings, inbox, dashboard stats and recent activity.
3. Public site from Figma: preloader, landing, about, speakers/detail overlay, programme, tickets, news, contact, newsletter, footer.
4. Ticket redirect/click tracking, emails, SEO, sitemap, error boundaries.
5. Tests (services, redirect, auth guards), accessibility, README.
6. Optional Moniepoint in-app checkout (orders, signed webhook, QR tickets, check-in), only if requested.
