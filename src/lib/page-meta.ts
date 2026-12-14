/**
 * Per-page description and social (Open Graph) text.
 * Routes keep their own `{ title: "..." }` literal (the sitemap reads it), then spread `...pageDesc(...)`.
 */
export function pageDesc(description: string, ogTitle?: string): Array<Record<string, string>> {
  const meta: Array<Record<string, string>> = [
    { name: "description", content: description },
    { property: "og:description", content: description },
  ];
  if (ogTitle) meta.push({ property: "og:title", content: ogTitle });
  return meta;
}
