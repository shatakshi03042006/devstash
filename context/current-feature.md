# Current Feature: Auth Setup - NextAuth + GitHub Provider

<!-- Feature name and short description -->

Set up NextAuth v5 with Prisma adapter and GitHub OAuth. Use NextAuth's default pages for testing.

## Status 

<!-- Not Started | In Progress | Complete -->

In Progress

## Goals 

<!-- Goals and requirements -->

- Install NextAuth v5 (`next-auth@beta`) and `@auth/prisma-adapter`
- Set up the split auth config pattern for edge compatibility
- Add the GitHub OAuth provider
- Protect `/dashboard/*` routes using the Next.js 16 proxy
- Redirect unauthenticated users to sign-in
- Files to create:
  - `src/auth.config.ts` - edge-compatible config (providers only, no adapter)
  - `src/auth.ts` - full config with Prisma adapter and JWT strategy
  - `src/app/api/auth/[...nextauth]/route.ts` - export handlers from auth.ts
  - `src/proxy.ts` - route protection with redirect logic
  - `src/types/next-auth.d.ts` - extend Session type with user.id

## Notes 

<!-- Any extra notes -->

- Spec: context/features/auth-phase-1-spec.md
- Use Context7 to verify the newest NextAuth config and conventions
- Use `next-auth@beta` (not `@latest`, which installs v4)
- Proxy file must be at `src/proxy.ts` (same level as `app/`)
- Use a named export: `export const proxy = auth(...)`, not a default export
- Use `session: { strategy: 'jwt' }` with the split config pattern
- Don't set a custom `pages.signIn`; use NextAuth's default page
- Environment variables needed: `AUTH_SECRET`, `AUTH_GITHUB_ID`, `AUTH_GITHUB_SECRET`
- Testing: `/dashboard` should redirect to sign-in; sign in with GitHub; verify redirect back to `/dashboard`
- References: https://authjs.dev/getting-started/installation#edge-compatibility and https://authjs.dev/getting-started/adapters/prisma
- The unstarted code scan quick wins are saved in context/features/code-scan-quick-wins.md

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
