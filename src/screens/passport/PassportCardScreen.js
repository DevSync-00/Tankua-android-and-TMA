import React, { useRef, useState } from 'react';
import { Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { captureRef } from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import { TText, TMA, Button } from '../../components/tma';
import PassportCard, { CardFront } from '../../components/passport/PassportCard';
import { useFeedback } from '../../contexts/FeedbackContext';
import { PAPER, paletteFor } from '../../passport/art';
import { cardDateRange } from '../../passport/model';

export default function PassportCardScreen({ route, navigation }) {
  const { card } = route.params || {};
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const { showToast } = useFeedback();
  const shareRef = useRef(null);
  const [sharing, setSharing] = useState(false);
  const cardWidth = Math.min(width - 72, (height - insets.top - insets.bottom - 260) / 1.4, 340);
  const palette = paletteFor(card?.palette);

  if (!card) return null;

  const share = async () => {
    try {
      setSharing(true);
      if (!(await Sharing.isAvailableAsync())) throw new Error('Sharing is not supported on this device.');
      const uri = await captureRef(shareRef, { format: 'png', quality: 1, result: 'tmpfile' });
      await Sharing.shareAsync(uri, { mimeType: 'image/png', UTI: 'public.png', dialogTitle: `Share your ${card.title} card` });
    } catch (error) {
      showToast({ type: 'error', title: 'Share failed', message: error.message || 'Could not share this card.' });
    } finally {
      setSharing(false);
    }
  };

  return (
    <View style={[styles.root, { backgroundColor: palette.deep, paddingTop: insets.top + 8, paddingBottom: insets.bottom + 16 }]}>
      <View style={styles.bar}>
        <Pressable onPress={() => navigation.goBack()} style={styles.close} accessibilityRole="button" accessibilityLabel="Close" hitSlop={8}>
          <Ionicons name="close" size={20} color={palette.ink} />
        </Pressable>
      </View>

      <View style={styles.stage}>
        <PassportCard card={card} width={cardWidth} flippable />
        <TText style={[styles.hint, { color: palette.ink }]}>Tap the card to turn it over</TText>
      </View>

      <View style={styles.footer}>
        <TText style={[styles.title, { color: palette.ink }]} numberOfLines={1}>{card.title}</TText>
        <TText style={[styles.sub, { color: palette.ink }]} numberOfLines={1}>{[cardDateRange(card), card.region].filter(Boolean).join(' · ')}</TText>
        <Button label={sharing ? 'Preparing image…' : 'Share card'} icon="share-outline" variant="gold" loading={sharing} onPress={share} />
      </View>

      {/* Off-screen copy of the card front, so sharing works whichever side is up. */}
      <View style={styles.offscreen} pointerEvents="none">
        <View ref={shareRef} collapsable={false} style={[styles.shareFrame, { backgroundColor: PAPER.page }]}>
          <CardFront card={card} width={360} />
          <TText style={styles.shareCaption}>Collected with Tankua · tankua.co</TText>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: 20 },
  bar: { flexDirection: 'row', justifyContent: 'flex-end' },
  close: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.12)' },
  stage: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  hint: { marginTop: 18, fontFamily: TMA.fonts.headingBold, fontSize: 11, lineHeight: 14, letterSpacing: 1, opacity: 0.7 },
  footer: { gap: 6 },
  title: { fontFamily: TMA.fonts.headingHeavy, fontSize: 22, lineHeight: 28, textAlign: 'center' },
  sub: { fontSize: 12.5, lineHeight: 16, textAlign: 'center', opacity: 0.75, marginBottom: 10 },
  offscreen: { position: 'absolute', left: -2000, top: 0 },
  shareFrame: { padding: 28, alignItems: 'center' },
  shareCaption: { marginTop: 16, fontFamily: TMA.fonts.headingBold, fontSize: 13, lineHeight: 16, letterSpacing: 1, color: PAPER.muted },
});
