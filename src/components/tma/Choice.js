import React from 'react';
import { Pressable, View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { TMA } from '../../config/tmaTokens';

const C = TMA.colors;

// Mini App `Choice`: a selectable row with a radio on the right.
export default function Choice({ selected, onPress, children, disabled, style }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="radio"
      accessibilityState={{ selected: Boolean(selected), disabled: Boolean(disabled) }}
      style={({ pressed }) => [styles.choice, selected && styles.selected, disabled && styles.disabled, pressed && !disabled && styles.pressed, style]}
    >
      <View style={styles.content}>{children}</View>
      <View style={[styles.radio, selected && styles.radioOn]}>
        {selected ? <Ionicons name="checkmark" size={13} color={C.navy} /> : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  choice: {
    width: '100%',
    minHeight: 72,
    paddingVertical: 13,
    paddingLeft: 13,
    paddingRight: 44,
    borderWidth: 1.5,
    borderColor: 'transparent',
    borderRadius: TMA.radius.choice,
    borderCurve: 'continuous',
    ...TMA.shadow.soft,
    backgroundColor: C.white,
    justifyContent: 'center',
    marginBottom: 10,
  },
  selected: { borderColor: C.gold, backgroundColor: '#fffdf7' },
  pressed: { transform: [{ scale: 0.99 }] },
  disabled: { opacity: 0.5 },
  content: { minWidth: 0 },
  radio: {
    position: 'absolute',
    right: 14,
    top: '50%',
    marginTop: -10,
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: '#c9c5bd',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOn: { backgroundColor: C.gold, borderColor: C.gold },
});
