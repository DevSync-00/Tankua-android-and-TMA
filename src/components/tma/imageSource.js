// Image source for a destination or trip: accepts a require() number, a URI string,
// or a destination object with `images`/`image`. Returns null when there is no image.
export function imageSource(value) {
  if (value == null) return null;
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return value ? { uri: value } : null;
  if (Array.isArray(value)) return imageSource(value[0]);
  if (typeof value === 'object') {
    if (value.uri) return value;
    return imageSource(value.images ?? value.image ?? value.image_url ?? null);
  }
  return null;
}
