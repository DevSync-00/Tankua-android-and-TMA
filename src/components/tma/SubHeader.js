import React from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { TMA } from '../../config/tmaTokens';
import TText from './Text';

const C = TMA.colors;

// Mini App `.flow-head` for sub-pages: bordered back button and a bold title.
// Place it inside the screen's SafeAreaView (top inset is handled there).
export default function SubHeader({ title, onBack, right }) {
  return (
    <View style={styles.head}>
      {onBack ? (
        <Pressable onPress={onBack} style={styles.back} accessibilityRole="button" accessibilityLabel="Go back" hitSlop={8}>
          <Ionicons name="arrow-back" size={18} color={C.navy} />
        </Pressable>
      ) : null}
      <TText style={styles.title} numberOfLines={1}>{title}</TText>
      {right ? <View style={styles.right}>{right}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 18, paddingVertical: 12, backgroundColor: C.paper, borderBottomWidth: 1, borderBottomColor: C.line },
  back: { width: 36, height: 36, borderRadius: 12, borderWidth: 1, borderColor: C.line, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1, fontFamily: TMA.fonts.headingHeavy, fontSize: 17, color: C.navy },
  right: { marginLeft: 'auto' },
});
