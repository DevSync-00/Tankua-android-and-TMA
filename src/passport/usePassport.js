import { useCallback, useEffect, useRef, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../contexts/AuthContext';
import { fetchMyPassport, getCachedPassport } from '../services/passportService';

// The signed-in traveller's passport: the cached copy straight away, then the
// live one, refreshed whenever the screen comes back into focus.
export default function usePassport() {
  const { user } = useAuth();
  const userId = user?.id;
  const [passport, setPassport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const loaded = useRef(false);

  useEffect(() => {
    let live = true;
    getCachedPassport(userId).then((cached) => {
      if (live && cached && !loaded.current) setPassport(cached);
    });
    return () => { live = false; };
  }, [userId]);

  const load = useCallback(async ({ pull = false } = {}) => {
    if (!userId) {
      setLoading(false);
      return;
    }
    if (pull) setRefreshing(true);
    try {
      const fresh = await fetchMyPassport(userId);
      loaded.current = true;
      setPassport(fresh);
      setError(null);
    } catch (e) {
      setError(e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [userId]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  return { passport, loading: loading && !passport, refreshing, error, refresh: () => load({ pull: true }) };
}
