# Current Feature: Settings Page

Add a protected `/settings` page, linked from the user dropdown in the sidebar, and move the account actions from the profile page to it.

<!-- Feature name and short description -->

## Status 

<!-- Not Started | In Progress | Complete -->

In Progress

## Goals 

<!-- Goals and requirements -->

- Create a `/settings` page
- Add a Settings link to the user icon dropdown at the bottom of the sidebar
- Protect `/settings` the same way as the other signed-in routes (src/proxy.ts)
- Move the account actions (change password and delete account) from `/profile` to `/settings`
- Remove the account actions from `/profile`

## Notes 

<!-- Any extra notes -->

- The request says "forgot password", but `/profile` only has a Change password form (shown to users with a password) and a Delete account dialog; those are what move. The separate `/forgot-password` page is unchanged
- Existing pieces: `ProfileActions`, `ChangePasswordForm` and `DeleteAccountDialog` in `src/components/profile/`; user dropdown is `SidebarUser.tsx`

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
- Rate limiting: Upstash sliding window limits on sign-in, register, forgot and reset password, and resend verification
- Items list view: `/items/[type]` page with responsive 1/2/3 column ItemCard grid and type-colored left border
- Item create and delete: New Item dialog with type-based fields, `createItem` and `deleteItem` server actions, delete confirmation dialog and toasts
- Code editor: Monaco editor for snippets and commands in the New Item dialog, with window dots, language label, copy button and fluid height up to 400px
- Markdown editor: Write and Preview tabs with GitHub Flavored Markdown for notes and prompts in the New Item dialog, with copy button, themed preview and fluid height up to 400px
- Collection create: New Collection button in the top bar with a name and description modal, `createCollection` server action scoped to the user, toasts and refresh of the sidebar, dashboard and profile stats
- Collections pages: `/collections` list and `/collections/[id]` item view using the existing cards, collection cards and sidebar entries link to their pages, routes protected by the proxy
- Collection actions: edit modal, delete confirmation and disabled favorite button on `/collections/[id]`, three dots menu on collection cards, `updateCollection` and `deleteCollection` server actions that keep the items
- Global search: Cmd+K / Ctrl+K command palette with client-side fuzzy search across items and collections, opened from the top bar search box; item results go to the type page until an item drawer exists
- Pagination: numbered page links with disabled prev/next on `/items/[type]`, `/collections/[id]` and `/collections`, skip/take plus count queries (21 per page), pagination and dashboard limit constants in src/lib/constants.ts
