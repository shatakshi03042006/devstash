# Item CRUD Architecture

One CRUD system serves all 7 item types (snippet, prompt, command, note, file, image, link). Mutations live in one action file, queries live in `lib/db`, and one dynamic route renders every type through shared components that adapt to the type.

Related: [item-types.md](item-types.md) covers the types, their fields and `ContentKind`.

## Principles

1. **The type is data, not a code path.** There are no per-type actions, routes or queries. The type decides which fields appear and how content renders, and that logic lives in components.
2. **Mutations in `src/actions/items.ts`.** The file has `"use server"`, uses `getUserId()` for ownership and validates with zod.
3. **Queries in `src/lib/db/items.ts`.** Server components call them directly. They already scope every query by `userId`.
4. **Ownership is enforced server-side everywhere.** Never accept a `userId` from the client. Filter every read, update and delete by `{ id, userId }`.

## File structure

```text
src/
├── actions/
│   └── items.ts                  # createItem, updateItem, deleteItem (+ toggleFavorite, togglePin)
├── lib/
│   ├── db/
│   │   └── items.ts              # getItems, getItemsByType, getItemById, getItemStats, ...
│   ├── item-types.ts             # icon + color per type key (exists)
│   └── item-schemas.ts           # zod schemas, one per ContentKind
├── app/
│   └── items/
│       └── [type]/
│           ├── page.tsx          # list of one type
│           └── [id]/page.tsx     # optional full detail page (or use a drawer)
└── components/
    └── items/
        ├── ItemList.tsx          # grid or list of ItemCard
        ├── ItemCard.tsx          # compact card (extends the existing ItemRow)
        ├── ItemDrawer.tsx        # view/edit panel, opened from a card
        ├── ItemForm.tsx          # shared create/edit form
        ├── ItemFields.tsx        # picks the fields for a type (the only type switch)
        ├── ItemContent.tsx       # renders content by type (code, markdown, link, image, file)
        ├── NewItemButton.tsx     # opens the form in create mode
        └── DeleteItemDialog.tsx  # confirm dialog (alert-dialog)
```

Existing `src/components/dashboard/ItemRow.tsx` and `ItemSection.tsx` can be reused or folded into `components/items/`.

## Routing: `/items/[type]`

One dynamic segment handles all types: `/items/snippets`, `/items/prompts`, `/items/commands`, `/items/notes`, `/items/files`, `/items/images`, `/items/links`.

- The segment is the **plural** of the type key. The sidebar already shows plural names.
- A small map in `item-types.ts` turns the slug into the key: `snippets → snippet`. If the slug isn't in the map, call `notFound()`.
- `page.tsx` awaits `params`, resolves the key, calls `getItemsByType(key)` and renders `<ItemList>`.
- Page structure follows the project's Next 16 pattern. Reads of `params` or the session happen inside `<Suspense>`, after `await connection()`.
- `SidebarTypes` links each type to `/items/<slug>`.
- The proxy matcher in `src/proxy.ts` needs `/items/:path*` so the route requires sign-in.

```text
/items/snippets          → list, filtered to type "snippet"
/items/snippets?item=ID  → list with the drawer open on that item (optional)
```

An item opens in a **drawer** over the list (per the dashboard design reference), so create and edit don't need their own routes. A full `[id]` page is optional.

## Data layer: `src/lib/db/items.ts`

Read-only, called straight from server components. Each function calls `getUserId()` and filters by it.

| Function | Purpose |
|---|---|
| `getItemsByType(typeKey)` | List for `/items/[type]` (select only list fields) |
| `getItemById(id)` | Full item for the drawer or edit form. Must filter by `{ id, userId }` |
| `getPinnedItems()`, `getRecentItems()` | Dashboard (exist) |
| `getItemStats()`, `getSystemItemTypes()` | Dashboard and sidebar (exist) |

Rules:
- List queries `select` only what the card needs (no `content` body), and the detail query loads everything.
- Return plain DTOs (`typeKey`, `tags: string[]`) as the current code does, not raw Prisma shapes.
- A missing item and another user's item look the same: return `null`, which becomes `notFound()`.

## Mutations: `src/actions/items.ts`

All item mutations go in this one file. Each action:

1. `const userId = await getUserId()`
2. Validate input with zod (`item-schemas.ts`).
3. Check ownership and consistency (see below).
4. Write with Prisma, then `revalidatePath("/items/...")` and `revalidatePath("/dashboard")`.
5. Return `{ error?: string; success?: boolean; data? }` like the existing actions. Catch and log errors, and never leak internals.

| Action | Notes |
|---|---|
| `createItem(state, formData)` | Resolves `typeKey` to a system `ItemType` id, sets `contentKind` from the type, connects tags |
| `updateItem(state, formData)` | `updateMany({ where: { id, userId } })` or find-then-update. Does not allow changing the owner. Type changes only within the same `ContentKind` |
| `deleteItem(id)` | `deleteMany({ where: { id, userId } })`. Join rows cascade. File items also remove the R2 object |
| `toggleFavorite(id)`, `togglePin(id)` | Small updates scoped by `{ id, userId }` |

### Server-side checks (not only UI)

- **ItemType ownership:** the `itemTypeId` must be a system type or one the user owns. A foreign key doesn't check this.
- **Content consistency:** the schema is chosen from the type's `ContentKind`.
  - TEXT requires `content` and optionally `language`.
  - URL requires a valid `url` (http/https only).
  - FILE requires `fileKey`, `fileName`, `fileSize` and `mimeType`.
- **Pro gating:** File and Image creation is rejected for Free users here, not just hidden in the UI.
- **Collections:** adding an item to a collection checks both belong to the same user.
- **Tags:** find or create within the user's own tags only (`@@unique([userId, name])`).

### Type-specific logic stays out of actions

Actions treat the type as a key plus a `ContentKind`. They do not branch on `"snippet"` vs `"prompt"`. The only server-side differences between types come from `ContentKind` (which fields are required) and the plan check for FILE kinds. Everything about how a type looks or edits is in components.

## Where type-specific logic lives

| Concern | Location |
|---|---|
| Icon and color | `lib/item-types.ts` |
| Slug ↔ key mapping | `lib/item-types.ts` |
| Which form fields show | `ItemFields.tsx` |
| How content renders | `ItemContent.tsx` |
| Required fields on save | `item-schemas.ts`, by `ContentKind` |
| Plan restriction | `actions/items.ts` (server) plus a disabled state in the UI |

`ItemFields` and `ItemContent` are the only places with a switch on the type:

| Type | Fields | Rendering |
|---|---|---|
| Snippet | content, language | Code with syntax highlighting and a copy button |
| Command | content, language (default `bash`) | Monospace block with a copy button |
| Prompt | content | Markdown or text with a copy button |
| Note | content | Rendered Markdown |
| Link | url | Clickable link (`rel="noopener noreferrer"`) |
| File | file upload | File name, size and download |
| Image | image upload | Preview, plus a download |

All types also show: title, description, tags, favorite, pin and collections.

## Component responsibilities

| Component | Kind | Responsibility |
|---|---|---|
| `app/items/[type]/page.tsx` | Server | Resolve type, fetch list, render shell and `ItemList` |
| `ItemList` | Server | Lay out cards, empty state |
| `ItemCard` | Server | Show title, description, tags, icon and color from `getTypeStyleByKey`. Contains the open-drawer link and the favorite and pin buttons |
| `ItemDrawer` | Client | Show an item with `ItemContent`, and switch to edit mode with `ItemForm` |
| `ItemForm` | Client | `useActionState` with `createItem` or `updateItem`. Renders `ItemFields` for the type |
| `ItemFields` | Client | Type-specific inputs, shared inputs (title, description, tags) |
| `ItemContent` | Client or server | Type-specific display |
| `DeleteItemDialog` | Client | Confirm, call `deleteItem`, close the drawer |
| `NewItemButton` | Client | Open `ItemForm` in create mode, with the type preselected |

## Build order

1. Add `item-schemas.ts` and `actions/items.ts` (create, update, delete, favorite, pin).
2. Add `getItemsByType` and `getItemById` to `lib/db/items.ts`.
3. Add the `/items/[type]` route, slug map, proxy matcher and sidebar links.
4. Build `ItemList`, `ItemCard`, `ItemContent` (text types first).
5. Build `ItemForm`, `ItemFields`, `DeleteItemDialog` and the drawer.
6. Add Link, then File and Image after R2 and Pro gating exist (Phase 5 and 6 in the roadmap).

## Open decisions

- Permanent delete or trash (listed in the project overview).
- Drawer only, or also a full `/items/[type]/[id]` page.
- Whether custom item types (a future feature) reuse `/items/[type]`. If they do, the slug map would be built from the `ItemType` table instead of a constant.
