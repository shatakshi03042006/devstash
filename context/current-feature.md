# Current Feature: Collection Actions

Edit, delete and favorite buttons on the collection page, and a three dots menu on collection cards.

## Status 

<!-- Not Started | In Progress | Complete -->

In Progress

## Goals 

- Add edit, delete and favorite buttons to the `/collections/[id]` page
- Edit opens a modal to edit the collection metadata (name and description), with an `updateCollection` server action scoped to the user
- Delete asks for confirmation first, with a `deleteCollection` server action scoped to the user
- Deleting a collection must NOT delete its items; they just stop belonging to that collection (the join rows cascade)
- After deleting from the collection page, redirect to `/collections`
- The favorite button is only an icon/button for now, with no favorite functionality
- On the cards at `/collections` and the dashboard, the three dots icon opens a dropdown with edit, delete and favorite
- Clicking anywhere else on a card goes to that collection's page, and the three dots menu must not trigger that navigation
- Show toasts and refresh the sidebar, dashboard and profile stats after changes
- Add unit tests for the server actions and db functions

## Notes 

- Favorite is a placeholder: render the icon/button and the menu entry but don't wire it up
- Reuse the New Collection modal form and the delete item confirmation dialog patterns
- Scope all queries to the signed-in user
- Existing collection names are unique per user, so editing to a taken name should return a friendly error
- Unfinished earlier feature, kept in git stashes: the New Item collection picker (the Edit Item form and `updateItem` don't exist yet)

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
