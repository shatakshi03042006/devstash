# Current Feature: Code Editor

<!-- Feature name and short description -->

Add a Monaco Editor component for snippets and commands, with a copy button and macOS window styling.

## Status 

<!-- Not Started | In Progress | Complete -->

Not Started

## Goals 

<!-- Goals and requirements -->

- Create a `CodeEditor` component using Monaco Editor with a dark theme
- Replace the Textarea with `CodeEditor` for snippets and commands only
- Keep the Textarea for notes, prompts and other non-code types
- Add macOS-style window dots (red, yellow, green) at the top of the editor
- Add a quick copy button in the editor header
- Show the language in the editor header next to the copy button
- Support both display (readonly) and edit modes
- Fluid editor height with a max of 400px, and a scrollbar styled to match the theme

## Notes 

<!-- Any extra notes -->

- Spec: `context/features/code-editor-spec.md`
- The editor goes in the New Item form (`src/components/items/NewItemForm.tsx`) for snippet and command. The form posts via `FormData`, so the editor's value needs a hidden input named `content`
- Read-only display mode has no consumer yet (item cards show no content), so build it in the component and use it where content is shown
- Monaco needs a client-only, lazily loaded component (`@monaco-editor/react`), so it doesn't bloat other pages
- Item Create and Delete are implemented but uncommitted on `feature/item-create`, which also carries the uncommitted Items List View. Commit those before starting this feature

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
- Items list view: `/items/[type]` page with responsive 1/2/3 column ItemCard grid and type-colored left border (implemented, not yet committed or completed)
- Item create and delete: New Item dialog with type-based fields, `createItem` and `deleteItem` server actions, delete confirmation dialog and toasts (implemented on `feature/item-create`, not yet committed or completed)
