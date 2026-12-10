# Current Feature: Email Verification on Register (with On/Off Toggle)

<!-- Feature name and short description -->

New users who register with email and password must click a link sent to their email before they can sign in. Emails are sent with Resend.

## Status 

<!-- Not Started | In Progress | Complete -->

In Progress

## Goals 

<!-- Goals and requirements -->

- Install the Resend SDK and read `RESEND_API_KEY` from the environment
- On registration, create an expiring verification token and email the user a verification link
- Clicking a valid link marks the user's email as verified and sends them to sign-in with a success message
- Expired, invalid or already used links show a clear error
- Block email/password sign-in until the email is verified, with a message saying why
- Let an unverified user request a new verification email
- After registering, tell the user to check their email
- GitHub sign-in keeps working without this step
- Add an `EMAIL_VERIFICATION_ENABLED` environment variable that turns verification on or off
  - On by default; only the value `false` turns it off
  - When off: registering sends no email, new users can sign in straight away, and no verification messages or resend button appear
  - When off, Resend is not needed, so any email address can register
  - When on: behaves as described above
- Document the variable in `.env.example`

## Notes 

<!-- Any extra notes -->

- The verification flow is already built, uncommitted, on `feature/email-verification`; only the toggle is left. Continue on that branch
- Reason for the toggle: no domain is linked to Resend yet, so emails only reach the Resend account owner
- Users who register while verification is off should be saved as verified, so turning it on later does not lock them out
- Set `EMAIL_VERIFICATION_ENABLED=false` in `.env` and in Vercel until a domain is verified
- The `User.emailVerified` field and the `VerificationToken` model already exist, so no migration should be needed
- Existing email/password users with no `emailVerified` value would be locked out; decide how to handle them before merging
- Resend's test sender (`onboarding@resend.dev`) only delivers to the Resend account owner's email; sending to anyone else needs a verified domain
- `RESEND_API_KEY` also has to be added to Vercel before deploying

## History 

<!-- Keep this updated, Earliest to latest-->

- Initial Next.js and Tailwind CSS setup
- Dashboard mock data (src/lib/mock-data.ts)
- Dashboard UI Phase 1: shadcn/ui setup, /dashboard layout, dark mode, top bar
- Dashboard UI Phase 2: collapsible sidebar with item type links, favorite and recent collections, user area, drawer below 1024px
- Dashboard UI Phase 3: main area with stats cards, recent collections, pinned items and recent items
- Prisma 7 + Neon PostgreSQL setup: initial schema and migration, Neon driver adapter client, db:test script
- Seed data: prisma/seed.ts with demo user, system item types, 5 collections and 18 items
- Dashboard collections: recent collection cards and collection stats from the database (src/lib/db/collections.ts)
- Dashboard items: pinned items, recent items and item stats from the database (src/lib/db/items.ts), seed pinned items and tags
- Stats & Sidebar: sidebar item types and collections from the database, type-colored dots on recent collections, view all collections link
- Pro badge: PRO badge on the Files and Images types in the sidebar
- Auth Phase 1: NextAuth v5 with Prisma adapter and GitHub OAuth, JWT sessions, /dashboard routes protected by src/proxy.ts
- Auth Phase 2: email/password sign-in with the Credentials provider and POST /api/auth/register
- Auth Phase 3: custom /sign-in and /register pages, user avatar and sign out menu in the sidebar
