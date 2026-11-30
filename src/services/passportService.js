import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../config/supabase';
import { normalizePassport } from '../passport/model';

// The passport comes from get_my_passport(), the same function the Mini App
// and the website read, so every platform shows the same cards and stamps.
// The last copy is kept per account so the passport opens offline.

const cacheKey = (userId) => `tankua.passport.v1.${userId}`;

export async function fetchMyPassport(userId) {
  const { data, error } = await supabase.rpc('get_my_passport');
  if (error) throw error;
  const passport = normalizePassport(data);
  if (userId) AsyncStorage.setItem(cacheKey(userId), JSON.stringify(passport)).catch(() => {});
  return passport;
}

export async function getCachedPassport(userId) {
  if (!userId) return null;
  try {
    const raw = await AsyncStorage.getItem(cacheKey(userId));
    return raw ? normalizePassport(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}
