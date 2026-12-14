# Current Feature: Profile Page

<!-- Feature name and short description -->

Create the profile page with user info, usage stats, change password and delete account.

## Status 

<!-- Not Started | In Progress | Complete -->

In Progress

## Goals 

<!-- Goals and requirements -->

- Profile page at the `/profile` route, protected so only signed-in users can open it
- Show user info: email, name, avatar (GitHub image, or initials) and account creation date
- Show usage stats: total items, total collections, and a count for each item type (snippets, prompts, notes, commands, links, files, images)
- Change password, shown only to users who signed up with email and password (not GitHub)
- Delete account, with a confirmation dialog to prevent accidental deletion
- Follow the existing patterns for data fetching and components

## Notes 

<!-- Any extra notes -->

- Spec: context/features/profile-spec.md
- The sidebar avatar already links to `/profile`, which currently shows a 404
- Avatar logic: use the GitHub image if there is one, otherwise initials from the name or email (`UserAvatar` already does this)
- `/profile` is outside `/dashboard`, so `src/proxy.ts` needs to protect it too, and it needs the sidebar layout to match the dashboard
- Stats must count only the signed-in user's own items and collections
- Deleting an account removes all of its items, collections and tags, so the confirmation should say so
- Changing a password should ask for the current password
- A user who deletes their account must be signed out afterwards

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
