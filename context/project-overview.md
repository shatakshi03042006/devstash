# DevStash — Project Overview

> **A unified, searchable hub for developer knowledge and reusable resources.**

**Document status:** Product and technical planning  
**Product:** DevStash  
**Initial platform:** Responsive web application  
**Proposed stack:** Next.js, TypeScript, PostgreSQL, Prisma, Auth.js, Cloudflare R2, Stripe

---

## 1. Product Summary

DevStash helps developers capture, organize, find, and reuse the knowledge they collect while building software.

Today, useful developer resources are scattered across code editors, browser bookmarks, chat histories, notes apps, local files, and Git repositories. DevStash brings these resources into one searchable workspace.

### Product promise

**Save it once. Organize it your way. Find it when you need it.**

### Core product principles

- **Fast capture:** Saving a useful resource should take very little effort.
- **Reliable retrieval:** Search and organization should make saved knowledge easy to find.
- **Developer-friendly presentation:** Code, commands, prompts, links, notes, and files should each have an appropriate viewing experience.
- **User ownership:** A user's private resources must remain isolated from other users.
- **Progressive complexity:** Start with a focused core product; introduce advanced AI and collaboration capabilities after the core workflow is reliable.

---

## 2. Problem and Opportunity

Developers commonly keep important resources in several places:

| Resource | Common location |
|---|---|
| Code snippets | VS Code, Notion, GitHub Gists |
| AI prompts | AI chat histories |
| Context files | Project folders and local drives |
| Useful links | Browser bookmarks |
| Documentation and explanations | Notes apps and random documents |
| Commands | Text files and shell history |
| Templates | GitHub Gists and repositories |

This fragmentation creates several problems:

- Time is wasted switching between tools.
- Useful knowledge is difficult to find later.
- The same information gets saved repeatedly.
- Personal workflows become inconsistent.
- Valuable prompts, commands, and examples can disappear in chat history.

**DevStash's solution:** one fast, searchable, AI-enhanced place to store and reuse developer knowledge.

---

## 3. Target Users

| User type | Main needs |
|---|---|
| Everyday developer | Quickly access snippets, prompts, commands, and links |
| AI-first developer | Save prompts, context files, workflows, and reusable instructions |
| Content creator or educator | Store code examples, explanations, and teaching notes |
| Full-stack developer | Collect implementation patterns, boilerplates, and API examples |

### Initial ideal user

A developer who regularly switches between projects and tools and wants a personal library of reusable technical knowledge.

---

## 4. Product Scope and Features

### 4.1 Items — the core resource

An **Item** is the main unit of content in DevStash. Every item belongs to one user and has one item type.

#### System item types

System types are predefined and managed by DevStash. They cannot be renamed or deleted by users.

| Type | Suggested Lucide icon | Accent | Stored content |
|---|---|---|---|
| Snippet | `Code` | `#3B82F6` blue | Text/code |
| Prompt | `Sparkles` | `#8B5CF6` purple | Text/Markdown |
| Command | `Terminal` | `#F97316` orange | Text |
| Note | `StickyNote` | `#EAB308` yellow | Text/Markdown |
| File | `File` | `#6B7280` gray | Uploaded file |
| Image | `Image` | `#EC4899` pink | Uploaded image |
| Link | `Link` | `#10B981` emerald | URL and optional description |

**Plan restriction:** File and Image items are Pro features. Enforce this on the server, not only by hiding UI controls.

An item can contain common metadata such as title, description, favorite state, pinned state, timestamps, tags, and collection memberships. Its type determines the expected content experience.

### 4.2 Collections

Collections let users group related items. An item can belong to multiple collections.

Examples:

- React Patterns
- Python Snippets
- Interview Preparation
- AI Context Files
- API Examples

Collection membership is many-to-many. Removing an item from a collection should not delete the item itself.

### 4.3 Tags

Tags provide lightweight labels that can be applied across items, including items in different collections.

Examples: `react`, `typescript`, `authentication`, `postgresql`, `debugging`.

Tags should be scoped to their owner so that one user's tag management does not affect another user's tags.

### 4.4 Search

Search should support:

- Item title
- Item content
- Description
- Tags
- Item type

For the first release, use PostgreSQL search capabilities and appropriate indexes. Search should always be restricted to the authenticated user's data.

### 4.5 Authentication

Planned sign-in methods:

- Email and password
- GitHub OAuth

**Proposed provider:** Auth.js (formerly NextAuth.js), using its Prisma adapter where appropriate.

Security requirements:

- Hash passwords with a suitable password-hashing algorithm; never store plaintext passwords.
- Keep OAuth tokens and session credentials out of client-visible responses.
- Protect every private read and write operation with server-side authentication and ownership checks.
- Validate input on the server.

### 4.6 Core productivity features

- ⭐ Favorite items and collections
- 📌 Pin important items
- 🕒 Recently created or recently accessed items
- ✍️ Markdown editor for text-based items
- 💻 Syntax highlighting for code
- 📤 Upload files for File and Image items
- 📥 Import code or text from a local file
- 💾 Export user data in JSON; ZIP export can include uploaded files
- 🌙 Dark mode by default, with light mode optional
- 🏷️ Assign an item to multiple collections
- 👁️ View all collections that contain an item

**Clarification:** “Recently used” requires an explicit access/activity record or a `lastAccessedAt` field. It should not be inferred from `updatedAt`, because editing and viewing are different actions.

### 4.7 AI features — Pro

- 🤖 Suggested tags
- 📝 Item summaries
- 💡 Explain a code snippet
- ⚡ Prompt improvement suggestions

AI output should be treated as a suggestion. Users should be able to review and edit it before saving. Add rate limits, usage tracking, and clear error handling before launch.

---

## 5. Plans and Monetization

### Proposed pricing

| Capability | Free | Pro |
|---|---:|---:|
| Items | 50 total | Unlimited |
| Collections | 3 | Unlimited |
| Snippets, Prompts, Commands, Notes, Links | Yes | Yes |
| File and Image uploads | No | Yes |
| Basic search | Yes | Yes |
| AI features | No | Yes |
| Data export | No | JSON/ZIP |
| Priority support | No | Yes |
| Custom item types | Not in initial release | Future consideration |

**Pro pricing proposal:** `$8/month` or `$72/year`.

These prices are hypotheses to validate with users, not confirmed market pricing.

### Entitlement design

Avoid relying on a manually editable `isPro` boolean as the source of truth. A subscription record should hold the provider, price/plan, status, billing period, and Stripe identifiers. The server should derive feature access from the current subscription state.

For local development, a feature-flag or development override can make all features available. Do not let that override leak into production.

### Billing states to handle

At minimum: `active`, `trialing`, `past_due`, `canceled`, `incomplete`, and `unpaid` (as applicable to the chosen Stripe flow). Process Stripe webhooks idempotently and verify webhook signatures.

---

## 6. Data Architecture

### 6.1 Main relationships

```mermaid
erDiagram
    USER ||--o{ ITEM : owns
    USER ||--o{ COLLECTION : owns
    USER ||--o{ ITEM_TYPE : owns
    USER ||--o{ TAG : owns
    USER ||--o{ SUBSCRIPTION : has
    ITEM_TYPE ||--o{ ITEM : classifies
    ITEM ||--o{ ITEM_COLLECTION : appears_in
    COLLECTION ||--o{ ITEM_COLLECTION : contains
    ITEM ||--o{ ITEM_TAG : labelled_with
    TAG ||--o{ ITEM_TAG : labels
    USER ||--o{ ACCOUNT : connects
    USER ||--o{ SESSION : has
```

### 6.2 Important modeling decisions

1. **Item type versus content type:** `ItemType` describes the user-facing category (Snippet, Prompt, Note, etc.). `ContentKind` describes how the payload is stored (`TEXT`, `FILE`, or `URL`). Keeping these separate avoids conflating a Prompt with a storage format.
2. **Ownership:** User-owned records carry `userId`. Every query and mutation must enforce ownership.
3. **Collections:** Use an explicit join model so membership can have metadata such as `addedAt`.
4. **Tags:** Use an explicit join model and user-scoped tags.
5. **System types:** Represent system types with a null owner and custom types with an owner. Seed system types carefully and test uniqueness behavior for PostgreSQL nullable columns.
6. **Files:** Store object-storage keys and metadata in PostgreSQL; store the actual bytes in Cloudflare R2. Do not treat a public file URL as the only source of truth.
7. **Subscriptions:** Keep billing state in a dedicated model rather than relying only on `User.isPro`.

### 6.3 Suggested Prisma schema

The following is a planning baseline. Confirm compatibility with the exact Prisma and Auth.js adapter versions installed before running migrations. Auth.js adapter model requirements can vary by adapter version.

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum ContentKind {
  TEXT
  FILE
  URL
}

enum SubscriptionStatus {
  TRIALING
  ACTIVE
  PAST_DUE
  CANCELED
  INCOMPLETE
  UNPAID
}

model User {
  id        String   @id @default(cuid())
  name      String?
  email     String   @unique
  emailVerified DateTime?
  image     String?
  passwordHash String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  items        Item[]
  collections  Collection[]
  itemTypes    ItemType[]
  tags         Tag[]
  accounts     Account[]
  sessions     Session[]
  subscriptions Subscription[]

  @@map("users")
}

model Account {
  id                String  @id @default(cuid())
  userId            String
  type              String
  provider          String
  providerAccountId String
  refresh_token     String? @db.Text
  access_token      String? @db.Text
  expires_at        Int?
  token_type        String?
  scope             String?
  id_token          String? @db.Text
  session_state     String?

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([provider, providerAccountId])
  @@index([userId])
  @@map("accounts")
}

model Session {
  id           String   @id @default(cuid())
  sessionToken String   @unique
  userId       String
  expires      DateTime

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@map("sessions")
}

model VerificationToken {
  identifier String
  token      String   @unique
  expires    DateTime

  @@unique([identifier, token])
  @@map("verification_tokens")
}

model ItemType {
  id        String   @id @default(cuid())
  key       String
  name      String
  icon      String
  color     String
  isSystem  Boolean  @default(false)
  userId    String?
  createdAt DateTime @default(now())

  user                 User        ? @relation(fields: [userId], references: [id], onDelete: Cascade)
  items                Item[]
  defaultForCollections Collection[] @relation("CollectionDefaultType")

  @@unique([userId, key])
  @@index([userId])
  @@map("item_types")
}

model Item {
  id          String      @id @default(cuid())
  title       String
  contentKind ContentKind
  content     String?     @db.Text
  fileKey     String?
  fileName    String?
  fileSize    Int?
  mimeType    String?
  url         String?
  description String?     @db.Text
  language    String?
  isFavorite  Boolean     @default(false)
  isPinned    Boolean     @default(false)
  lastAccessedAt DateTime?
  createdAt   DateTime    @default(now())
  updatedAt   DateTime    @updatedAt

  userId     String
  itemTypeId String
  user       User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  itemType   ItemType @relation(fields: [itemTypeId], references: [id])

  collections ItemCollection[]
  tags        ItemTag[]

  @@index([userId, createdAt])
  @@index([userId, itemTypeId])
  @@index([userId, isFavorite])
  @@index([userId, isPinned])
  @@map("items")
}

model Collection {
  id          String   @id @default(cuid())
  name        String
  description String?  @db.Text
  isFavorite  Boolean  @default(false)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  userId        String
  defaultTypeId String?
  user          User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  defaultType   ItemType? @relation("CollectionDefaultType", fields: [defaultTypeId], references: [id], onDelete: SetNull)

  items ItemCollection[]

  @@unique([userId, name])
  @@index([userId, createdAt])
  @@map("collections")
}

model ItemCollection {
  itemId       String
  collectionId String
  addedAt      DateTime @default(now())

  item       Item       @relation(fields: [itemId], references: [id], onDelete: Cascade)
  collection Collection @relation(fields: [collectionId], references: [id], onDelete: Cascade)

  @@id([itemId, collectionId])
  @@index([collectionId])
  @@map("item_collections")
}

model Tag {
  id        String   @id @default(cuid())
  name      String
  userId    String
  createdAt DateTime @default(now())

  user  User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  items ItemTag[]

  @@unique([userId, name])
  @@index([userId])
  @@map("tags")
}

model ItemTag {
  itemId String
  tagId  String

  item Item @relation(fields: [itemId], references: [id], onDelete: Cascade)
  tag  Tag  @relation(fields: [tagId], references: [id], onDelete: Cascade)

  @@id([itemId, tagId])
  @@index([tagId])
  @@map("item_tags")
}

model Subscription {
  id                   String             @id @default(cuid())
  userId               String
  stripeCustomerId     String
  stripeSubscriptionId String?            @unique
  stripePriceId        String?
  status               SubscriptionStatus
  currentPeriodStart   DateTime?
  currentPeriodEnd     DateTime?
  cancelAtPeriodEnd    Boolean            @default(false)
  createdAt            DateTime           @default(now())
  updatedAt            DateTime           @updatedAt

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId, status])
  @@map("subscriptions")
}
```

### 6.4 Schema implementation notes

- If using the official Auth.js Prisma adapter, compare the `User`, `Account`, `Session`, and `VerificationToken` models with the adapter schema for the installed version. Add optional models such as `Authenticator` only if using the corresponding feature.
- `passwordHash` is for a custom email/password flow; OAuth-only users can leave it null. Use a vetted password-hashing library.
- The schema uses `ItemType.key` for stable identifiers such as `snippet` and `prompt`. Do not use a display name as a permanent key.
- PostgreSQL permits multiple null values in a normal unique constraint. Therefore `@@unique([userId, key])` alone does **not** guarantee one global system type per key when `userId` is null. Seed system types with a deterministic strategy and consider a partial unique index in a custom SQL migration for system rows.
- Enforce that an item's `itemTypeId` belongs either to the system catalog or to the same user. A normal foreign key does not enforce this ownership rule; validate it in server-side service logic or with a more advanced database constraint.
- Enforce that items and collections in a join belong to the same user. Validate this in a transaction before creating membership. The simple join foreign keys alone do not prove shared ownership.
- Validate consistency between `contentKind` and payload fields (for example, a `FILE` item must have a `fileKey`). Add application validation; database checks can be added in SQL migrations if desired.
- Consider soft deletion or an audit trail later, once restore/history requirements are defined.

---

## 7. System Architecture

```mermaid
flowchart TB
    Browser["Desktop / Mobile Browser"]
    Next["Next.js App Router<br/>React + TypeScript"]
    Server["Server Actions / Route Handlers<br/>Validation + Authorization"]
    Auth["Auth.js"]
    Prisma["Prisma ORM"]
    DB[("Neon PostgreSQL")]
    R2[("Cloudflare R2<br/>Object Storage")]
    Stripe["Stripe Billing"]
    AI["OpenAI API"]

    Browser --> Next
    Next --> Server
    Server --> Auth
    Server --> Prisma
    Prisma --> DB
    Server --> R2
    Server --> Stripe
    Server --> AI
    Stripe -->|"Signed webhooks"| Server
```

### Technology stack

| Layer | Technology | Purpose |
|---|---|---|
| Framework | Next.js 16 | App Router, server rendering, route handlers |
| UI | React 19 | Component-based interface |
| Language | TypeScript | Type safety |
| Styling | Tailwind CSS v4 | Utility-first styling |
| UI components | shadcn/ui | Accessible, composable components |
| Database | Neon PostgreSQL | Managed PostgreSQL |
| ORM | Prisma 7 | Database access and migrations |
| Authentication | Auth.js / NextAuth v5 | Email/password and GitHub OAuth |
| File storage | Cloudflare R2 | Uploaded files and images |
| AI | OpenAI API | Summaries, tags, code explanations, prompt suggestions |
| Payments | Stripe | Subscription billing |
| Icons | Lucide React | Consistent interface icons |

**Version note:** Pin compatible package versions and follow the setup instructions for those exact versions. Prisma 7 and Tailwind CSS 4 may have configuration differences from older tutorials.

---

## 8. Application Structure

Suggested structure as the project grows:

```text
devstash/
├── prisma/
│   ├── schema.prisma
│   ├── migrations/
│   └── seed.ts
├── src/
│   ├── app/
│   │   ├── (marketing)/
│   │   ├── (auth)/
│   │   │   ├── login/
│   │   │   └── register/
│   │   ├── (dashboard)/
│   │   │   ├── items/
│   │   │   ├── collections/
│   │   │   └── settings/
│   │   ├── api/
│   │   │   ├── items/
│   │   │   ├── collections/
│   │   │   ├── ai/
│   │   │   ├── uploads/
│   │   │   └── webhooks/
│   │   │       └── stripe/
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   │   ├── ui/
│   │   ├── items/
│   │   ├── collections/
│   │   ├── layout/
│   │   └── shared/
│   ├── lib/
│   │   ├── prisma.ts
│   │   ├── auth.ts
│   │   ├── stripe.ts
│   │   ├── openai.ts
│   │   ├── storage.ts
│   │   └── constants/
│   ├── server/
│   │   ├── items/
│   │   ├── collections/
│   │   └── billing/
│   ├── hooks/
│   ├── types/
│   └── styles/
│       └── globals.css
├── public/
├── .env.example
├── next.config.ts
├── tsconfig.json
└── package.json
```

This is a target structure, not a requirement to create every folder immediately. Add folders when the corresponding feature is implemented.

---

## 9. UI/UX Direction

### Design principles

- **Modern and minimal:** A focused, developer-oriented interface.
- **Dark by default:** Offer light mode as an option.
- **Readable typography:** Clear hierarchy and comfortable spacing.
- **Subtle surfaces:** Use borders and shadows sparingly.
- **Code-first presentation:** Syntax highlighting and copy actions for code.
- **Fast interactions:** Keep common capture, search, and organization actions easy to reach.

### Visual references

- [Notion](https://www.notion.so) — flexible organization
- [Linear](https://linear.app) — focused product interface
- [Raycast](https://www.raycast.com) — quick access patterns

### Dashboard concept

```text
┌──────────────────────────────────────────────────────────────────┐
│ DevStash                                  Search   Settings  User │
├─────────────────┬────────────────────────────────────────────────┤
│ TYPES           │ Collections                                    │
│                 │ ┌────────────┐ ┌────────────┐ ┌──────────────┐ │
│  Snippets       │ │ React      │ │ Python     │ │ Interview    │ │
│  Prompts        │ │ Patterns   │ │ Snippets   │ │ Prep         │ │
│  Commands       │ └────────────┘ └────────────┘ └──────────────┘ │
│  Notes          │                                                │
│  Files           │ Recent Items                                   │
│  Images          │ ┌────────────────────────────────────────────┐ │
│  Links           │ │ useAuth hook snippet                       │ │
│                 │ ├────────────────────────────────────────────┤ │
│ COLLECTIONS     │ │ Code review prompt                          │ │
│  React...       │ ├────────────────────────────────────────────┤ │
│  Python...      │ │ git reset --hard HEAD~1                    │ │
│                 │ └────────────────────────────────────────────┘ │
└─────────────────┴────────────────────────────────────────────────┘
```

### Item type colors

```css
:root {
  --color-snippet: #3b82f6;
  --color-prompt: #8b5cf6;
  --color-command: #f97316;
  --color-note: #eab308;
  --color-file: #6b7280;
  --color-image: #ec4899;
  --color-link: #10b981;
}
```

### Icon mapping

Use Lucide React icons consistently:

| Type | Icon component |
|---|---|
| Snippet | `Code` |
| Prompt | `Sparkles` |
| Command | `Terminal` |
| Note | `StickyNote` |
| File | `File` |
| Image | `Image` |
| Link | `Link` |

### Responsive behavior

| Viewport | Navigation | Main content |
|---|---|---|
| Desktop (≥1024px) | Visible, collapsible sidebar | Multi-column layout |
| Tablet (768–1023px) | Drawer, hidden by default | Full-width content |
| Mobile (<768px) | Drawer or compact navigation | Stacked cards and simplified controls |

### Micro-interactions

- Smooth transitions around 150–200 ms
- Subtle card hover states
- Toast notifications for successful or failed actions
- Skeleton loading states
- Accessible, animated drawers
- Keyboard-friendly search and navigation

### Design references

The following local reference screenshots were mentioned in the planning notes. Make sure these files exist before asking an AI coding tool to use them:

- `context/screenshots/dashboard-ui-main.png`
- `context/screenshots/dashboard-ui-drawer.png`

---
### Screenshots
Refer to the screenshots below as a base for the dashboard UI. It does not have to be exact. use it. Use it as a reference: 
@context/screenshots/dashboard-ui-main.png
@context/screenshots/dashboard-ui-drawer.png
## 10. Security, Reliability, and Operational Requirements

These requirements are foundational for a multi-user SaaS product.

### Authorization and data isolation

- Derive the current user from a verified server-side session.
- Never trust a client-supplied `userId` for ownership.
- Scope every item, collection, tag, and subscription query to the authenticated user.
- Verify ownership before updating, deleting, downloading, or linking records.
- Check that an item and collection belong to the same user before creating their relationship.

### File uploads

- Enforce file size and allowed MIME type limits on the server.
- Generate object keys server-side; do not trust user-supplied storage paths.
- Use private storage and short-lived signed URLs where appropriate.
- Consider malware scanning and content-disposition handling before public launch.
- Delete orphaned objects when a database operation fails, and handle cleanup when an item is deleted.

### AI usage

- Keep API keys server-side.
- Apply per-user rate and usage limits.
- Avoid sending unnecessary personal or sensitive content to AI providers.
- Handle provider errors and timeouts gracefully.
- Make AI-generated suggestions reviewable before they are saved.

### Billing

- Verify Stripe webhook signatures.
- Make webhook processing idempotent.
- Derive entitlements from trusted subscription state.
- Handle cancellations, failed payments, and plan changes.

### Database changes

Use migrations as the source of truth for schema changes.

```bash
# Create and apply a migration in development
npx prisma migrate dev --name descriptive_change

# Apply committed migrations in production
npx prisma migrate deploy
```

Do not use `prisma db push` as the normal schema-management workflow for this project. Do not manually change production schema outside the migration process.

### Quality

- Validate inputs on the server.
- Add tests for ownership and authorization rules.
- Test billing webhook behavior.
- Add error logging and basic monitoring.
- Back up the database and document recovery procedures before launch.

---

## 11. Delivery Roadmap

Build the product in vertical slices so that each phase results in something testable.

### Phase 1 — Foundation

- [ ] Initialize the Next.js project with TypeScript.
- [ ] Set up formatting, linting, and environment variables.
- [ ] Configure Neon PostgreSQL.
- [ ] Configure Prisma and create the initial migration.
- [ ] Add a reusable Prisma client.
- [ ] Set up the base application layout and design tokens.

### Phase 2 — Authentication and user isolation

- [ ] Configure Auth.js.
- [ ] Implement email/password registration and login.
- [ ] Add GitHub OAuth.
- [ ] Add protected routes.
- [ ] Test server-side ownership enforcement.

### Phase 3 — Core items

- [ ] Seed system item types.
- [ ] Build item create, read, update, and delete operations.
- [ ] Build item list and detail views.
- [ ] Add Markdown editing and code highlighting.
- [ ] Add favorites and pinning.
- [ ] Add tags.
- [ ] Add search.

### Phase 4 — Collections

- [ ] Build collection CRUD.
- [ ] Add and remove items from collections.
- [ ] Support multiple collections per item.
- [ ] Show an item's collection memberships.
- [ ] Add collection favorites.

### Phase 5 — Files and export

- [ ] Configure Cloudflare R2.
- [ ] Implement secure file and image uploads.
- [ ] Add file metadata and download handling.
- [ ] Implement JSON export.
- [ ] Add ZIP export with files if needed.

### Phase 6 — Billing and plans

- [ ] Configure Stripe products and prices.
- [ ] Implement checkout and customer portal.
- [ ] Process subscription webhooks.
- [ ] Add server-side feature entitlements.
- [ ] Enforce Free plan item and collection limits.
- [ ] Test subscription lifecycle scenarios.

### Phase 7 — AI features

- [ ] Configure the OpenAI API.
- [ ] Add usage tracking and rate limits.
- [ ] Implement suggested tags.
- [ ] Implement summaries.
- [ ] Implement code explanations.
- [ ] Implement prompt improvement.
- [ ] Add user review and save flows.

### Phase 8 — Launch readiness

- [ ] Add automated tests for critical flows.
- [ ] Review accessibility and responsive behavior.
- [ ] Review security and data isolation.
- [ ] Add logging, monitoring, and backups.
- [ ] Configure production environment variables.
- [ ] Deploy and test the production application.

---

## 12. MVP Recommendation

Avoid building every planned capability at once. The smallest useful first release should prove that developers can save and retrieve their knowledge reliably.

### MVP includes

1. Authentication
2. System item types: Snippet, Prompt, Command, Note, and Link
3. Item CRUD
4. Collections and many-to-many membership
5. Tags
6. Search across title and text content
7. Favorites and pinning
8. Responsive dashboard

### Defer until after MVP validation

- File and image uploads
- AI features
- Stripe billing and plan enforcement
- ZIP export
- Custom item types
- Advanced activity history

This reduces integration risk and lets the core workflow be validated before adding storage, AI, and payment complexity.

---

## 13. Open Decisions

Resolve these before implementing the related features:

- Should a user be allowed to create custom item types, or are system types sufficient for the first release?
- Should deleted items be permanently deleted or recoverable through a trash area?
- Should search include full-text content search from the first release, or begin with title and tags?
- What file size and file type limits should Pro users have?
- Should AI usage have a monthly quota per plan?
- Should collections eventually support sharing or remain private?
- What exact Auth.js version and authentication flow will be used?
- What retention and deletion policy should apply to uploaded files and account data?

---

## 14. Recommended Documentation

- [Next.js documentation](https://nextjs.org/docs)
- [Prisma documentation](https://www.prisma.io/docs)
- [Auth.js documentation](https://authjs.dev)
- [Tailwind CSS documentation](https://tailwindcss.com/docs)
- [shadcn/ui documentation](https://ui.shadcn.com)
- [Neon documentation](https://neon.tech/docs)
- [Cloudflare R2 documentation](https://developers.cloudflare.com/r2/)
- [Stripe Billing documentation](https://docs.stripe.com/billing)
- [OpenAI API documentation](https://platform.openai.com/docs)

---

## 15. Change Log

- **Initial cleaned-up planning draft:** Consolidated product scope, architecture, data model, stack, UX direction, security requirements, and roadmap.
- **Technical review:** Separated item category from payload kind; added user-scoped tags, subscription records, file metadata, ownership checks, and migration guidance.
