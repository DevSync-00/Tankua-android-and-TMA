import React, { useEffect, useMemo, useState, useCallback } from 'react';
import { FlatList, ImageBackground, Pressable, RefreshControl, StatusBar, StyleSheet, TextInput, View, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { TText, Chips, EmptyState, PlaceFallback, Button, TMA } from '../components/tma';
import { PLACEHOLDER_URLS } from '../services/database';
import { getDestinationsSWR, subscribeDestinationUpdates, getInstantCachedDestinations } from '../services/destinationCache';
import { SkeletonCard } from '../components/SkeletonLoader';
import { categoriesFromDestinations, placeLine, hasOwnPhoto, photoFirst } from '../utils/destinationDisplay';

const C = TMA.colors;
const PAD = TMA.layout.pagePadding;

const ResultRow = React.memo(({ destination, onPress }) => {
  const photo = hasOwnPhoto(destination, PLACEHOLDER_URLS);
  const place = placeLine(destination);
  return (
    <Pressable
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={[destination.name, place].filter(Boolean).join(', ')}
    >
      <ImageBackground source={photo ? { uri: destination.images[0] } : undefined} style={styles.thumb}>
        {photo ? null : <PlaceFallback category={destination.category} iconSize={18} style={styles.thumbFallback} />}
      </ImageBackground>
      <View style={styles.rowBody}>
        <TText style={styles.rowTitle} numberOfLines={2}>{destination.name}</TText>
        {place ? <TText style={styles.rowPlace} numberOfLines={1}>{place}</TText> : null}
        <View style={styles.rowMeta}>
          {destination.category && destination.category !== 'other' ? (
            <TText style={styles.rowCategory} numberOfLines={1}>{destination.category}</TText>
          ) : null}
          {destination.price > 0 ? (
            <TText style={styles.rowPrice} numberOfLines={1}>From ETB {Number(destination.price).toLocaleString()}</TText>
          ) : null}
        </View>
      </View>
      <Ionicons name="chevron-forward" size={18} color={C.navInactive} />
    </Pressable>
  );
});

export default function SearchScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const initialCache = getInstantCachedDestinations();
  const [destinations, setDestinations] = useState(initialCache);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [loading, setLoading] = useState(initialCache.length === 0);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async (forceRefresh = false) => {
    try {
      const { data } = await getDestinationsSWR({ forceRefresh });
      setDestinations(data);
    } catch (error) {
      console.error('Could not load destinations:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData();
    return subscribeDestinationUpdates(setDestinations);
  }, [loadData]);

  const categoryChips = useMemo(() => categoriesFromDestinations(destinations, 10), [destinations]);
  const queryTokens = useMemo(() => {
    const clean = query.trim().toLowerCase();
    return clean ? clean.split(/\s+/) : [];
  }, [query]);

  const results = useMemo(() => {
    const matches = destinations.filter((dest) => {
      if (category !== 'all' && String(dest.category || '').toLowerCase() !== category) return false;
      if (queryTokens.length === 0) return true;
      const searchable = dest._searchTokens || `${dest.name} ${dest.city} ${dest.region} ${dest.category}`.toLowerCase();
      return queryTokens.every((token) => searchable.includes(token));
    });
    return photoFirst(matches, PLACEHOLDER_URLS);
  }, [destinations, category, queryTokens]);

  const filtering = queryTokens.length > 0 || category !== 'all';
  const reset = () => { setQuery(''); setCategory('all'); };

  const renderItem = useCallback(({ item }) => (
    <ResultRow destination={item} onPress={() => navigation.navigateDeprecated('DestinationDetail', { destination: item })} />
  ), [navigation]);

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" backgroundColor={C.paper} />
      <FlatList
        data={loading ? [] : results}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderItem}
        initialNumToRender={8}
        maxToRenderPerBatch={10}
        windowSize={5}
        removeClippedSubviews={Platform.OS === 'android'}
        contentContainerStyle={[styles.content, { paddingBottom: TMA.layout.pageBottom + insets.bottom }]}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadData(true); }} tintColor={C.gold} />}
        ListHeaderComponent={(
          <View>
            <TText style={styles.title} accessibilityRole="header">Search</TText>
            <View style={styles.searchBar}>
              <Ionicons name="search" size={18} color={C.muted} />
              <TextInput
                value={query}
                onChangeText={setQuery}
                style={styles.searchInput}
                placeholder="Places, cities or regions"
                placeholderTextColor={C.navInactive}
                returnKeyType="search"
                autoCorrect={false}
                maxFontSizeMultiplier={1.25}
                accessibilityLabel="Search places, cities or regions"
              />
              {query.length > 0 ? (
                <Pressable onPress={() => setQuery('')} hitSlop={10} accessibilityRole="button" accessibilityLabel="Clear search">
                  <Ionicons name="close-circle" size={18} color={C.navInactive} />
                </Pressable>
              ) : null}
            </View>
            {categoryChips.length > 2 ? (
              <Chips items={categoryChips} value={category} onChange={setCategory} style={styles.bleed} contentContainerStyle={styles.bleedContent} />
            ) : null}
            <TText style={styles.count}>
              {loading ? ' ' : filtering ? `${results.length} ${results.length === 1 ? 'place' : 'places'}` : `All places · ${results.length}`}
            </TText>
          </View>
        )}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListEmptyComponent={loading ? (
          <View style={styles.skeletons}>
            {[0, 1, 2, 3].map((item) => <SkeletonCard key={item} width="100%" height={92} />)}
          </View>
        ) : (
          <EmptyState icon="compass-outline" title="No places match" message="Try a different word or category.">
            <Button label="Show all places" variant="secondary" onPress={reset} style={styles.resetButton} />
          </EmptyState>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.paper },
  content: { paddingHorizontal: PAD, paddingTop: 8 },
  title: { fontFamily: TMA.fonts.headingHeavy, fontSize: 32, lineHeight: 38, letterSpacing: -0.6, color: C.navy, marginBottom: 14 },
  searchBar: { height: 50, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, marginBottom: 14, borderRadius: 16, borderCurve: 'continuous', backgroundColor: C.white, ...TMA.shadow.soft },
  searchInput: { flex: 1, fontFamily: TMA.fonts.body, fontSize: 15, color: C.navy, paddingVertical: 0 },
  bleed: { marginHorizontal: -PAD },
  bleedContent: { paddingHorizontal: PAD },
  count: { fontFamily: TMA.fonts.bodySemi, fontSize: 13, lineHeight: 18, color: C.muted, marginTop: 20, marginBottom: 10 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 10, paddingRight: 14, backgroundColor: C.white, borderRadius: TMA.radius.card, borderCurve: 'continuous', ...TMA.shadow.soft },
  pressed: { opacity: 0.9, transform: [{ scale: 0.99 }] },
  thumb: { width: 72, height: 72, borderRadius: 12, overflow: 'hidden', backgroundColor: '#f7e9c8' },
  thumbFallback: { borderRadius: 12 },
  rowBody: { flex: 1, minWidth: 0, gap: 3 },
  rowTitle: { fontFamily: TMA.fonts.headingBold, fontSize: 15, lineHeight: 20, color: C.navy },
  rowPlace: { fontFamily: TMA.fonts.body, fontSize: 13, lineHeight: 17, color: C.muted },
  rowMeta: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 2 },
  rowCategory: { fontFamily: TMA.fonts.bodySemi, fontSize: 11, lineHeight: 14, color: C.goldDark, textTransform: 'capitalize' },
  rowPrice: { fontFamily: TMA.fonts.headingBold, fontSize: 11, lineHeight: 14, color: C.navy },
  separator: { height: 10 },
  skeletons: { gap: 10 },
  resetButton: { marginTop: 14, width: undefined, paddingHorizontal: 20 },
});
