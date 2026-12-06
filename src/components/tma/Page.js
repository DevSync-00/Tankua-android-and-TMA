import React, { useRef } from 'react';
import { Animated, View, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TMA } from '../../config/tmaTokens';
import TText from './Text';

const C = TMA.colors;
const BAR_HEIGHT = 44;
// Scroll distance over which the large title hands off to the compact one.
const COLLAPSE_START = 18;
const COLLAPSE_END = 44;

// Tab-page scaffold with an iOS-style large title.
// - The large title (`title`, or custom `header` content) sits at the top of the scroll
//   content, right under the status bar, level with every other screen's header.
// - A compact bar (status-bar inset + 44pt) floats over the content. It is invisible at
//   the top and fades in, with a small centred `compactTitle` and a hairline, as the
//   large title scrolls away, like UINavigationBar's large-title mode.
export default function Page({
  children,
  title,
  compactTitle,
  header,
  headerRight,
  scroll = true,
  refreshControl,
  contentStyle,
  style,
}) {
  const insets = useSafeAreaInsets();
  const scrollY = useRef(new Animated.Value(0)).current;
  const hasHeader = Boolean(title || header);
  const smallTitle = compactTitle || title;

  const compactOpacity = scrollY.interpolate({
    inputRange: [COLLAPSE_START, COLLAPSE_END],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });
  const largeOpacity = scrollY.interpolate({
    inputRange: [0, COLLAPSE_END],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });

  const padding = {
    paddingTop: insets.top + (hasHeader ? 10 : TMA.layout.pagePadding),
    paddingHorizontal: TMA.layout.pagePadding,
    paddingBottom: TMA.layout.pageBottom + insets.bottom,
  };

  const bar = (
    <View pointerEvents="box-none" style={[styles.bar, { paddingTop: insets.top }]}>
      <Animated.View pointerEvents="none" style={[styles.barBackground, { opacity: hasHeader ? compactOpacity : 1 }]} />
      {hasHeader ? (
        <View pointerEvents="box-none" style={styles.barRow}>
          {smallTitle ? (
            <Animated.View pointerEvents="none" style={[styles.compactTitleWrap, { opacity: compactOpacity }]}>
              <TText style={styles.compactTitle} numberOfLines={1}>{smallTitle}</TText>
            </Animated.View>
          ) : null}
          {headerRight ? (
            <Animated.View pointerEvents="box-none" style={[styles.right, { opacity: compactOpacity }]}>{headerRight}</Animated.View>
          ) : null}
        </View>
      ) : null}
      <Animated.View pointerEvents="none" style={[styles.hairline, { opacity: hasHeader ? compactOpacity : 0 }]} />
    </View>
  );

  const largeTitle = hasHeader ? (
    <Animated.View style={[styles.largeRow, { opacity: largeOpacity }]}>
      {header || <TText style={styles.largeTitle} numberOfLines={1} accessibilityRole="header">{title}</TText>}
      {headerRight ? <View style={styles.largeRight}>{headerRight}</View> : null}
    </Animated.View>
  ) : null;

  if (!scroll) {
    return (
      <View style={[styles.root, style]}>
        {bar}
        <View style={[styles.flex, padding]}>
          {largeTitle}
          {children}
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.root, style]}>
      {bar}
      <Animated.ScrollView
        style={styles.flex}
        contentContainerStyle={[padding, contentStyle]}
        // The list now starts under the status bar, so the Android spinner moves down to match.
        refreshControl={refreshControl ? React.cloneElement(refreshControl, { progressViewOffset: insets.top }) : undefined}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        scrollEventThrottle={16}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: true })}
      >
        {largeTitle}
        {children}
      </Animated.ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.paper },
  flex: { flex: 1 },
  bar: { position: 'absolute', top: 0, left: 0, right: 0, zIndex: 2 },
  barBackground: { ...StyleSheet.absoluteFillObject, backgroundColor: C.paper },
  barRow: { height: BAR_HEIGHT, flexDirection: 'row', alignItems: 'center', paddingHorizontal: TMA.layout.pagePadding },
  compactTitleWrap: { position: 'absolute', left: 72, right: 72, alignItems: 'center' },
  compactTitle: { fontFamily: TMA.fonts.headingHeavy, fontSize: 17, color: C.navy },
  right: { marginLeft: 'auto' },
  hairline: { position: 'absolute', left: 0, right: 0, bottom: 0, height: StyleSheet.hairlineWidth, backgroundColor: C.line },
  largeRow: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 44, marginBottom: 14 },
  largeRight: { marginLeft: 'auto' },
  largeTitle: { flex: 1, fontFamily: TMA.fonts.headingHeavy, fontSize: 32, lineHeight: 38, letterSpacing: -0.6, color: C.navy },
});
