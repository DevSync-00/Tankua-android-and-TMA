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
  sports: 'bicycle-outline',
  medical: 'medkit-outline',
  wellness: 'water-outline',
};

// Stand-in for a place with no photo of its own: the passport's navy and gold with a
// faint Tankua boat, instead of a stock photo of somewhere else.
export default function PlaceFallback({ category, style, iconSize = 30 }) {
  const icon = ICONS[String(category || '').toLowerCase()] || 'compass-outline';
  return (
    <View style={[StyleSheet.absoluteFill, style]} pointerEvents="none">
      <LinearGradient colors={['#14304f', C.navy]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
      <View style={styles.boat}>
        <Svg width="100%" height="100%" viewBox="0 0 1024 1024" preserveAspectRatio="xMidYMid meet">
          <G opacity={0.09}>
            <Path d={TANKUA_BOAT.hull} fill={C.gold} />
          </G>
        </Svg>
      </View>
      <View style={styles.center}>
        <View style={styles.ring}>
          <Ionicons name={icon} size={iconSize} color={C.gold} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  boat: { position: 'absolute', right: '-18%', bottom: '-14%', width: '95%', height: '95%' },
  center: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center', paddingBottom: '18%' },
  ring: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 1,
    borderColor: 'rgba(255,184,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
