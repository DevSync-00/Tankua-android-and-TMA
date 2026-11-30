import React from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { TMA } from '../../config/tmaTokens';
import TText from './Text';

// Mini App `.section-head`.
export default function SectionHead({ title, actionLabel, onAction, style }) {
  return (
    <View style={[styles.row, style]}>
      <TText style={styles.title} numberOfLines={1}>{title}</TText>
      {actionLabel && onAction ? (
        <Pressable onPress={onAction} hitSlop={8}>
          <TText style={styles.action}>{actionLabel}</TText>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 20, marginBottom: 12 },
  title: { flex: 1, fontFamily: TMA.fonts.headingHeavy, fontSize: 19, letterSpacing: -0.4, color: TMA.colors.navy },
  action: { fontFamily: TMA.fonts.headingBold, fontSize: 12, color: TMA.colors.goldDark },
});
