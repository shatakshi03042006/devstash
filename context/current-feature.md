# Current Feature: Global Search / Command Palette

Add a global command palette (Cmd+K / Ctrl+K) with fuzzy search across items and collections. Spec: `context/features/global-search-spec.md`.

## Status 

<!-- Not Started | In Progress | Complete -->

In Progress

## Goals 

- Open the palette with Cmd+K (Mac) or Ctrl+K (Windows)
- Fuzzy search across all of the user's items and collections
- Group results into an Items section and a Collections section
- Support keyboard navigation (arrow keys, Enter to select)
- Show the item type icon on items and the item count on collections
- Selecting a collection goes to its collection page; selecting an item goes to the item drawer
- Clicking the TopBar search input opens the palette
- Show the ⌘K hint in the search input placeholder

## Notes 

- Use the shadcn `cmdk` Command component
- Search is client-side with no server round-trips; pre-fetch the searchable data on app load
- Search data: items (id, title, type, content preview) and collections (id, name, itemCount)
- Reuse the existing data fetching functions; scope all data to the signed-in user
- There is no item drawer yet, so decide where selecting an item should go (for example the item's type page) or build the drawer separately
- Content previews are loaded for every item up front, so keep them short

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
