import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { TText, TMA, Button, Chips } from '../../components/tma';
import PassportCover from '../../components/passport/PassportCover';
import PassportStamp from '../../components/passport/PassportStamp';
import { CardFront } from '../../components/passport/PassportCard';
import { useFeedback } from '../../contexts/FeedbackContext';
import usePassport from '../../passport/usePassport';
import { buildAnnualPassportHtml } from '../../passport/annualHtml';
import { COVER, PAPER } from '../../passport/art';
import { annualPassport, normalizePassport, passportYears } from '../../passport/model';

// A4 in PostScript points.
const A4 = { width: 595, height: 842 };

export default function AnnualPassportScreen({ route, navigation }) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { showToast } = useFeedback();
  const { passport: raw } = usePassport();
  const passport = useMemo(() => normalizePassport(raw), [raw]);
  const years = useMemo(() => passportYears(passport), [passport]);
  const [year, setYear] = useState(route.params?.year || years[0]);
  const [busy, setBusy] = useState(null);
  const selected = years.includes(year) ? year : years[0];
  const annual = useMemo(() => (selected ? annualPassport(passport, selected) : null), [passport, selected]);
  const inner = width - 36;

  const html = () => buildAnnualPassportHtml(passport, selected);

  const savePdf = async () => {
    try {
      setBusy('pdf');
      const { uri } = await Print.printToFileAsync({ html: html(), ...A4 });
      if (!(await Sharing.isAvailableAsync())) throw new Error('Sharing is not supported on this device.');
      await Sharing.shareAsync(uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf', dialogTitle: `Tankua passport ${selected}` });
    } catch (error) {
      showToast({ type: 'error', title: 'PDF failed', message: error.message || 'Could not create your passport PDF.' });
    } finally {
      setBusy(null);
    }
  };

  const print = async () => {
    try {
      setBusy('print');
      await Print.printAsync({ html: html(), ...A4 });
    } catch (error) {
      if (!/cancel/i.test(error?.message || '')) {
        showToast({ type: 'error', title: 'Printing failed', message: error.message || 'Could not open printing.' });
      }
    } finally {
      setBusy(null);
    }
  };

  const pages = annual
    ? 4 + Math.ceil(annual.stamps.length / 12) + Math.ceil(annual.cards.length / 4) + Math.ceil(annual.cards.length / 18)
    : 0;

  return (
    <View style={[styles.root, { paddingTop: insets.top + 6 }]}>
      <View style={styles.bar}>
        <Pressable onPress={() => navigation.goBack()} style={styles.barButton} accessibilityRole="button" accessibilityLabel="Go back" hitSlop={8}>
          <Ionicons name="arrow-back" size={18} color={PAPER.ink} />
        </Pressable>
        <TText style={styles.barTitle}>Annual passport</TText>
        <View style={styles.barButton} />
      </View>

      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 32 }]} showsVerticalScrollIndicator={false}>
        {years.length > 1 ? (
          <Chips items={years.map((y) => ({ value: y, label: String(y) }))} value={selected} onChange={setYear} style={styles.years} />
        ) : null}

        {!annual ? (
          <View style={styles.empty}>
            <TText style={styles.emptyTitle}>No trips to print yet</TText>
            <TText style={styles.emptyBody}>Your annual passport fills up as you complete trips with Tankua.</TText>
          </View>
        ) : (
          <>
            <View style={styles.preview}>
              <PassportCover width={inner * 0.62} height={inner * 0.62 * 1.414} name={annual.holder?.name}>
                <TText style={styles.coverYear}>{selected}</TText>
              </PassportCover>
            </View>

            <TText style={styles.lead}>
              {`A ${pages}-page yearbook of ${selected}: your stamps, every card you collected, a map of where you went, a journey log and the milestones you reached.`}
            </TText>

            <View style={styles.stats}>
              {[['Trips', annual.stats.trips], ['Places', annual.stats.places], ['New', annual.stats.newPlaces], ['Days', annual.stats.days]].map(([label, value]) => (
                <View key={label} style={styles.stat}>
                  <TText style={styles.statValue}>{value}</TText>
                  <TText style={styles.statLabel}>{label.toUpperCase()}</TText>
                </View>
              ))}
            </View>

            <TText style={styles.eyebrow}>INSIDE</TText>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.bleed} contentContainerStyle={styles.strip}>
              {annual.stamps.slice(0, 6).map((s) => <PassportStamp key={s.stamp_key} stamp={s} size={84} />)}
              {annual.cards.slice(0, 6).map((c) => <CardFront key={c.id} card={c} width={60} />)}
            </ScrollView>

            <View style={styles.actions}>
              <Button label={busy === 'pdf' ? 'Creating PDF…' : 'Save as PDF'} icon="document-outline" loading={busy === 'pdf'} disabled={Boolean(busy)} onPress={savePdf} />
              <Button label={busy === 'print' ? 'Opening…' : 'Print'} icon="print-outline" variant="secondary" loading={busy === 'print'} disabled={Boolean(busy)} onPress={print} />
            </View>
            <TText style={styles.note}>A4, ready to print at home or at a print shop.</TText>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: PAPER.page },
  bar: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 18, paddingBottom: 10 },
  barButton: { width: 36, height: 36, borderRadius: 12, borderWidth: 1, borderColor: PAPER.line, alignItems: 'center', justifyContent: 'center' },
  barTitle: { flex: 1, textAlign: 'center', fontFamily: TMA.fonts.headingHeavy, fontSize: 17, lineHeight: 21, color: PAPER.ink },
  content: { paddingHorizontal: 18 },
  years: { marginBottom: 16 },
  preview: { alignItems: 'center', marginTop: 8, marginBottom: 20, ...TMA.shadow.card },
  coverYear: { fontFamily: TMA.fonts.headingBold, fontSize: 30, lineHeight: 38, letterSpacing: 4, color: COVER.gold },
  lead: { fontSize: 14, lineHeight: 21, color: PAPER.ink, textAlign: 'center' },
  stats: { flexDirection: 'row', gap: 8, marginVertical: 20 },
  stat: { flex: 1, alignItems: 'center', paddingVertical: 12, borderRadius: 12, borderWidth: 1, borderColor: PAPER.line, backgroundColor: '#fbf6e9' },
  statValue: { fontFamily: TMA.fonts.headingHeavy, fontSize: 22, lineHeight: 28, color: PAPER.ink },
  statLabel: { fontFamily: TMA.fonts.headingBold, fontSize: 8, lineHeight: 10, letterSpacing: 1.2, color: PAPER.muted, marginTop: 2 },
  eyebrow: { fontFamily: TMA.fonts.headingHeavy, fontSize: 9, lineHeight: 11, letterSpacing: 2, color: PAPER.muted },
  bleed: { marginHorizontal: -18 },
  strip: { paddingHorizontal: 18, paddingVertical: 12, gap: 10, alignItems: 'center' },
  actions: { gap: 10, marginTop: 14 },
  note: { marginTop: 10, fontSize: 11.5, lineHeight: 14, color: PAPER.muted, textAlign: 'center' },
  empty: { marginTop: 40, alignItems: 'center', gap: 8, paddingHorizontal: 24 },
  emptyTitle: { fontFamily: TMA.fonts.headingHeavy, fontSize: 19, lineHeight: 24, color: PAPER.ink },
  emptyBody: { fontSize: 13, lineHeight: 19, color: PAPER.muted, textAlign: 'center' },
});
