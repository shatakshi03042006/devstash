# Current Feature: Homepage

Replace the placeholder at `/` (`src/app/page.tsx`) with the real marketing homepage, built from the mockup in `prototypes/homepage/`.

## Status 

<!-- Not Started | In Progress | Complete -->

In Progress

## Goals 

- Recreate every mockup section: navigation, hero (text, chaos icons, arrow, dashboard preview), features, AI, pricing, CTA and footer
- Match the mockup's final tweaks:
  - Larger chaos icons that react to the cursor more gently
  - Hero dashboard preview section labels ("Pinned", "Recent") plus a search bar
  - Lighter background on the features section
  - Snippet blue (`#3b82f6`) for buttons and gradient text instead of purple
- `/` is public and stays outside the proxy matcher
- Buttons and links go to real routes:
  - Nav "Sign In" → `/sign-in`
  - Nav "Get Started", hero "Get Started Free", CTA button, Free plan button, Pro plan button → `/register`
  - Hero "See Features", nav "Features" → `#features`
  - Nav "Pricing" → `#pricing`
  - Footer logo → `/`
- Footer links only to existing pages (leave out Changelog, About, Blog, Contact, Privacy, Terms)
- Copyright year computed on the server
- Responsive and accessible: stacked hero below 900px with arrow rotated 90°, single-column grids, `prefers-reduced-motion` respected, content visible without JavaScript
- Page metadata (title, description) in `src/app/page.tsx`
- Tests only for pure logic (pricing plan data, helper functions)

## Notes 

- Tailwind v4 and shadcn/ui: use `Button` (with `render={<Link />}` for links) and `Card`; no custom stylesheet, no `tailwind.config`
- Server components by default; `"use client"` only for:
  - `Navbar` scroll opacity (client, or a small `ScrollOpacity` wrapper around a server-rendered nav)
  - `ChaosField`: `requestAnimationFrame` loop, wall bounce, cursor repel; clean up frame and listeners on unmount
  - `PricingToggle`: monthly/yearly state
  - `FadeIn`: `IntersectionObserver` wrapper used by every section
- Static content lives in plain data arrays in one file (e.g. `src/lib/homepage.ts`): features, plans, footer links, chaos icons
- Reuse existing item type colors instead of repeating hex values
- Shared pieces: `SectionHeading`, `CheckList`, `Logo`
- Files in `src/components/homepage/`, one PascalCase component per file
- Chaos icons are inline SVG components, not real brand logos
- Signed-in users stay on the marketing page for now (redirect to `/dashboard` can be added separately)
- `prototypes/homepage/` stays as the design reference and isn't served by the app
- Spec: `context/features/homepage-spec.md`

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
- Homepage mockup: static marketing homepage prototype in prototypes/homepage/ with a chaos-to-order animated hero, features, AI, pricing with yearly toggle, CTA and footer sections, responsive
