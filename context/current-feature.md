# Current Feature: Collection Create

<!-- Feature name and short description -->

Create a new collection from a button in the top bar. A modal collects a name and a description, and the app updates everywhere collections show once it is saved.

## Status 

<!-- Not Started | In Progress | Complete -->

In Progress

## Goals 

<!-- Goals and requirements -->

- Add a "New Collection" button in the top bar, next to "New Item"
- The button opens a modal (shadcn/ui Dialog) with the fields:
  - Name (required)
  - Description (optional)
- Validate on the server with Zod, in `src/lib/collection-schemas.ts`
- Follow the item patterns:
  - Collections are scoped to the user: `userId` comes from the session, never from the client
  - Add a `createCollection` function in `src/lib/db/collections.ts`
  - Server components read collections through `lib/db` functions
  - Create through a server action in `src/actions/collections.ts`; API routes only for client-side fetches
- Show a success toast and an error toast
- On success, close the modal and refresh everything that shows collections:
  - Sidebar collections
  - Dashboard recent collections and stats cards
  - Profile usage stats
- Add Vitest tests for the new server code (validation, success, duplicate name, errors)

## Notes 

<!-- Any extra notes -->

- Collection names are unique per user (`@@unique([userId, name])`), so a duplicate name needs a clear error message
- Existing reads are in `src/lib/db/collections.ts` (`getRecentCollections`, `getSidebarCollections`, `getCollectionStats`), used by the sidebar, dashboard and profile
- The `Collection` model has `name`, `description`, `isFavorite` and an optional `defaultTypeId`. This feature sets only name and description
- Decision: the create form uses a server action, matching items and `context/coding-standards.md`. Add an API route only if a client-side fetch is needed
- Free plan limits (3 collections) are not enforced yet, since billing does not exist
- Toasts use the existing `sonner` setup, and `<Toaster />` is already in the root layout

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
