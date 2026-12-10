# Current Feature: Forgot Password

<!-- Feature name and short description -->

Add a "Forgot password?" link that emails the user a link to set a new password, using the existing VerificationToken model for reset tokens.

## Status 

<!-- Not Started | In Progress | Complete -->

In Progress

## Goals 

<!-- Goals and requirements -->

- "Forgot password?" link on the sign-in page
- `/forgot-password` page with an email field that sends a reset link through Resend
- Show the same confirmation whether or not the account exists
- `/reset-password` page, opened from the emailed link, with new password and confirm password fields
- Validate the new password with the same rules as registration
- Save the new bcrypt hash, delete the used token and redirect to sign-in with a success message
- Reset links expire after 1 hour and work only once
- Invalid, expired or used links show a clear error with a way to request a new one
- Store reset tokens in the existing `VerificationToken` model (no migration)

## Notes 

<!-- Any extra notes -->

- Keep reset tokens separate from email verification tokens, e.g. by prefixing the identifier with `password-reset:`, so one kind of link cannot be used as the other
- Store only a hash of the token, as email verification does
- Users who signed up with GitHub have no password, so do not send them a reset link
- Limit how often a reset email can be requested
- `scripts/delete-users.ts` should also delete reset tokens for the users it removes
- `EMAIL_VERIFICATION_ENABLED` does not affect this feature; reset emails need Resend either way
- Without a verified domain, Resend only delivers to the Resend account owner's email, so other users cannot receive reset links yet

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
- Email verification: Resend verification link on register, EMAIL_VERIFICATION_ENABLED toggle, script to delete non-demo users
