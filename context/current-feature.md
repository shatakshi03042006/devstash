# Current Feature: Markdown Editor

<!-- Feature name and short description -->

Add a Markdown editor component for notes and prompts, with Write and Preview tabs and dark theme styling.

## Status 

<!-- Not Started | In Progress | Complete -->

In Progress

## Goals 

<!-- Goals and requirements -->

- Create a `MarkdownEditor` component with Write and Preview tabs
- Replace the Textarea with `MarkdownEditor` for notes and prompts only
- Keep `CodeEditor` for snippets and commands, with no changes
- Use `react-markdown` with `remark-gfm` for GitHub Flavored Markdown
- Match the dark theme (`bg-[#1e1e1e]` container, `bg-[#2d2d2d]` header)
- Add a copy button in the header, styled like the `CodeEditor` one
- Support both display (readonly) and edit modes
  - Readonly: show only the Preview tab
  - Edit: default to the Write tab, with Preview available
- Preview styling, using a custom `.markdown-preview` class for reliable dark mode:
  - Headings h1 to h6 visually distinct in size and weight
  - Code blocks with a dark background and monospace font
  - Inline code with a subtle background highlight
  - Ordered and unordered lists with indentation and bullets
  - Blockquotes with a left border accent
  - Links in blue with a hover state
  - Tables with borders and a header background
- Fluid height with a max of 400px, matching `CodeEditor`

## Notes 

<!-- Any extra notes -->

- Spec: `context/features/markdown-editor-spec.md`
- The spec's integration points don't all exist yet:
  - "NewItemDialog" is `NewItemForm` in `src/components/items/NewItemForm.tsx`
  - There is no `ItemDrawer` (view or edit), so readonly mode has no consumer yet, as with `CodeEditor`
- The spec's `#1e1e1e` and `#2d2d2d` differ from `CodeEditor`, which uses `bg-card` with a `#171717` editor. Decide whether to follow the spec or match `CodeEditor`
- `react-markdown` and `remark-gfm` are not installed yet
- Keep rendered Markdown safe: no raw HTML, since users can save any text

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
