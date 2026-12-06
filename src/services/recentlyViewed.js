import AsyncStorage from '@react-native-async-storage/async-storage';
import { addRecent } from '../utils/recentList';

// Places opened on this phone, newest first. Stays on the device; nothing is sent anywhere.
const KEY = 'tankua_recently_viewed_v1';

export async function getRecentIds() {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export async function recordView(id) {
  if (!id) return;
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(addRecent(await getRecentIds(), id)));
  } catch {
    // Not worth interrupting anyone over.
  }
}
