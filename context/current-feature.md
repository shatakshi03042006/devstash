# Current Feature: Auth UI - Sign In, Register & Sign Out

<!-- Feature name and short description -->

Replace the NextAuth default pages with custom UI, and show the signed-in user at the bottom of the sidebar.

## Status 

<!-- Not Started | In Progress | Complete -->

In Progress

## Goals 

<!-- Goals and requirements -->

- Sign in page at `/sign-in`:
  - Email and password fields
  - "Sign in with GitHub" button
  - Link to the register page
  - Form validation and error display
- Register page at `/register`:
  - Name, email, password and confirm password fields
  - Form validation (passwords match, email format)
  - Submit to `/api/auth/register`
  - Redirect to sign-in on success
- Bottom of sidebar:
  - User avatar (GitHub image, or initials fallback)
  - User name and email
  - Dropdown on avatar click with a "Sign out" link
  - Clicking the icon goes to `/profile`
- Reusable avatar component that handles both the image and initials cases

## Notes 

<!-- Any extra notes -->

- Spec: context/features/auth-phase-3-spec.md
- Initials come from the name, e.g. "Brad Traversy" -> "BT"
- The spec is ambiguous in two places:
  - It asks for both a dropdown on avatar click and a click on the icon going to `/profile`
  - It puts the user at the bottom of the sidebar, but testing step 4 says "top bar"
- Testing:
  1. `/sign-in` renders the custom page
  2. Sign in with GitHub works
  3. Sign in with email and password works
  4. Avatar shows the GitHub image or initials
  5. Clicking the avatar opens the dropdown
  6. "Sign out" logs out and redirects
  7. Creating an account at `/register` redirects to sign-in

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
