# Code Scan Quick Wins

Low-risk fixes from the codebase scan: the collections N+1 / over-fetch issue plus a few small cleanups. Authentication is out of scope.

## Requirements

- Fix the N+1 / over-fetch in `findCollections` (src/lib/db/collections.ts): it loads every collection-item join row with the item type just to count items and rank type keys
  - Get `itemCount` from a relation `_count` instead of `items.length`
  - Fetch the type keys for all returned collections in one query, not nested per collection
  - Keep the `DashboardCollection` shape unchanged so components need no edits
- Dedupe repeated queries per request: the dashboard page and sidebar both call `findCollections`; wrap the db functions in React `cache()` so each query runs once per render
- Cap the sidebar favorites query with a sensible `take`
- Remove dead code: `src/lib/collections.ts` (`recentCollections`) is not imported anywhere
- Cap `getPinnedItems` with a sensible `take`
- Compute the type order in `compareTypeKeys` (src/lib/item-types.ts) once at module level
- Extract the repeated `collection.typeKeys[0] ?? "file"` into one helper used by `CollectionCard` and `SidebarCollections`

## Notes

- No critical or security issues were found; `.env*` is already in .gitignore
- Verify with `npm run lint` and `npm run build`, and check the dashboard and sidebar show the same counts and type colors as before
