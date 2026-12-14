# Current Feature: Rate Limiting for Auth

<!-- Feature name and short description -->

Add rate limiting to the authentication flows to stop brute force attacks, credential stuffing and abuse of the email-sending flows.

## Status 

<!-- Not Started | In Progress | Complete -->

In Progress

## Goals 

<!-- Goals and requirements -->

- Rate limit the auth flows below using Upstash Redis with `@upstash/ratelimit` and the sliding window algorithm:

  | Flow | Limit | Window | Key by |
  |------|-------|--------|--------|
  | Login (credentials) | 5 attempts | 15 min | IP + email |
  | Register | 3 attempts | 1 hour | IP |
  | Forgot password | 3 attempts | 1 hour | IP |
  | Reset password | 5 attempts | 15 min | IP |
  | Resend verification | 3 attempts | 15 min | IP + email |

- Reusable utility in `src/lib/rate-limit.ts` returning `{ success, remaining, reset }`
- Get the IP from the `x-forwarded-for` header
- API routes return 429 with `{ error: "Too many attempts. Please try again in X minutes." }` and a `Retry-After` header
- Show a friendly "too many attempts" message on the frontend
- Fail open: if Upstash is unavailable, or not configured, let the request through

## Notes 

<!-- Any extra notes -->

- Spec: context/features/rate-limiting-spec.md
- Needs `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`, from a free Upstash Redis database; add them to `.env`, `.env.example` and Vercel
- Differences between the spec and this codebase:
  - Only login (`/api/auth/callback/credentials`) and register (`/api/auth/register`) are API routes. Forgot password, reset password and resend verification are server actions, so they are limited inside the action and return an error message instead of a 429
  - The app has no toast library; errors are shown inline in the forms, as elsewhere. Adding toasts would be a separate change
- Login is the tricky one: it goes through NextAuth's credentials handler, so limit it in the sign-in server action and in `authorize`, keyed by IP and email
- Count login attempts per IP + email so one person cannot lock out another user from a different address
- Free Upstash tier allows 10k requests a day, enough for this
- Without the Upstash variables set, rate limiting should be skipped, so local development works unchanged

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
- Forgot password: emailed single-use reset link, /forgot-password and /reset-password pages
- Profile page: /profile with user info, usage stats, change password and delete account
