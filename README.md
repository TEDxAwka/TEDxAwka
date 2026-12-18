# TEDxAwka

Next.js 15 App Router application for the TEDxAwka public site and admin CMS. The stack uses TypeScript, Tailwind, shadcn/ui, MongoDB Atlas, Mongoose, Zod, Auth.js credentials, Tiptap, Resend, and pnpm.

## Local setup

1. Install Node.js 22+ and pnpm, then run `pnpm install`.
2. Copy `.env.example` to `.env`, then open `.env` in a text editor. Replace `MONGODB_URI` with the connection string from your MongoDB Atlas cluster and set `AUTH_SECRET`, `SEED_ADMIN_EMAIL`, and `SEED_ADMIN_PASSWORD` (at least 12 characters).
3. Run `pnpm seed` to create the admin account and sample records. The seed script uses upserts and can be run again safely.
4. Start the app with `pnpm dev` and open `http://localhost:3000`.

The URI shown by `.env.example` is an instruction placeholder. The seed and site cannot connect until it is replaced with your real Atlas URI.

No database migration tool is used. Mongoose models define collection validation and indexes.

## Phase 1 status

The app structure, Zod environment validation, cached Mongoose connection, collection models, idempotent seed, credentials auth with admin/editor roles, admin navigation shell, and reusable `ListEditorShell` are in place. The root server page reads event content from a cached service and returns plain DTO data.

Figma MCP was not available in this session. Provide exports for admin frame `3:3` and the shared list/editor frames before adding frame-specific styling. Export Landing frame `55:640` to supply the ticket benefits used in seed data; those arrays are currently empty rather than filled with guessed content.
