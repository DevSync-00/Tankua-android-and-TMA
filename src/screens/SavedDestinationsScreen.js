import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import { SubHeader, DestinationCard, createTmaStyles } from '../components/tma';
import { PLACEHOLDER_URLS } from '../services/database';
import { hasOwnPhoto } from '../utils/destinationDisplay';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { COLORS, FONTS, SPACING } from '../config/theme';
import { getDestinationsSWR, getInstantCachedDestinations, subscribeDestinationUpdates } from '../services/destinationCache';
import { getFavorites } from '../services/favorites';
import Loader from '../components/Loader';

export default function SavedDestinationsScreen({ navigation }) {
  const initialCache = getInstantCachedDestinations();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(initialCache.length === 0);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async (forceRefresh = false) => {
    try {
      const [ids, { data: destinations }] = await Promise.all([
        getFavorites(),
        getDestinationsSWR({ forceRefresh }),
      ]);
      const wanted = new Set(ids);
      setItems((destinations || []).filter(item => wanted.has(item.id)));
    } catch (error) {
      console.error('Failed to load saved destinations:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
      const unsubscribe = subscribeDestinationUpdates(() => {
        load();
      });
      return unsubscribe;
    }, [load])
  );

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <SubHeader title="Saved places" onBack={() => navigation.goBack()} />

      {loading ? (
        <Loader />
      ) : (
        <FlatList
          data={items}
          keyExtractor={item => item.id.toString()}
          numColumns={2}
          contentContainerStyle={styles.list}
          columnWrapperStyle={styles.row}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => { setRefreshing(true); load(true); }}
              tintColor={COLORS.primary}
            />
          }
          renderItem={({ item }) => (
            <View style={styles.card}>
              <DestinationCard
                destination={item}
                hasPhoto={hasOwnPhoto(item, PLACEHOLDER_URLS)}
                onPress={() => navigation.navigateDeprecated('DestinationDetail', { destination: item })}
              />
            </View>
          )}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Ionicons name="heart-outline" size={56} color={COLORS.grayLight} />
              <Text style={styles.emptyTitle}>No saved places</Text>
              <Text style={styles.emptyText}>Tap the heart on a place to keep it here.</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = createTmaStyles({
  container: { flex: 1, backgroundColor: COLORS.backgroundSecondary },
  header: { height: 64, paddingHorizontal: SPACING.lg, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: COLORS.white },
  title: { fontSize: FONTS.sizes.lg, fontWeight: '800', color: COLORS.secondary },
  list: { padding: SPACING.md, flexGrow: 1 },
  row: { gap: SPACING.md, marginBottom: SPACING.md },
  card: { flex: 1, maxWidth: '50%' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 100 },
  emptyTitle: { fontSize: FONTS.sizes.lg, fontWeight: '800', color: COLORS.secondary, marginTop: SPACING.md },
  emptyText: { color: COLORS.gray, marginTop: SPACING.xs, textAlign: 'center' },
});
