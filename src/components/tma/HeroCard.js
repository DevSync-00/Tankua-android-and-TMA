import React from 'react';
import { Pressable, ImageBackground, View, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { TMA } from '../../config/tmaTokens';
import TText from './Text';
import { imageSource } from './imageSource';
import PlaceFallback from './PlaceFallback';

const C = TMA.colors;

// Mini App `.hero-card`: tall photo card with location, title, rating and price tag.
export default function HeroCard({ image, title, location, rating, price, onPress, width = 250, category, hasPhoto = true, style }) {
  const source = hasPhoto ? imageSource(image) : null;
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.card, { width }, pressed && styles.pressed, style]} accessibilityRole="button" accessibilityLabel={[title, location].filter(Boolean).join(', ')}>
      <ImageBackground source={source || undefined} style={styles.image} imageStyle={styles.imageInner}>
        {source ? null : <PlaceFallback category={category} iconSize={34} />}
        {source ? <LinearGradient colors={['rgba(10,26,47,0)', 'rgba(10,26,47,0.8)']} locations={[0.4, 1]} style={StyleSheet.absoluteFill} /> : null}
        <View style={styles.content}>
          {location ? (
            <View style={styles.location}>
              <Ionicons name="location" size={13} color={source ? 'rgba(255,255,255,0.9)' : C.muted} />
              <TText style={[styles.locationText, !source && styles.mutedText]} numberOfLines={1}>{location}</TText>
            </View>
          ) : null}
          <TText style={[styles.title, !source && styles.darkText]} numberOfLines={2}>{title}</TText>
          <View style={styles.meta}>
            {rating ? (
              <View style={styles.rating}>
                <Ionicons name="star" size={13} color={C.gold} />
                <TText style={[styles.ratingText, !source && styles.darkText]}>{rating}</TText>
              </View>
            ) : <View />}
            {price ? <TText style={styles.price}>{price}</TText> : null}
          </View>
        </View>
      </ImageBackground>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { aspectRatio: 0.82, borderRadius: TMA.radius.hero, borderCurve: 'continuous', backgroundColor: '#f7e9c8', ...TMA.shadow.hero },
  darkText: { color: C.navy },
  mutedText: { color: C.muted },
  pressed: { transform: [{ scale: 0.98 }] },
  image: { flex: 1, justifyContent: 'flex-end', padding: 18, borderRadius: TMA.radius.hero, overflow: 'hidden' },
  imageInner: { borderRadius: TMA.radius.hero },
  content: { width: '100%' },
  location: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 8 },
  locationText: { fontFamily: TMA.fonts.bodyMedium, fontSize: 13, color: 'rgba(255,255,255,0.9)', flexShrink: 1 },
  title: { fontFamily: TMA.fonts.headingHeavy, fontSize: 24, lineHeight: 28, color: C.white, letterSpacing: -0.5 },
  meta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 12 },
  rating: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  ratingText: { fontFamily: TMA.fonts.headingHeavy, fontSize: 13, color: C.white },
  price: {
    backgroundColor: C.gold,
    color: C.navy,
    paddingVertical: 6,
    paddingHorizontal: 9,
    borderRadius: 8,
    overflow: 'hidden',
    fontFamily: TMA.fonts.headingHeavy,
    fontSize: 10,
  },
});
