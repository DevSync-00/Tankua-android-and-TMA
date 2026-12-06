import React from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { TMA } from '../../config/tmaTokens';
import TText from './Text';

const C = TMA.colors;

// Sub-page header, matching the booking-flow header: round back button, bold title.
// Place it inside the screen's SafeAreaView (top inset is handled there).
export default function SubHeader({ title, onBack, right }) {
  return (
    <View style={styles.head}>
      {onBack ? (
        <Pressable onPress={onBack} style={({ pressed }) => [styles.back, pressed && styles.pressed]} accessibilityRole="button" accessibilityLabel="Go back" hitSlop={8}>
          <Ionicons name="chevron-back" size={20} color={C.navy} />
        </Pressable>
      ) : null}
      <TText style={styles.title} numberOfLines={1}>{title}</TText>
      {right ? <View style={styles.right}>{right}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 18, paddingTop: 10, paddingBottom: 12, backgroundColor: C.paper },
  back: { width: 40, height: 40, borderRadius: 20, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center', ...TMA.shadow.soft },
  pressed: { opacity: 0.8, transform: [{ scale: 0.96 }] },
  title: { flex: 1, fontFamily: TMA.fonts.headingHeavy, fontSize: 18, lineHeight: 23, color: C.navy },
  right: { marginLeft: 'auto' },
});
