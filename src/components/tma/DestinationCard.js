import React from 'react';
import { Pressable, ImageBackground, View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { TMA } from '../../config/tmaTokens';
import TText from './Text';
import { imageSource } from './imageSource';

const C = TMA.colors;

// Mini App `DestinationCard`: photo with category tag and heart, then name, city, rating and price.
export default function DestinationCard({ destination, onPress, favorite, onToggleFavorite, price, rating, style }) {
  const source = imageSource(destination);
  const category = destination?.category;
  const city = destination?.city || destination?.region;
  return (
    <Pressable onPress={onPress} style={[styles.card, style]} accessibilityRole="button" accessibilityLabel={destination?.name}>
      <ImageBackground source={source || undefined} style={styles.image}>
        {category ? <TText style={styles.tag} numberOfLines={1}>{category}</TText> : <View />}
        {onToggleFavorite ? (
          <Pressable onPress={onToggleFavorite} hitSlop={10} accessibilityRole="button" accessibilityLabel={favorite ? 'Remove from saved' : 'Save destination'}>
            <Ionicons name={favorite ? 'heart' : 'heart-outline'} size={18} color={favorite ? C.coral : C.white} />
          </Pressable>
        ) : null}
      </ImageBackground>
      <View style={styles.copy}>
        <TText style={styles.name} numberOfLines={1}>{destination?.name}</TText>
        {city ? (
          <View style={styles.cityRow}>
            <Ionicons name="location-outline" size={11} color={C.muted} />
            <TText style={styles.city} numberOfLines={1}>{city}</TText>
          </View>
        ) : null}
        <View style={styles.foot}>
          {rating ? (
            <View style={styles.rating}>
              <Ionicons name="star" size={12} color={C.gold} />
              <TText style={styles.ratingText}>{rating}</TText>
            </View>
          ) : <View />}
          {price ? <TText style={styles.price} numberOfLines={1}>{price}</TText> : null}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderColor: '#f4f0e8',
    backgroundColor: C.white,
    borderRadius: TMA.radius.card,
    overflow: 'hidden',
    ...TMA.shadow.soft,
  },
  image: { height: 125, padding: 9, flexDirection: 'row', justifyContent: 'space-between', backgroundColor: '#203143' },
  tag: {
    alignSelf: 'flex-start',
    maxWidth: '75%',
    backgroundColor: 'rgba(10,26,47,0.7)',
    borderRadius: 8,
    overflow: 'hidden',
    paddingVertical: 5,
    paddingHorizontal: 7,
    fontFamily: TMA.fonts.headingBold,
    fontSize: 9,
    color: C.white,
    textTransform: 'capitalize',
  },
  copy: { padding: 11 },
  name: { fontFamily: TMA.fonts.headingHeavy, fontSize: 14, color: C.navy, marginBottom: 5 },
  cityRow: { flexDirection: 'row', alignItems: 'center', gap: 3, marginBottom: 10 },
  city: { fontFamily: TMA.fonts.body, fontSize: 10, color: C.muted, flexShrink: 1 },
  foot: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 6 },
  rating: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  ratingText: { fontFamily: TMA.fonts.headingBold, fontSize: 11, color: C.navy },
  price: { fontFamily: TMA.fonts.headingHeavy, fontSize: 12, color: C.navy, flexShrink: 1 },
});
