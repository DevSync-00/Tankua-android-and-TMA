import React, { useEffect, useState } from 'react';
import { ScrollView, Share, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { SubHeader, TText, Button, TMA } from '../components/tma';
import { supabase } from '../config/supabase';
import { useAuth } from '../contexts/AuthContext';

const C = TMA.colors;
const DOWNLOAD_URL = 'https://www.tankua.co/download';

// Invite a friend. Shows the traveller's real invite code (users.referral_code, the same
// one the Telegram Mini App shows) and shares a download link. Nothing redeems invite
// codes yet, so this screen promises no rewards and shows no made-up counts.
export default function ReferFriendScreen({ navigation }) {
  const { user } = useAuth();
  const [code, setCode] = useState(user?.referral_code || null);

  useEffect(() => {
    if (!user?.id || code) return;
    supabase.from('users').select('referral_code').eq('id', user.id).maybeSingle()
      .then(({ data }) => { if (data?.referral_code) setCode(data.referral_code); })
      .catch(() => {});
  }, [user?.id, code]);

  const share = () => Share.share({
    message: `I'm finding trips around Ethiopia with Tankua. Get the app: ${DOWNLOAD_URL}${code ? `\nMy invite code: ${code}` : ''}`,
  }).catch(() => {});

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <SubHeader title="Invite a friend" onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <View style={styles.heroIcon}>
            <Ionicons name="paper-plane-outline" size={30} color={C.goldDark} />
          </View>
          <TText style={styles.heroTitle}>Travel with friends</TText>
          <TText style={styles.heroText}>Send a friend the app. Group trips fill faster, and planned departures open once enough seats are pledged.</TText>
        </View>

        {code ? (
          <View style={styles.codeCard}>
            <TText style={styles.codeLabel}>Your invite code</TText>
            <TText style={styles.code} selectable accessibilityLabel={`Your invite code ${code.split('').join(' ')}`}>{code}</TText>
            <TText style={styles.codeHint}>Press and hold to copy it.</TText>
          </View>
        ) : null}
      </ScrollView>
      <View style={styles.footer}>
        <Button label="Share the app" icon="share-social-outline" onPress={share} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.paper },
  content: { padding: 18, gap: 14 },
  hero: { alignItems: 'center', padding: 24, borderRadius: 20, borderCurve: 'continuous', backgroundColor: C.white, ...TMA.shadow.soft },
  heroIcon: { width: 64, height: 64, borderRadius: 32, backgroundColor: 'rgba(255,184,0,0.14)', alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  heroTitle: { fontFamily: TMA.fonts.headingHeavy, fontSize: 22, lineHeight: 28, color: C.navy, marginBottom: 6 },
  heroText: { fontSize: 15, lineHeight: 21, color: C.muted, textAlign: 'center' },
  codeCard: { padding: 18, borderRadius: 20, borderCurve: 'continuous', backgroundColor: C.white, alignItems: 'center', ...TMA.shadow.soft },
  codeLabel: { fontFamily: TMA.fonts.bodySemi, fontSize: 13, lineHeight: 17, color: C.muted },
  code: { fontFamily: TMA.fonts.headingHeavy, fontSize: 24, lineHeight: 30, letterSpacing: 2, color: C.navy, marginTop: 6 },
  codeHint: { fontSize: 12, lineHeight: 16, color: C.muted, marginTop: 4 },
  footer: { paddingHorizontal: 18, paddingTop: 12, paddingBottom: 14, backgroundColor: C.paper, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.line },
});
