# Current Feature: Stats & Sidebar

<!-- Feature name and short description -->

Show dashboard stats from the database instead of src/lib/mock-data.ts, and show the system item types and real collections in the sidebar.

## Status 

<!-- Not started | In Progress | completed -->

Completed

## Goals 

<!-- Goals and requirements -->

- Main area stats reflect database data, keeping the current design/layout
- Sidebar shows the system item types with their icons, linking to /items/[typename]
- Sidebar shows actual collections from the database
- "View all collections" link under the collections list, going to /collections
- Favorite collections keep the star icon; recent collections show a colored circle based on the most-used item type in that collection
- Database functions live in src/lib/db/items.ts (use src/lib/db/collections.ts as reference)

## Notes 

<!-- Any extra notes -->

- Spec: context/features/stats-sidebar-spec.md
- src/lib/db/items.ts already exists (dashboard items and item stats), so extend it rather than create it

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
