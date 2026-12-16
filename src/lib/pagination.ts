export interface PageResult<T> {
  items: T[];
  total: number;
  page: number;
  totalPages: number;
}

// Far past any real list, and small enough to be a valid database offset.
const MAX_PAGE = 100_000;

// Invalid or missing values fall back to the first page.
export function parsePage(value: string | string[] | undefined) {
  const page = Number(Array.isArray(value) ? value[0] : value);
  return Number.isSafeInteger(page) && page > 0 ? Math.min(page, MAX_PAGE) : 1;
}

export function getTotalPages(total: number, perPage: number) {
  return Math.max(1, Math.ceil(total / perPage));
}

// Always shows the first and last page, the current one and its neighbours; null marks a gap.
export function getPageNumbers(
  page: number,
  totalPages: number,
): (number | null)[] {
  const pages = new Set([1, totalPages, page - 1, page, page + 1]);
  const sorted = [...pages]
    .filter((p) => p >= 1 && p <= totalPages)
    .sort((a, b) => a - b);

  const result: (number | null)[] = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) result.push(null);
    result.push(p);
  });
  return result;
}
