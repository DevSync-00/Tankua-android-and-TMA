// Most-recent-first id list without duplicates. Kept free of imports for Node tests.
export function addRecent(list, id, max = 8) {
  const current = Array.isArray(list) ? list : [];
  if (!id) return current;
  return [id, ...current.filter((x) => x !== id)].slice(0, max);
}
