import React, { useState } from 'react';
import { View, ScrollView, Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { TMA } from '../../config/tmaTokens';
import TText from './Text';
import { flowStepFor } from './flowSteps';

const C = TMA.colors;

// Mini App `FlowHeader` + `.progress` + `.flow-body`. Pass the screen's route name:
// booking steps show "STEP n OF 5"; any other route gets a plain back header.
export default function FlowPage({
  routeName,
  title,
  subtitle,
  headerTitle,
  onBack,
  footer,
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
      {title ? <TText variant="h1" style={styles.title}>{title}</TText> : null}
      {subtitle ? <TText style={styles.lead}>{subtitle}</TText> : null}
      {children}
    </>
  );
  return (
    <View style={styles.root}>
      <View style={[styles.head, { paddingTop: insets.top + 12 }]}>
        {onBack ? (
          <Pressable onPress={onBack} style={styles.back} accessibilityRole="button" accessibilityLabel="Go back" hitSlop={8}>
            <Ionicons name="arrow-back" size={18} color={C.navy} />
          </Pressable>
        ) : null}
        <View style={styles.headText}>
          {step ? <TText style={styles.stepText}>{`STEP ${step.number} OF ${step.total}`}</TText> : null}
          <TText style={styles.headTitle} numberOfLines={1}>{step ? step.label : headerTitle || title}</TText>
        </View>
        {headerRight}
      </View>
      {step ? (
        <View style={styles.progress}>
          <View style={[styles.progressFill, { width: `${step.progress * 100}%` }]} />
        </View>
      ) : null}
      {scroll ? (
        <ScrollView
          style={styles.flex}
          contentContainerStyle={[styles.body, { paddingBottom: footer ? footerHeight + 24 : 40 + insets.bottom }]}
          keyboardShouldPersistTaps="handled"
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

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.paper },
  flex: { flex: 1 },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 18,
    paddingBottom: 12,
    backgroundColor: C.paper,
    borderBottomWidth: 1,
    borderBottomColor: C.line,
  },
  back: {
    width: 36,
    height: 36,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.line,
    backgroundColor: C.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headText: { flex: 1, minWidth: 0 },
  stepText: { fontFamily: TMA.fonts.headingHeavy, fontSize: 10, letterSpacing: 1.2, color: C.goldDark },
  headTitle: { fontFamily: TMA.fonts.headingHeavy, fontSize: 15, color: C.navy },
  progress: { height: 4, backgroundColor: C.line, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 2, backgroundColor: C.gold },
  body: { paddingHorizontal: 18, paddingTop: 20 },
  title: { marginBottom: 6 },
  lead: { color: C.muted, lineHeight: 20, marginBottom: 18 },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 18,
    paddingTop: 12,
    backgroundColor: 'rgba(255,250,240,0.96)',
    borderTopWidth: 1,
    borderTopColor: C.line,
  },
});
