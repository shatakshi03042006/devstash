# Current Feature: Add Pro Badge to Sidebar

<!-- Feature name and short description -->

Add a PRO badge to the Files and Images types in the sidebar.

## Status 

<!-- Not started | In Progress | completed -->

Completed

## Goals 

<!-- Goals and requirements -->

- Show a PRO badge next to the Files and Images item types in the sidebar
- Use the ShadCN UI badge component
- Keep the badge clean and subtle
- PRO is written in uppercase

## Notes 

<!-- Any extra notes -->

- Spec: context/features/add-pro-badge-sidebar.md
- The sidebar types live in src/components/dashboard/SidebarTypes.tsx and already show an item count badge on the right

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
