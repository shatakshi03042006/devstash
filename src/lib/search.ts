export const PREVIEW_LENGTH = 100;

// A one-line snippet for the palette: the description if there is one, otherwise the
// content or URL, with whitespace collapsed.
export function toPreview(item: {
  description: string | null;
  content: string | null;
  url: string | null;
}) {
  const text = (item.description || item.content || item.url || "").replace(/\s+/g, " ").trim();
  return text.length > PREVIEW_LENGTH ? `${text.slice(0, PREVIEW_LENGTH).trimEnd()}…` : text;
}
