import React from 'react';
import { View, Pressable, StyleSheet, Platform } from 'react-native';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TMA } from '../../config/tmaTokens';
import TText from './Text';

const C = TMA.colors;

// Icons for the Mini App tabs (lucide Home, Search, Bus, Map, UserRound).
const ICONS = {
  Home: ['home', 'home-outline'],
  Search: ['search', 'search-outline'],
  Trips: ['bus', 'bus-outline'],
  Map: ['map', 'map-outline'],
  Profile: ['person', 'person-outline'],
  Admin: ['shield-checkmark', 'shield-checkmark-outline'],
};

// Mini App `.bottom-nav`: a floating white pill, 72pt tall, inset 14pt from the edges.
export default function BottomNav({ state, descriptors, navigation }) {
  const insets = useSafeAreaInsets();
  return (
    <View pointerEvents="box-none" style={[styles.wrap, { bottom: Math.max(12, insets.bottom) }]}>
      <View style={styles.shadow}>
        <BlurView intensity={30} tint="light" style={styles.pill}>
          {state.routes.map((route, index) => {
            const { options } = descriptors[route.key];
            const label = options.tabBarLabel ?? options.title ?? route.name;
            const focused = state.index === index;
            const [on, off] = ICONS[route.name] || ['ellipse', 'ellipse-outline'];
            const onPress = () => {
              const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
              if (!focused && !event.defaultPrevented) navigation.navigate(route.name);
            };
            return (
              <Pressable
                key={route.key}
                onPress={onPress}
                onLongPress={() => navigation.emit({ type: 'tabLongPress', target: route.key })}
                accessibilityRole="button"
                accessibilityState={focused ? { selected: true } : {}}
                accessibilityLabel={options.tabBarAccessibilityLabel ?? label}
                testID={options.tabBarButtonTestID}
                style={[styles.tab, focused && styles.tabActive]}
              >
                <Ionicons name={focused ? on : off} size={22} color={focused ? C.goldDark : C.navInactive} style={focused && styles.iconActive} />
                <TText style={[styles.label, { color: focused ? C.goldDark : C.navInactive }]} numberOfLines={1}>{label}</TText>
              </Pressable>
            );
          })}
        </BlurView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 14, right: 14, alignItems: 'center' },
  shadow: { width: '100%', maxWidth: 492, borderRadius: TMA.radius.nav, ...TMA.shadow.nav },
  pill: {
    height: 72,
    flexDirection: 'row',
    padding: 7,
    borderRadius: TMA.radius.nav,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.8)',
    backgroundColor: Platform.OS === 'ios' ? 'rgba(255,255,255,0.88)' : 'rgba(255,255,255,0.97)',
  },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 4, borderRadius: 18 },
  tabActive: { backgroundColor: 'rgba(255,184,0,0.12)' },
  iconActive: { textShadowColor: 'rgba(255,184,0,0.4)', textShadowOffset: { width: 0, height: 3 }, textShadowRadius: 5 },
  label: { fontFamily: TMA.fonts.headingBold, fontSize: 9 },
});
