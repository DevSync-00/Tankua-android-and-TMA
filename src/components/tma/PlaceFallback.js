import React from 'react';
import { View, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path, G } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { TMA } from '../../config/tmaTokens';
import { TANKUA_BOAT } from '../../passport/art';

const C = TMA.colors;

const ICONS = {
  nature: 'leaf-outline',
  park: 'leaf-outline',
  wildlife: 'paw-outline',
  ecotourism: 'leaf-outline',
  adventure: 'trail-sign-outline',
  religious: 'flame-outline',
  sacred: 'flame-outline',
  historical: 'library-outline',
  monument: 'library-outline',
  museum: 'library-outline',
  cultural: 'musical-notes-outline',
  city: 'business-outline',
  urban: 'business-outline',
  culinary: 'restaurant-outline',
  shopping: 'bag-handle-outline',
  sports: 'bicycle-outline',
  medical: 'medkit-outline',
  wellness: 'water-outline',
};

// Stand-in for a place with no photo of its own: a light, warm tile with a faint Tankua
// boat and the category icon, instead of a stock photo of somewhere else.
// Cards drawn over it should use dark text (see `hasPhoto` in DestinationCard and HeroCard).
export default function PlaceFallback({ category, style, iconSize = 30, showIcon = true }) {
  const icon = ICONS[String(category || '').toLowerCase()] || 'compass-outline';
  return (
    <View style={[StyleSheet.absoluteFill, style]} pointerEvents="none">
      <LinearGradient colors={['#fff6df', '#f7e9c8']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
      <View style={styles.boat}>
        <Svg width="100%" height="100%" viewBox="0 0 1024 1024" preserveAspectRatio="xMidYMid meet">
          <G opacity={0.1}>
            <Path d={TANKUA_BOAT.hull} fill={C.goldDark} />
          </G>
        </Svg>
      </View>
      {showIcon ? (
        <View style={styles.center}>
          {/* The circle scales with the icon, so it fits small thumbnails too. */}
          <View style={[styles.ring, { width: iconSize * 2, height: iconSize * 2, borderRadius: iconSize }]}>
            <Ionicons name={icon} size={iconSize} color={C.goldDark} />
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  boat: { position: 'absolute', right: '-18%', bottom: '-14%', width: '95%', height: '95%' },
  center: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
  ring: {
    backgroundColor: 'rgba(255,255,255,0.7)',
    borderWidth: 1,
    borderColor: 'rgba(217,144,0,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
