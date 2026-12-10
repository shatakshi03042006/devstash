# Current Feature: Auth Credentials - Email/Password Provider

<!-- Feature name and short description -->

Add a Credentials provider for email/password authentication with registration.

## Status 

<!-- Not Started | In Progress | Complete -->

In Progress

## Goals 

<!-- Goals and requirements -->

- Use bcryptjs for password hashing (already installed)
- Add a password field to the User model via migration if not already there
- Add a Credentials provider to `src/auth.config.ts` with an `authorize: () => null` placeholder
- Override the Credentials provider in `src/auth.ts` with bcrypt validation
- Create the registration route `POST /api/auth/register`:
  - Accept name, email, password, confirmPassword
  - Validate that the passwords match
  - Check whether the user already exists
  - Hash the password with bcryptjs
  - Create the user in the database
  - Return a success or error response
- GitHub OAuth still works

## Notes 

<!-- Any extra notes -->

- Spec: context/features/auth-phase-2-spec.md
- The User model already has a `passwordHash` field, so no migration should be needed
- Split pattern: placeholder provider in `auth.config.ts`, real logic in `auth.ts`
- Testing:
  1. Register via curl: `curl -X POST http://localhost:3000/api/auth/register -H "Content-Type: application/json" -d '{"name":"Test","email":"test@test.com","password":"password123","confirmPassword":"password123"}'`
  2. Go to `/api/auth/signin` and sign in with email and password
  3. Verify the redirect to `/dashboard`
  4. Verify GitHub OAuth still works
- Reference: https://authjs.dev/getting-started/authentication/credentials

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
