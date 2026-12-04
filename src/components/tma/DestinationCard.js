import React from 'react';
import { Pressable, ImageBackground, View, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { TMA } from '../../config/tmaTokens';
import TText from './Text';
import PlaceFallback from './PlaceFallback';
import { imageSource } from './imageSource';
import { placeLine } from '../../utils/destinationDisplay';

const C = TMA.colors;

// Grid tile: the photo carries the card, with the name and place on a dark fade.
// Places without a photo of their own get the branded fallback, never a stock image.
export default function DestinationCard({ destination, onPress, favorite, onToggleFavorite, price, rating, hasPhoto = true, style }) {
  const source = hasPhoto ? imageSource(destination) : null;
  const place = placeLine(destination);
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed, style]}
      accessibilityRole="button"
      accessibilityLabel={[destination?.name, place].filter(Boolean).join(', ')}
    >
      <ImageBackground source={source || undefined} style={styles.image}>
        {source ? null : <PlaceFallback category={destination?.category} showIcon={false} />}
        {source ? <LinearGradient colors={['rgba(10,26,47,0)', 'rgba(10,26,47,0.82)']} locations={[0.35, 1]} style={StyleSheet.absoluteFill} /> : null}
        <View style={styles.top}>
          {destination?.category ? <TText style={[styles.tag, !source && styles.tagLight]} numberOfLines={1}>{destination.category}</TText> : <View />}
          {onToggleFavorite ? (
            <Pressable onPress={onToggleFavorite} hitSlop={10} accessibilityRole="button" accessibilityLabel={favorite ? 'Remove from saved places' : 'Save this place'}>
              <Ionicons name={favorite ? 'heart' : 'heart-outline'} size={18} color={favorite ? C.gold : source ? C.white : C.navy} />
            </Pressable>
          ) : null}
        </View>
        <View style={styles.copy}>
          <TText style={[styles.name, !source && styles.nameDark]} numberOfLines={2}>{destination?.name}</TText>
          {place ? <TText style={[styles.place, !source && styles.placeDark]} numberOfLines={1}>{place}</TText> : null}
          {rating || price ? (
            <View style={styles.foot}>
              {rating ? (
                <View style={styles.rating}>
                  <Ionicons name="star" size={11} color={C.gold} />
                  <TText style={[styles.ratingText, !source && styles.nameDark]}>{rating}</TText>
                </View>
              ) : null}
              {price ? <TText style={[styles.price, !source && styles.priceDark]} numberOfLines={1}>{price}</TText> : null}
            </View>
          ) : null}
        </View>
      </ImageBackground>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { aspectRatio: 0.8, borderRadius: TMA.radius.card, borderCurve: 'continuous', overflow: 'hidden', backgroundColor: '#f7e9c8', ...TMA.shadow.soft },
  pressed: { transform: [{ scale: 0.98 }], opacity: 0.95 },
  image: { flex: 1, justifyContent: 'space-between', padding: 10 },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  tag: {
    maxWidth: '75%',
    backgroundColor: 'rgba(10,26,47,0.55)',
    borderRadius: 7,
    overflow: 'hidden',
    paddingVertical: 4,
    paddingHorizontal: 7,
    fontFamily: TMA.fonts.headingBold,
    fontSize: 10,
    lineHeight: 13,
    color: C.white,
    textTransform: 'capitalize',
  },
  tagLight: { backgroundColor: 'rgba(255,255,255,0.75)', color: C.navy },
  nameDark: { color: C.navy },
  placeDark: { color: C.muted },
  priceDark: { color: C.goldDark },
  copy: { gap: 2 },
  name: { fontFamily: TMA.fonts.headingHeavy, fontSize: 15, lineHeight: 19, letterSpacing: -0.2, color: C.white },
  place: { fontFamily: TMA.fonts.bodyMedium, fontSize: 11, lineHeight: 15, color: 'rgba(255,255,255,0.82)' },
  foot: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  rating: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  ratingText: { fontFamily: TMA.fonts.headingBold, fontSize: 11, lineHeight: 14, color: C.white },
  price: { fontFamily: TMA.fonts.headingHeavy, fontSize: 11, lineHeight: 14, color: C.gold, flexShrink: 1 },
});
