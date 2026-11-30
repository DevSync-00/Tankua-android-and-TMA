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
import { getPlaceholderImage } from '../services/database';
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
    rating: destination.rating || 4.5,
    review_count: destination.review_count || 0,
    price: destination.price || null,
    estimated_duration: destination.estimated_duration || null,
    price_range: destination.price_range || (destination.price ? `$${Math.floor(destination.price / 100)}` : null),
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

  const featuredDestinations = filteredDestinations.slice(0, 6);
  const popularDestinations = filteredDestinations.slice(0, 6).filter(Boolean);
  const showPopularSkeletons = loading && popularDestinations.length === 0;

  const safeWidth = typeof width === 'number' && width > 0 ? width : 375;
  const heroWidth = Math.min(270, Math.max(230, safeWidth * 0.66));
  const gridWidth = (safeWidth - 18 * 2 - 12) / 2;
  const priceLabel = (item) => (item.price > 0 ? `From ETB ${Number(item.price).toLocaleString()}` : null);
  const ratingLabel = (item) => (item.rating > 0 ? Number(item.rating).toFixed(1) : null);

  return (
    <Page
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={C.gold} />}
      compactTitle="Explore Ethiopia"
      header={(
        <TText style={styles.title} numberOfLines={1}>
          Explore <TText style={styles.titleAccent}>Ethiopia</TText>
        </TText>
      )}
      headerRight={(
        <Pressable style={styles.iconButton} onPress={() => navigation.navigateDeprecated('Notifications')} accessibilityRole="button" accessibilityLabel="Notifications">
          <Ionicons name="notifications-outline" size={20} color={C.navy} />
          <View style={styles.iconDot} />
        </Pressable>
      )}
    >
      <StatusBar barStyle="dark-content" backgroundColor={C.paper} />

      <Pressable style={styles.searchBar} onPress={() => navigation.navigateDeprecated('Search')} accessibilityRole="search" accessibilityLabel="Find a destination">
        <View style={styles.searchIcon}><Ionicons name="search" size={18} color={C.goldDark} /></View>
        <View style={styles.searchText}>
          <TText style={styles.searchTitle}>Find a destination</TText>
          <TText style={styles.searchSub} numberOfLines={1}>Search places, cities and experiences</TText>
        </View>
        <View style={styles.searchGo}><Ionicons name="chevron-forward" size={16} color={C.white} /></View>
      </Pressable>

      <WeekendPlannerLink style={styles.weekendPlanner} />

      <Chips items={CATEGORY_CHIPS} value={selectedCategory} onChange={handleCategoryPress} style={styles.bleed} contentContainerStyle={styles.bleedContent} />

      {featuredDestinations.length > 0 ? (
        <>
          <SectionHead title="Featured" />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.bleed} contentContainerStyle={[styles.bleedContent, styles.featuredRow]} snapToInterval={heroWidth + 14} snapToAlignment="start" decelerationRate="fast">
            {featuredDestinations.map((item, index) => (
              <HeroCard
                key={`featured-${item.id}-${index}`}
                width={heroWidth}
                image={item.images?.length ? item : getPlaceholderImage(item.id, item.name, item.category)}
                title={item.name}
                location={item.city || item.region}
                rating={ratingLabel(item)}
                price={priceLabel(item)}
                onPress={() => handleDestinationPress(item)}
              />
            ))}
          </ScrollView>
        </>
      ) : null}

      <SectionHead title="Popular destinations" actionLabel="See all" onAction={() => navigation.navigateDeprecated('Search')} />
      <View style={styles.grid}>
        {showPopularSkeletons ? (
          Array.from({ length: 4 }).map((_, index) => (
            <View key={`skeleton-${index}`} style={{ width: gridWidth }}>
              <SkeletonCard width={gridWidth} height={210} />
            </View>
          ))
        ) : popularDestinations.length > 0 ? (
          popularDestinations.map((item, index) => (
            <DestinationCard
              key={`popular-${item.id}-${index}`}
              style={{ width: gridWidth }}
              destination={item.images?.length ? item : { ...item, images: [getPlaceholderImage(item.id, item.name, item.category)] }}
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

const CATEGORY_CHIPS = [
  'All', 'Adventure', 'Cultural', 'Religious', 'Historical', 'Nature', 'Wildlife', 'Ecotourism',
  'Sacred', 'Monument', 'Park', 'Museum', 'City', 'Culinary', 'Photography', 'Rural',
].map((label) => ({ label, value: label.toLowerCase() }));

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 44, marginBottom: 10 },
  title: { flex: 1, fontFamily: TMA.fonts.headingHeavy, fontSize: 30, lineHeight: 36, letterSpacing: -0.8, color: C.navy },
  titleAccent: { fontFamily: TMA.fonts.headingHeavy, fontSize: 30, color: C.coral },
  iconButton: { width: 42, height: 42, borderRadius: 12, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center', ...TMA.shadow.soft },
  iconDot: { position: 'absolute', right: 9, top: 9, width: 9, height: 9, borderRadius: 5, backgroundColor: C.coral, borderWidth: 2, borderColor: C.white },
  searchBar: { height: 48, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, marginBottom: 16, borderWidth: 1, borderColor: '#EAEAEA', borderRadius: 12, backgroundColor: C.white, ...TMA.shadow.soft },
  searchIcon: { width: 32, height: 32, borderRadius: 8, backgroundColor: 'rgba(255,184,0,0.12)', alignItems: 'center', justifyContent: 'center' },
  searchText: { flex: 1, minWidth: 0 },
  searchTitle: { fontFamily: TMA.fonts.bodySemi, fontSize: 13, color: C.navy },
  searchSub: { fontSize: 10, color: C.muted },
  searchGo: { width: 28, height: 28, borderRadius: 8, backgroundColor: C.navy, alignItems: 'center', justifyContent: 'center' },
  weekendPlanner: { marginBottom: 14 },
  bleed: { marginHorizontal: -18 },
  bleedContent: { paddingHorizontal: 18 },
  featuredRow: { gap: 14, paddingTop: 2, paddingBottom: 26 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  fullWidth: { width: '100%' },
});

export default HomeScreen;
