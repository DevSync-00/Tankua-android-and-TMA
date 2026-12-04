import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  StyleSheet,
  Pressable,
  useWindowDimensions,
  StatusBar,
  RefreshControl,
  ScrollView,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Page, TText, Chips, SectionHead, HeroCard, DestinationCard, EmptyState, TMA } from '../components/tma';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { PLACEHOLDER_URLS } from '../services/database';
import { categoriesFromDestinations, placeLine, hasOwnPhoto, photoFirst } from '../utils/destinationDisplay';
import {
  getDestinationsSWR,
  subscribeDestinationUpdates,
  getInstantCachedDestinations
} from '../services/destinationCache';
import { SkeletonCard } from '../components/SkeletonLoader';
import WeekendPlannerLink from '../components/WeekendPlannerLink';
import { deduplicateDestinations, sortByDistance } from '../utils/destinationUtils';

const HomeScreen = ({ navigation }) => {
  const windowDimensions = useWindowDimensions();
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const firstName = String(user?.name || user?.first_name || '').trim().split(/\s+/)[0] || '';

  // Safely get width with multiple fallbacks - ensure we always have a valid number
  const width = useMemo(() => {
    const wdWidth = windowDimensions?.width;
    if (wdWidth && typeof wdWidth === 'number' && wdWidth > 0 && !isNaN(wdWidth)) {
      return wdWidth;
    }

    try {
      const dims = Dimensions.get('window');
      const dimsWidth = dims?.width;
      if (dimsWidth && typeof dimsWidth === 'number' && dimsWidth > 0 && !isNaN(dimsWidth)) {
        return dimsWidth;
      }
    } catch (error) {
      // Silently fall through to default
    }

    return 375; // Default width
  }, [windowDimensions]);

  const initialCache = getInstantCachedDestinations();
  const [destinations, setDestinations] = useState(initialCache);
  const [loading, setLoading] = useState(initialCache.length === 0);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');

  const transformItems = (data) => deduplicateDestinations(data.map(destination => ({
    id: destination.id,
    name: destination.name,
    description: destination.description || '',
    region: destination.region || '',
    city: destination.city || '',
    distance: destination.distance || 0,
    images: destination.images || [],
    tags: destination.tags || [],
    category: destination.category || 'other',
    location: destination.location || { lat: 0, lng: 0 },
    rating: destination.rating || 0,
    review_count: destination.review_count || 0,
    price: destination.price || null,
    estimated_duration: destination.estimated_duration || null,
    is_verified: Boolean(destination.is_verified),
  })));

  const loadDestinations = async (forceRefresh = false) => {
    try {
      const { data } = await getDestinationsSWR({ forceRefresh });
      setDestinations(transformItems(data));
    } catch (err) {
      console.log('Notice: Could not fetch remote destinations (network/offline):', err?.message || err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadDestinations();
    const unsubscribe = subscribeDestinationUpdates((freshData) => {
      setDestinations(transformItems(freshData));
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadDestinations(true);
    setRefreshing(false);
  };

  const handleDestinationPress = (destination) => {
    if (navigation && navigation.navigate) {
      navigation.navigateDeprecated('DestinationDetail', { destination });
    }
  };

  const handleCategoryPress = (categoryId) => {
    setSelectedCategory(categoryId);
  };

  // Filter destinations by category
  const filteredDestinations = selectedCategory === 'all'
    ? destinations
    : destinations.filter(d => String(d.category || '').toLowerCase() === selectedCategory);

  // Featured shows real photos only; places without one still appear in the grid.
  const categoryChips = useMemo(() => categoriesFromDestinations(destinations), [destinations]);
  const featuredDestinations = filteredDestinations.filter((d) => hasOwnPhoto(d, PLACEHOLDER_URLS)).slice(0, 6);
  const popularDestinations = photoFirst(filteredDestinations, PLACEHOLDER_URLS).slice(0, 8);
  const showPopularSkeletons = loading && popularDestinations.length === 0;

  const safeWidth = typeof width === 'number' && width > 0 ? width : 375;
  // Wide enough to lead the screen, narrow enough that the next card peeks in.
  const heroWidth = Math.min(340, safeWidth - 18 * 2 - 44);
  const gridWidth = (safeWidth - 18 * 2 - 12) / 2;
  const priceLabel = (item) => (item.price > 0 ? `From ETB ${Number(item.price).toLocaleString()}` : null);
  const ratingLabel = (item) => (item.rating > 0 ? Number(item.rating).toFixed(1) : null);

  return (
    <Page
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={C.gold} />}
      compactTitle="Explore Ethiopia"
      header={(
        <View style={styles.titleBlock}>
          {firstName ? <TText style={styles.greeting} numberOfLines={1}>Selam, {firstName}</TText> : null}
          <TText style={styles.title} numberOfLines={1} accessibilityRole="header">Explore <TText style={styles.titleAccent}>Ethiopia</TText></TText>
        </View>
      )}
      headerRight={(
        <Pressable style={styles.iconButton} onPress={() => navigation.navigateDeprecated('Notifications')} accessibilityRole="button" accessibilityLabel="Notifications">
          <Ionicons name="notifications-outline" size={20} color={C.navy} />
        </Pressable>
      )}
    >
      <StatusBar barStyle="dark-content" backgroundColor={C.paper} />

      <Pressable style={({ pressed }) => [styles.searchBar, pressed && styles.pressed]} onPress={() => navigation.navigateDeprecated('Search')} accessibilityRole="search" accessibilityLabel="Search places and cities">
        <Ionicons name="search" size={18} color={C.muted} />
        <TText style={styles.searchPlaceholder} numberOfLines={1}>Search places and cities</TText>
      </Pressable>

      {categoryChips.length > 2 ? (
        <Chips items={categoryChips} value={selectedCategory} onChange={handleCategoryPress} style={styles.bleed} contentContainerStyle={styles.bleedContent} />
      ) : null}

      {featuredDestinations.length > 0 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={[styles.bleed, styles.featuredScroll]} contentContainerStyle={[styles.bleedContent, styles.featuredRow]} snapToInterval={heroWidth + 12} snapToAlignment="start" decelerationRate="fast">
          {featuredDestinations.map((item, index) => (
            <HeroCard
              key={'featured-' + item.id + '-' + index}
              width={heroWidth}
              image={item}
              category={item.category}
              title={item.name}
              location={placeLine(item)}
              rating={ratingLabel(item)}
              price={priceLabel(item)}
              onPress={() => handleDestinationPress(item)}
            />
          ))}
        </ScrollView>
      ) : null}

      <WeekendPlannerLink style={styles.weekendPlanner} />

      <SectionHead title="Popular destinations" actionLabel="See all" onAction={() => navigation.navigateDeprecated('Search')} />
      <View style={styles.grid}>
        {showPopularSkeletons ? (
          Array.from({ length: 4 }).map((_, index) => (
            <View key={`skeleton-${index}`} style={{ width: gridWidth }}>
              <SkeletonCard width={gridWidth} height={Math.round(gridWidth / 0.8)} />
            </View>
          ))
        ) : popularDestinations.length > 0 ? (
          popularDestinations.map((item, index) => (
            <DestinationCard
              key={`popular-${item.id}-${index}`}
              style={{ width: gridWidth }}
              destination={item}
              hasPhoto={hasOwnPhoto(item, PLACEHOLDER_URLS)}
              rating={ratingLabel(item)}
              price={item.price > 0 ? `ETB ${Number(item.price).toLocaleString()}` : null}
              onPress={() => handleDestinationPress(item)}
            />
          ))
        ) : (
          <EmptyState icon="compass-outline" title="No destinations found" message="Try another category or pull to refresh." style={styles.fullWidth} />
        )}
      </View>
    </Page>
  );
};

const C = TMA.colors;


const styles = StyleSheet.create({
  titleBlock: { flex: 1 },
  greeting: { fontFamily: TMA.fonts.bodyMedium, fontSize: 14, lineHeight: 19, color: C.muted },
  title: { fontFamily: TMA.fonts.headingHeavy, fontSize: 30, lineHeight: 36, letterSpacing: -0.8, color: C.navy },
  titleAccent: { fontFamily: TMA.fonts.headingHeavy, fontSize: 30, color: C.coral },
  iconButton: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center', ...TMA.shadow.soft },
  searchBar: { height: 50, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, marginBottom: 14, borderRadius: 16, borderCurve: 'continuous', backgroundColor: C.white, ...TMA.shadow.soft },
  searchPlaceholder: { flex: 1, fontFamily: TMA.fonts.body, fontSize: 15, lineHeight: 20, color: C.muted },
  pressed: { opacity: 0.85, transform: [{ scale: 0.99 }] },
  weekendPlanner: { marginBottom: 4 },
  bleed: { marginHorizontal: -18 },
  bleedContent: { paddingHorizontal: 18 },
  featuredScroll: { marginTop: 16 },
  featuredRow: { gap: 12, paddingTop: 2, paddingBottom: 22 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  fullWidth: { width: '100%' },
});

export default HomeScreen;
