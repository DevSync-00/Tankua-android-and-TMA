import React from 'react';
import { Pressable, ImageBackground, View, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { TMA } from '../../config/tmaTokens';
import TText from './Text';
import { imageSource } from './imageSource';

const C = TMA.colors;

// Mini App `.hero-card`: tall photo card with location, title, rating and price tag.
export default function HeroCard({ image, title, location, rating, price, onPress, width = 250, style }) {
  const source = imageSource(image);
  return (
    <Pressable onPress={onPress} style={[styles.card, { width }, style]} accessibilityRole="button" accessibilityLabel={title}>
      <ImageBackground source={source || undefined} style={styles.image} imageStyle={styles.imageInner}>
        <LinearGradient colors={['rgba(10,26,47,0)', 'rgba(10,26,47,0.78)']} style={StyleSheet.absoluteFill} />
        <View style={styles.content}>
          {location ? (
            <View style={styles.location}>
              <Ionicons name="location" size={13} color="rgba(255,255,255,0.9)" />
              <TText style={styles.locationText} numberOfLines={1}>{location}</TText>
            </View>
          ) : null}
          <TText style={styles.title} numberOfLines={2}>{title}</TText>
          <View style={styles.meta}>
            {rating ? (
              <View style={styles.rating}>
                <Ionicons name="star" size={13} color={C.gold} />
                <TText style={styles.ratingText}>{rating}</TText>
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
  card: { aspectRatio: 0.78, borderRadius: TMA.radius.hero, backgroundColor: '#203143', ...TMA.shadow.hero },
  image: { flex: 1, justifyContent: 'flex-end', padding: 18, borderRadius: TMA.radius.hero, overflow: 'hidden' },
  imageInner: { borderRadius: TMA.radius.hero },
  content: { width: '100%' },
  location: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 8 },
  locationText: { fontFamily: TMA.fonts.bodyMedium, fontSize: 13, color: 'rgba(255,255,255,0.9)', flexShrink: 1 },
  title: { fontFamily: TMA.fonts.headingHeavy, fontSize: 22, lineHeight: 26, color: C.white, letterSpacing: -0.4 },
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
