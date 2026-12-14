# Item Types

DevStash has 7 system item types. Each item has exactly one type (`Item.itemTypeId`). System types have `isSystem = true` and a null `userId`. They are seeded by `prisma/seed.ts` from `SYSTEM_TYPES` in `prisma/seed-data.ts`.

## Types at a glance

| Type | Icon (Lucide) | Hex color | Content kind | Purpose |
|---|---|---|---|---|
| Snippet | `Code` | `#3b82f6` (blue) | TEXT | Reusable code, such as hooks, utilities and config |
| Prompt | `Sparkles` | `#8b5cf6` (violet) | TEXT | AI prompts and reusable instructions |
| Command | `Terminal` | `#f97316` (orange) | TEXT | Shell and CLI commands |
| Note | `StickyNote` | `#eab308` (yellow) | TEXT | Free-form notes and explanations (Markdown) |
| File | `File` | `#6b7280` (gray) | FILE | Uploaded files such as context files and templates (Pro) |
| Image | `Image` | `#ec4899` (pink) | FILE | Uploaded images such as screenshots and diagrams (Pro) |
| Link | `Link` | `#10b981` (emerald) | URL | Bookmarks to docs and resources |

## Per-type details

### Snippet
- **Purpose:** Code worth reusing.
- **Key fields:** `title`, `content` (the code), `language` (for syntax highlighting, e.g. `typescript`, `dockerfile`), `description`, tags.
- **Seed examples:** useDebounce Hook, Typed Context Provider, Next.js Dockerfile.

### Prompt
- **Purpose:** AI prompts, kept ready to copy.
- **Key fields:** `title`, `content` (prompt text, Markdown), `description`, tags. `language` is not used.
- **Seed examples:** Code Review, Documentation Generator, Refactoring Assistant.

### Command
- **Purpose:** Terminal commands to look up later.
- **Key fields:** `title`, `content` (the command), `language` (usually `bash`), `description`.
- **Seed examples:** Undo Last Commit, Follow Container Logs, Find Process on a Port.

### Note
- **Purpose:** Documentation, explanations and teaching notes.
- **Key fields:** `title`, `content` (Markdown), `description`, tags.
- **Seed data:** none yet.

### File
- **Purpose:** Uploaded documents. The bytes live in Cloudflare R2, and only metadata is stored in Postgres.
- **Key fields:** `title`, `fileKey` (R2 object key), `fileName`, `fileSize`, `mimeType`, `description`.
- **Plan:** Pro only. The server must enforce this. Uploads are not built yet, so there is no seed data.

### Image
- **Purpose:** Uploaded images, with the same storage as File.
- **Key fields:** the same as File. `mimeType` identifies the image format.
- **Plan:** Pro only, enforced on the server. No seed data yet.

### Link
- **Purpose:** Bookmarks to documentation and useful resources.
- **Key fields:** `title`, `url`, `description`. `content` is not used.
- **Seed examples:** Docker Documentation, Tailwind CSS Docs, Lucide Icons.

## Classification by content kind

`ContentKind` describes how the payload is stored. It is separate from the item type, which is the user-facing category.

| Content kind | Types | Payload field(s) |
|---|---|---|
| TEXT | Snippet, Prompt, Command, Note | `content` (plus `language` for code) |
| FILE | File, Image | `fileKey`, `fileName`, `fileSize`, `mimeType` |
| URL | Link | `url` |

## Shared properties

Every item has these fields, whatever its type:

- `title` (required) and `description`
- `contentKind` and `itemTypeId`
- `userId` (owner)
- `isFavorite`, `isPinned`, `lastAccessedAt`
- `createdAt`, `updatedAt`
- Tags (`ItemTag`) and collection membership (`ItemCollection`, many-to-many)

## Display differences

The type's icon and color come from `src/lib/item-types.ts` (`getTypeStyleByKey`). Each type has four values: Lucide icon, `text-*` class, `border-l-*` class and `dot` class. Tailwind `*-500` shades are used.

- **Item rows:** a 2px left border and an icon in the type color.
- **Collection cards:** the left border uses the first item type in the collection. A row of type icons shows the types it contains.
- **Sidebar:** the Types list shows the icon in the type color. Collections show a dot in the color of their dominant type.
- **Profile stats:** per-type counts with the icon and color.
- **Unknown keys** fall back to the `file` style.
- **Item detail views:** not built yet. Nothing in `src/components` reads `contentKind`, `url` or `language`, so the planned per-kind experience (syntax highlighting for code, Markdown for notes, image preview, clickable links) is a design intent from `project-overview.md`, not current behavior.

## Inconsistencies to be aware of

- **Note color:** `prisma/seed-data.ts` stores `#fde047` (yellow-300). `project-overview.md`, `src/lib/mock-data.ts` and the UI's `text-yellow-500` use `#eab308`. The database value is not used for rendering today.
- **Colors are defined in three places:** the seed hex values, the Tailwind classes in `item-types.ts`, and `mock-data.ts`. The UI reads only `item-types.ts`.
- **`src/lib/constants.tsx`** was listed as a source in the research spec but does not exist. `src/lib/item-types.ts` holds that role.
- **`Item.language`** exists on every item, but only Snippet and Command use it.
