import AsyncStorage from '@react-native-async-storage/async-storage';
import { parseGuides } from '../utils/parseGuides';

const GUIDES_URL = 'https://www.tankua.co/api/guides';
const CACHE_KEY = 'tankua_guides_v1';

// Last list we had, for an instant first paint and for offline use.
export async function getCachedGuides() {
  try {
    const raw = await AsyncStorage.getItem(CACHE_KEY);
    return raw ? parseGuides(JSON.parse(raw)) : [];
  } catch {
    return [];
  }
}

// Fresh list from the website. Returns null on failure so callers keep what they have.
export async function fetchGuides() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetch(GUIDES_URL, { signal: controller.signal });
    if (!response.ok) return null;
    const json = await response.json();
    const guides = parseGuides(json);
    if (guides.length) await AsyncStorage.setItem(CACHE_KEY, JSON.stringify({ guides })).catch(() => {});
    return guides;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
