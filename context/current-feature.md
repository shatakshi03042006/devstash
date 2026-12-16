# Current Feature

<!-- Feature name and short description -->

## Status 

<!-- Not Started | In Progress | Complete -->

Not Started

## Goals 

<!-- Goals and requirements -->

## Notes 

<!-- Any extra notes -->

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
- Homepage: real marketing homepage at `/` built from the mockup, with hero chaos field and dashboard preview, features, AI, pricing toggle, CTA and footer in src/components/homepage/, content and helpers in src/lib/homepage.ts, public route
- Language dropdown and item drawer: language select above the code editor in the New Item dialog, item drawer opened from the card title with view and edit modes, `getItem` and `updateItem` server actions scoped to the user, shared `ItemForm` for create and edit
- AI integration plan: docs/ai-integration-plan.md for Pro tagging, summaries, code explanation and prompt optimization
- AI description generator: Sparkles button by the Description field in the New Item dialog and drawer edit form, `generateDescription` server action using the OpenAI Responses API with Pro gating from the Subscription model, 20/hour rate limit, input truncation and tests, demo user seeded as Pro
- AI explain code: Pro-only Explain button in the item drawer code editor for snippets and commands with Code/Explain tabs and a Markdown explanation, `explainCode` server action loading the item by id, shared AI access checks in src/lib/ai/access.ts, `getItem` returns Pro status, Crown tooltip for free users
- UI polish: indigo-tinted dark theme with a blue brand color and gradient buttons, soft backdrop glows, shared PageHeader, EmptyState and Notice components, colored stat cards, hover lift on cards, branded auth pages
- AI auto-tagging: Suggest tags button by the Tags field in the New Item dialog and drawer edit form, `generateAutoTags` server action with Pro gating and the shared rate limit, accept and reject badges that add to the tag list, tag parsing helpers with tests, Pro status passed to the New Item dialog from the top bar
- AI fixes: description and tag prompts now say JSON in the input as OpenAI's json_object mode requires, AI buttons stay clickable and explain what is missing instead of silently disabling, verified against the live API
- Bug fixes: unverified registrations are replaced by the next sign-up, change password rate limit, trusted client IP headers, AI limit fails closed on Upstash errors, tag creation retry, lighter search query, search opens the item drawer, stable pagination order, clamped page numbers, active sidebar links, drawer and copy button fixes
