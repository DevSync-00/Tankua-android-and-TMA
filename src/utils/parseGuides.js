// Validates the guide list from https://www.tankua.co/api/guides. Only guides that link
// back to the Tankua site are kept, since the app opens these links in the browser.
// Kept free of imports so Node tests can load it.

const SITE = 'https://www.tankua.co/';
const text = (value) => (typeof value === 'string' ? value.trim() : '');

export function parseGuides(json, max = 6) {
  const list = json && Array.isArray(json.guides) ? json.guides : [];
  const out = [];
  for (const g of list) {
    const title = text(g?.title);
    const url = text(g?.url);
    if (!title || !url.startsWith(SITE)) continue;
    const image = text(g?.image);
    out.push({
      slug: text(g.slug) || url,
      title,
      description: text(g.description),
      category: text(g.category),
      readingMinutes: Number.isFinite(g.readingMinutes) ? g.readingMinutes : null,
      image: image.startsWith('https://') ? image : null,
      url,
    });
    if (out.length >= max) break;
  }
  return out;
}
