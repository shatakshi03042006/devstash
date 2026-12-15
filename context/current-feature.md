# Current Feature: Homepage Mockup

A static marketing homepage prototype for DevStash in `prototypes/homepage/` (`index.html`, `styles.css`, `script.js`), built around a "chaos to order" hero.

<!-- Feature name and short description -->

## Status 

<!-- Not Started | In Progress | Complete -->

In Progress

## Goals 

<!-- Goals and requirements -->

- Create `prototypes/homepage/` with `index.html`, `styles.css` and `script.js`
- Dark theme using the item type colors: snippet `#3b82f6`, prompt `#f59e0b`, command `#06b6d4`, note `#22c55e`, file `#64748b`, image `#ec4899`, URL `#6366f1`
- Fixed navigation: logo, Features/Pricing links, Sign In and Get Started buttons; gets more opaque on scroll
- Hero text above the visual: "Stop Losing Your Developer Knowledge" headline with gradient text, subheadline about scattered knowledge, CTA buttons
- Hero visual with three parts side by side:
  - Chaos container ("Your knowledge today...") with 8 floating icons: Notion, GitHub, Slack, VS Code, browser tabs, terminal, text file, bookmark
  - Pulsing arrow in the centre (CSS pulse)
  - Dashboard preview ("...with DevStash") with a sidebar of nav items and a grid of item cards with type-colored top borders
- Chaos icons animate with `requestAnimationFrame`: drift randomly, bounce off walls, subtle rotation and scale pulsing, move away from the mouse cursor
- Features section: 6 cards (Code Snippets, AI Prompts, Instant Search, Commands, Files & Docs, Collections), each in its item type accent color
- AI section: left column with "Pro Feature" badge and checklist of AI capabilities, right column with a code editor mockup showing an "AI Generated Tags" demo
- Pricing: Free ($0, 50 items, 3 collections) vs Pro ($8/mo, unlimited, AI features); Pro highlighted with a "Most Popular" badge; toggle for the yearly $72 option
- CTA section: "Ready to Organize Your Knowledge?" with a button
- Footer: logo, link columns, copyright with the current year
- Elements fade in when scrolled into view
- Responsive: on mobile the chaos, arrow and dashboard stack vertically, grids become a single column, and the arrow rotates 90° to point down

## Notes 

<!-- Any extra notes -->

- Source spec: `context/features/homepage-mockup-spec.md`
- A standalone HTML/CSS/JS prototype outside the Next.js app (`src/`), so no Tailwind, React or database work is involved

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
- Settings page: protected `/settings` page linked from the sidebar user dropdown, change password and delete account moved there from `/profile`
