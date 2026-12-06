import React, { useState } from 'react';
import { View, ScrollView, Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { TMA } from '../../config/tmaTokens';
import TText from './Text';
import { flowStepFor, FLOW_STEPS } from './flowSteps';

const C = TMA.colors;

// Booking-flow scaffold. Pass the screen's route name: booking steps get "Step n of 5"
// and a segmented progress bar; any other route gets a plain back header.
// `summary` renders above the title (the trip being booked); `footer` stays pinned.
export default function FlowPage({
  routeName,
  title,
  subtitle,
  headerTitle,
  onBack,
  footer,
  summary,
  children,
  scroll = true,
  refreshControl,
  headerRight,
}) {
  const insets = useSafeAreaInsets();
  const step = flowStepFor(routeName);
  const [footerHeight, setFooterHeight] = useState(110);
  const body = (
    <>
      {summary}
      {title ? <TText style={styles.title} accessibilityRole="header">{title}</TText> : null}
      {subtitle ? <TText style={styles.lead}>{subtitle}</TText> : null}
      {children}
    </>
  );
  return (
    <View style={styles.root}>
      <View style={[styles.head, { paddingTop: insets.top + 10 }]}>
        <View style={styles.headRow}>
          {onBack ? (
            <Pressable onPress={onBack} style={({ pressed }) => [styles.back, pressed && styles.pressed]} accessibilityRole="button" accessibilityLabel="Go back" hitSlop={8}>
              <Ionicons name="chevron-back" size={20} color={C.navy} />
            </Pressable>
          ) : null}
          <View style={styles.headText}>
            {step ? <TText style={styles.stepText}>{`Step ${step.number} of ${step.total}`}</TText> : null}
            <TText style={styles.headTitle} numberOfLines={1}>{step ? step.label : headerTitle || title}</TText>
          </View>
          {headerRight}
        </View>
        {step ? (
          <View style={styles.segments} accessible accessibilityLabel={`Step ${step.number} of ${step.total}: ${step.label}`}>
            {FLOW_STEPS.map((s, index) => (
              <View key={s.route} style={[styles.segment, index <= step.index && styles.segmentDone]} />
            ))}
          </View>
        ) : null}
      </View>
      {scroll ? (
        <ScrollView
          style={styles.flex}
          contentContainerStyle={[styles.body, { paddingBottom: footer ? footerHeight + 24 : 40 + insets.bottom }]}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
          refreshControl={refreshControl}
        >
          {body}
        </ScrollView>
      ) : (
        <View style={[styles.flex, styles.body, { paddingBottom: footer ? footerHeight + 12 : 18 + insets.bottom }]}>{body}</View>
      )}
      {footer ? <View onLayout={(e) => setFooterHeight(e.nativeEvent.layout.height)} style={[styles.footer, { paddingBottom: insets.bottom + 14 }]}>{footer}</View> : null}
    </View>
  );
}

// Pinned footer content: what it costs so far on the left, the next action on the right.
export function FlowFooter({ label, value, note, children }) {
  return (
    <View style={styles.footerRow}>
      {value ? (
        <View style={styles.footerTotal}>
          <TText style={styles.footerLabel} numberOfLines={1}>{label}</TText>
          <TText style={styles.footerValue} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>{value}</TText>
          {note ? <TText style={styles.footerNote} numberOfLines={1}>{note}</TText> : null}
        </View>
      ) : null}
      <View style={styles.footerAction}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.paper },
  flex: { flex: 1 },
  head: { paddingHorizontal: 18, paddingBottom: 12, backgroundColor: C.paper, gap: 12 },
  headRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  back: { width: 40, height: 40, borderRadius: 20, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center', ...TMA.shadow.soft },
  pressed: { opacity: 0.8, transform: [{ scale: 0.96 }] },
  headText: { flex: 1, minWidth: 0 },
  stepText: { fontFamily: TMA.fonts.bodySemi, fontSize: 12, lineHeight: 16, color: C.goldDark },
  headTitle: { fontFamily: TMA.fonts.headingHeavy, fontSize: 16, lineHeight: 21, color: C.navy },
  segments: { flexDirection: 'row', gap: 4 },
  segment: { flex: 1, height: 4, borderRadius: 2, backgroundColor: C.line },
  segmentDone: { backgroundColor: C.gold },
  body: { paddingHorizontal: 18, paddingTop: 8 },
  title: { fontFamily: TMA.fonts.headingHeavy, fontSize: 26, lineHeight: 32, letterSpacing: -0.5, color: C.navy, marginTop: 8, marginBottom: 4 },
  lead: { fontSize: 15, lineHeight: 21, color: C.muted, marginBottom: 18 },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 18,
    paddingTop: 12,
    backgroundColor: C.paper,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: C.line,
  },
  footerRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  footerTotal: { flexShrink: 1, minWidth: 90 },
  footerLabel: { fontSize: 12, lineHeight: 16, color: C.muted },
  footerValue: { fontFamily: TMA.fonts.headingHeavy, fontSize: 19, lineHeight: 24, color: C.navy },
  footerNote: { fontSize: 11, lineHeight: 14, color: C.muted },
  footerAction: { flex: 1 },
});
