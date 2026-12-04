import React from 'react';
import { Pressable, ActivityIndicator, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { TMA } from '../../config/tmaTokens';
import TText from './Text';

const C = TMA.colors;

// Mini App `.continue` (primary), `.btn-secondary` and `.btn-danger`, plus a gold variant.
export default function Button({ label, onPress, variant = 'primary', icon, iconRight, disabled, loading, style }) {
  const textColor = variant === 'secondary' || variant === 'gold' ? C.navy : C.white;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      accessibilityState={{ disabled: Boolean(disabled || loading) }}
      style={({ pressed }) => [
        styles.base,
        styles[variant] || styles.primary,
        (disabled || loading) && styles.disabled,
        pressed && styles.pressed,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <View style={styles.content}>
          {icon ? <Ionicons name={icon} size={18} color={textColor} /> : null}
          <TText style={[styles.label, { color: textColor }]} numberOfLines={1}>{label}</TText>
          {iconRight ? <Ionicons name={iconRight} size={18} color={textColor} /> : null}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { width: '100%', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  primary: { height: 52, borderRadius: TMA.radius.button, backgroundColor: C.navy, ...TMA.shadow.button },
  gold: { height: 52, borderRadius: TMA.radius.button, backgroundColor: C.gold },
  secondary: {
    minHeight: 46,
    paddingVertical: 12,
    borderRadius: TMA.radius.buttonSmall,
    borderWidth: 1,
    borderColor: C.line,
    backgroundColor: C.white,
  },
  danger: { minHeight: 46, paddingVertical: 12, borderRadius: TMA.radius.buttonSmall, backgroundColor: '#ef4444' },
  disabled: { opacity: 0.4 },
  pressed: { opacity: 0.9, transform: [{ scale: 0.97 }] },
  content: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  label: { fontFamily: TMA.fonts.headingHeavy, fontSize: 15, letterSpacing: -0.2 },
});
