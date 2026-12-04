import React from 'react';
import { Linking, Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { TText, TMA } from './tma';
import { useFeedback } from '../contexts/FeedbackContext';

const WEEKEND_PLANNER_URL = 'https://www.tankua.co/weekend';
const C = TMA.colors;

// A light, gold-tinted card: present on Home without competing with the photos.
export default function WeekendPlannerLink({ style }) {
  const { showToast } = useFeedback();

  const openPlanner = async () => {
    try {
      await Linking.openURL(WEEKEND_PLANNER_URL);
    } catch {
      showToast({
        type: 'error',
        title: 'Could not open the weekend planner',
        message: 'Try again or visit tankua.co/weekend in your browser.',
      });
    }
  };

  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel="Plan your weekend"
      accessibilityHint="Opens the Tankua planner in your browser"
      onPress={openPlanner}
      style={({ pressed }) => [styles.link, pressed && styles.pressed, style]}
    >
      <View style={styles.icon}>
        <Ionicons name="calendar-outline" size={20} color={C.goldDark} />
      </View>
      <View style={styles.copy}>
        <TText style={styles.title} numberOfLines={1}>Plan your weekend</TText>
        <TText style={styles.subtitle} numberOfLines={1}>Addis outings, events and group plans</TText>
      </View>
      <Ionicons name="open-outline" size={18} color={C.goldDark} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  link: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 16,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: 'rgba(255,184,0,0.28)',
    backgroundColor: 'rgba(255,184,0,0.08)',
  },
  pressed: { opacity: 0.85, transform: [{ scale: 0.99 }] },
  icon: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: 'rgba(255,184,0,0.16)',
  },
  copy: { flex: 1, minWidth: 0 },
  title: { fontFamily: TMA.fonts.headingBold, fontSize: 15, lineHeight: 20, color: C.navy },
  subtitle: { fontFamily: TMA.fonts.body, fontSize: 13, lineHeight: 17, color: C.muted, marginTop: 1 },
});
