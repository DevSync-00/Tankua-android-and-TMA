import React from 'react';
import { ScrollView, Pressable, StyleSheet } from 'react-native';
import { TMA } from '../../config/tmaTokens';
import TText from './Text';

const C = TMA.colors;

// Mini App `.chips`. items: strings or { value, label }.
export default function Chips({ items, value, onChange, style, contentContainerStyle }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={style} contentContainerStyle={[styles.row, contentContainerStyle]}>
      {items.map((item) => {
        const v = typeof item === 'string' ? item : item.value;
        const label = typeof item === 'string' ? item : item.label;
        const selected = v === value;
        return (
          <Pressable
            key={String(v)}
            onPress={() => onChange(v)}
            style={[styles.chip, selected && styles.selected]}
            accessibilityRole="button"
            accessibilityState={{ selected }}
          >
            <TText style={[styles.label, selected && styles.labelSelected]}>{label}</TText>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { gap: 8, paddingVertical: 2 },
  chip: {
    borderWidth: 1,
    borderColor: '#EAEAEA',
    backgroundColor: C.white,
    borderRadius: TMA.radius.chip,
    paddingVertical: 7,
    paddingHorizontal: 14,
  },
  selected: {
    backgroundColor: C.navy,
    borderColor: C.navy,
    shadowColor: C.navy,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 3,
  },
  label: { fontFamily: TMA.fonts.bodySemi, fontSize: 12, color: C.navy },
  labelSelected: { color: C.white },
});
