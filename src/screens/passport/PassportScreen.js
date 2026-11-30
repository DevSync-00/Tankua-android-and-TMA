import React, { useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator, Animated, Easing, FlatList, Pressable, RefreshControl, ScrollView, StatusBar, StyleSheet, View, useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Path } from 'react-native-svg';
import { TText, TMA, Button } from '../../components/tma';
import PassportCard, { CardFront } from '../../components/passport/PassportCard';
import PassportStamp from '../../components/passport/PassportStamp';
import PassportCover from '../../components/passport/PassportCover';
import EthiopiaMap from '../../components/passport/EthiopiaMap';
import AchievementBadge from '../../components/passport/AchievementBadge';
import usePassport from '../../passport/usePassport';
import { COVER, PAPER, guillochePaths } from '../../passport/art';
import { cardDateRange, formatDay, nextGoal, normalizePassport, passportTimeline, passportYears } from '../../passport/model';

const PAD = 18;

function Section({ eyebrow, title, right, children, style }) {
  return (
    <View style={[styles.section, style]}>
      <View style={styles.sectionHead}>
        <View style={styles.flex}>
          {eyebrow ? <TText style={styles.eyebrow}>{eyebrow}</TText> : null}
          <TText style={styles.sectionTitle} accessibilityRole="header">{title}</TText>
        </View>
        {right}
      </View>
      {children}
    </View>
  );
}

function HolderPage({ passport, width }) {
  const lines = useMemo(() => guillochePaths(300, 60, { lines: 14, waves: 4, amplitude: 0.22 }), []);
  const stats = [
    ['Trips', passport.stats.trips],
    ['Places', passport.stats.places],
    ['Regions', passport.stats.regions],
    ['Days', passport.stats.days_travelled],
  ];
  return (
    <View style={[styles.holder, { width }]}>
      <Svg width={width} height={70} viewBox="0 0 300 60" preserveAspectRatio="none" style={styles.holderGuilloche}>
        {lines.map((d, i) => <Path key={i} d={d} fill="none" stroke={PAPER.line} strokeWidth={0.6} />)}
      </Svg>
      <TText style={styles.eyebrow}>HOLDER</TText>
      <TText style={styles.holderName} numberOfLines={1} adjustsFontSizeToFit>{passport.holder?.name || 'Tankua traveller'}</TText>
      <View style={styles.holderFields}>
        <View style={styles.flex}>
          <TText style={styles.fieldLabel}>PASSPORT NO.</TText>
          <TText style={styles.fieldValue}>{passport.holder?.passport_number || '—'}</TText>
        </View>
        <View style={styles.flex}>
          <TText style={styles.fieldLabel}>TRAVELLING SINCE</TText>
          <TText style={styles.fieldValue}>{formatDay(passport.holder?.member_since) || '—'}</TText>
        </View>
      </View>
      <View style={styles.stats}>
        {stats.map(([label, value]) => (
          <View key={label} style={styles.stat} accessible accessibilityLabel={`${value} ${label}`}>
            <TText style={styles.statValue}>{value}</TText>
            <TText style={styles.statLabel}>{label.toUpperCase()}</TText>
          </View>
        ))}
      </View>
    </View>
  );
}

// The closed cover sits over the holder page; opening swings it away.
function OpeningCover({ width, height, name, onOpened }) {
  const swing = useRef(new Animated.Value(0)).current;
  const open = () => {
    Animated.timing(swing, { toValue: 1, duration: 700, easing: Easing.inOut(Easing.cubic), useNativeDriver: true }).start(onOpened);
  };
  const rotateY = swing.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '-96deg'] });
  const opacity = swing.interpolate({ inputRange: [0, 0.85, 1], outputRange: [1, 1, 0] });
  return (
    <Animated.View style={[StyleSheet.absoluteFill, { opacity, transformOrigin: 'left center', transform: [{ perspective: 1400 }, { rotateY }] }]}>
      <Pressable onPress={open} accessibilityRole="button" accessibilityLabel="Open your travel passport">
        <PassportCover width={width} height={height} name={name}>
          <View style={styles.openHint}>
            <TText style={styles.openHintText}>Tap to open</TText>
          </View>
        </PassportCover>
      </Pressable>
    </Animated.View>
  );
}

function EmptyPassport({ onFindTrip }) {
  return (
    <View style={styles.emptyBox}>
      <TText style={styles.emptyTitle}>Your first stamp is waiting</TText>
      <TText style={styles.emptyBody}>
        Every trip you complete with Tankua adds a collectible card and a stamp to this passport. A card is added once your
        provider marks the trip completed and your paid booking is closed.
      </TText>
      <Button label="Find a trip" icon="compass-outline" onPress={onFindTrip} />
    </View>
  );
}

export default function PassportScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { passport: raw, loading, refreshing, error, refresh } = usePassport();
  const [opened, setOpened] = useState(false);
  const passport = useMemo(() => normalizePassport(raw), [raw]);
  const inner = width - PAD * 2;
  const hasCards = passport.cards.length > 0;
  const goal = nextGoal(passport);
  const timeline = useMemo(() => passportTimeline(passport), [passport]);
  const years = useMemo(() => passportYears(passport), [passport]);
  const latestStamp = [...passport.stamps].sort((a, b) => Date.parse(b.latest_visit) - Date.parse(a.latest_visit))[0];
  const stampSize = Math.floor((inner - 32 - 16) / 3);
  const openCard = (card) => navigation.navigate('PassportCard', { card });

  const header = (
    <View style={[styles.bar, { paddingTop: insets.top + 6 }]}>
      <Pressable onPress={() => navigation.goBack()} style={styles.barButton} accessibilityRole="button" accessibilityLabel="Go back" hitSlop={8}>
        <Ionicons name="arrow-back" size={18} color={PAPER.ink} />
      </Pressable>
      <TText style={styles.barTitle}>Travel passport</TText>
      {hasCards ? (
        <Pressable onPress={() => navigation.navigate('AnnualPassport', { year: years[0] })} style={styles.barButton}
          accessibilityRole="button" accessibilityLabel="Create your annual passport" hitSlop={8}>
          <Ionicons name="book-outline" size={18} color={PAPER.ink} />
        </Pressable>
      ) : <View style={styles.barSpacer} />}
    </View>
  );

  if (loading) {
    return (
      <View style={styles.root}>
        {header}
        <View style={styles.center}><ActivityIndicator color={COVER.goldSoft} /></View>
      </View>
    );
  }

  if (error && !raw) {
    return (
      <View style={styles.root}>
        {header}
        <View style={styles.center}>
          <TText style={styles.emptyTitle}>Your passport could not be opened</TText>
          <TText style={styles.emptyBody}>Check your connection and try again.</TText>
          <Button label="Try again" icon="refresh" onPress={refresh} />
        </View>
      </View>
    );
  }

  const coverHeight = Math.max(Math.round(inner * 0.84), 300);

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={PAPER.page} />
      {header}
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: PAD, paddingBottom: insets.bottom + 40 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={COVER.goldSoft} />}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ height: coverHeight }}>
          <HolderPage passport={passport} width={inner} />
          {!opened ? <OpeningCover width={inner} height={Math.max(coverHeight, 250)} name={passport.holder?.name} onOpened={() => setOpened(true)} /> : null}
        </View>

        {!hasCards ? <EmptyPassport onFindTrip={() => navigation.navigate('MainTabs', { screen: 'Search' })} /> : null}

        {goal ? (
          <View style={styles.goal} accessible accessibilityLabel={`Next milestone: ${goal.title}, ${goal.progress} of ${goal.goal}`}>
            <View style={styles.goalText}>
              <TText style={styles.eyebrow}>NEXT MILESTONE</TText>
              <TText style={styles.goalTitle}>{goal.title}</TText>
              <TText style={styles.goalSub} numberOfLines={2}>{goal.description}</TText>
            </View>
            <TText style={styles.goalCount}>{goal.progress}/{goal.goal}</TText>
            <View style={styles.goalBar}><View style={[styles.goalFill, { width: `${Math.round((goal.progress / goal.goal) * 100)}%` }]} /></View>
          </View>
        ) : null}

        {hasCards ? (
          <Section eyebrow="COLLECTION" title={`${passport.cards.length} ${passport.cards.length === 1 ? 'card' : 'cards'}`}>
            <FlatList
              horizontal
              data={passport.cards}
              keyExtractor={(c) => c.id}
              showsHorizontalScrollIndicator={false}
              style={styles.bleed}
              contentContainerStyle={styles.carousel}
              snapToInterval={196}
              decelerationRate="fast"
              renderItem={({ item }) => <PassportCard card={item} width={180} onPress={() => openCard(item)} />}
            />
          </Section>
        ) : null}

        {hasCards ? (
          <Section eyebrow="VISAS & ENTRIES" title="Stamps">
            <View style={styles.stampPage}>
              <View style={styles.stampGrid}>
                {passport.stamps.map((s) => (
                  <View key={s.stamp_key} style={[styles.stampCell, { width: stampSize }]}>
                    <PassportStamp stamp={s} size={stampSize} />
                    <TText style={styles.stampCaption} numberOfLines={1}>
                      {s.visits > 1 ? `${s.visits} visits` : formatDay(s.first_visit)}
                    </TText>
                  </View>
                ))}
              </View>
              <TText style={styles.pageNumber}>{`${passport.stamps.length} ${passport.stamps.length === 1 ? 'place' : 'places'}`}</TText>
            </View>
          </Section>
        ) : null}

        {hasCards ? (
          <Section eyebrow="WHERE YOU HAVE BEEN" title="Your Ethiopia">
            <View style={styles.mapBox}>
              <EthiopiaMap stamps={passport.stamps} width={inner - 24} highlightKey={latestStamp?.stamp_key} />
            </View>
          </Section>
        ) : null}

        {passport.collections.length ? (
          <Section eyebrow="COLLECTIONS" title="Routes to complete">
            {passport.collections.map((col) => (
              <View key={col.slug} style={styles.collection}>
                <View style={styles.collectionHead}>
                  <TText style={styles.collectionTitle}>{col.title}</TText>
                  <TText style={styles.collectionCount}>{col.collected} of {col.total}</TText>
                </View>
                {col.description ? <TText style={styles.collectionSub}>{col.description}</TText> : null}
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.bleed} contentContainerStyle={styles.miniRow}>
                  {col.places.map((p) => (
                    <View key={p.place_key} style={styles.mini} accessible accessibilityLabel={`${p.title}, ${p.collected ? 'collected' : 'not collected yet'}`}>
                      <CardFront card={{ ...p, title: p.title }} width={74} locked={!p.collected} />
                      <TText style={[styles.miniLabel, !p.collected && styles.miniLabelLocked]} numberOfLines={1}>{p.title}</TText>
                    </View>
                  ))}
                </ScrollView>
              </View>
            ))}
          </Section>
        ) : null}

        {passport.achievements.length ? (
          <Section eyebrow="MILESTONES" title="Achievements">
            <View style={styles.badges}>
              {passport.achievements.map((a) => <AchievementBadge key={a.slug} achievement={a} />)}
            </View>
          </Section>
        ) : null}

        {timeline.length ? (
          <Section eyebrow="JOURNEY LOG" title="Timeline">
            {timeline.map((y) => (
              <View key={y.year} style={styles.year}>
                <TText style={styles.yearLabel}>{y.year}</TText>
                {y.months.map((m) => (
                  <View key={m.month} style={styles.month}>
                    <TText style={styles.monthLabel}>{m.label.toUpperCase()}</TText>
                    {m.cards.map((c) => (
                      <Pressable key={c.id} onPress={() => openCard(c)} style={({ pressed }) => [styles.entry, pressed && styles.pressed]}
                        accessibilityRole="button" accessibilityLabel={`${c.title}, ${cardDateRange(c)}`}>
                        <View style={styles.entryDot} />
                        <View style={styles.flex}>
                          <TText style={styles.entryTitle} numberOfLines={1}>{c.title}</TText>
                          <TText style={styles.entrySub} numberOfLines={1}>{[cardDateRange(c), c.region].filter(Boolean).join(' · ')}</TText>
                        </View>
                        <Ionicons name="chevron-forward" size={15} color={PAPER.muted} />
                      </Pressable>
                    ))}
                  </View>
                ))}
              </View>
            ))}
          </Section>
        ) : null}

        {hasCards ? (
          <Pressable onPress={() => navigation.navigate('AnnualPassport', { year: years[0] })} accessibilityRole="button"
            style={({ pressed }) => [styles.annual, pressed && styles.pressed]}>
            <PassportCover compact width={inner} height={96} name={`Your ${years[0]} passport`} subtitle="A printable yearbook of your trips">
              <Ionicons name="arrow-forward" size={18} color={COVER.gold} />
            </PassportCover>
          </Pressable>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: PAPER.page },
  flex: { flex: 1, minWidth: 0 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 10 },
  bar: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: PAD, paddingBottom: 10, backgroundColor: PAPER.page },
  barSpacer: { width: 36, height: 36 },
  barButton: { width: 36, height: 36, borderRadius: 12, borderWidth: 1, borderColor: PAPER.line, alignItems: 'center', justifyContent: 'center' },
  barTitle: { flex: 1, textAlign: 'center', fontFamily: TMA.fonts.headingHeavy, fontSize: 17, lineHeight: 21, color: PAPER.ink },
  eyebrow: { fontFamily: TMA.fonts.headingHeavy, fontSize: 9, lineHeight: 11, letterSpacing: 2, color: PAPER.muted },
  section: { marginTop: 30 },
  sectionHead: { flexDirection: 'row', alignItems: 'flex-end', marginBottom: 12 },
  sectionTitle: { fontFamily: TMA.fonts.headingHeavy, fontSize: 22, lineHeight: 28, color: PAPER.ink, marginTop: 2 },
  bleed: { marginHorizontal: -PAD },
  carousel: { paddingHorizontal: PAD, paddingVertical: 10, gap: 16 },

  holder: { flex: 1, borderRadius: 16, padding: 20, backgroundColor: '#fbf6e9', borderWidth: 1, borderColor: PAPER.line, overflow: 'hidden' },
  holderGuilloche: { position: 'absolute', top: 0, left: 0 },
  holderName: { fontFamily: TMA.fonts.headingHeavy, fontSize: 28, lineHeight: 35, color: PAPER.ink, marginTop: 4 },
  holderFields: { flexDirection: 'row', gap: 12, marginTop: 14 },
  fieldLabel: { fontFamily: TMA.fonts.headingBold, fontSize: 8.5, lineHeight: 11, letterSpacing: 1.4, color: PAPER.muted },
  fieldValue: { fontFamily: TMA.fonts.headingBold, fontSize: 14, lineHeight: 18, color: PAPER.ink, marginTop: 3 },
  stats: { flexDirection: 'row', gap: 8, marginTop: 'auto', paddingTop: 16 },
  stat: { flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: 12, borderWidth: 1, borderColor: PAPER.line, backgroundColor: 'rgba(255,255,255,0.45)' },
  statValue: { fontFamily: TMA.fonts.headingHeavy, fontSize: 22, lineHeight: 28, color: PAPER.ink },
  statLabel: { fontFamily: TMA.fonts.headingBold, fontSize: 8, lineHeight: 10, letterSpacing: 1.2, color: PAPER.muted, marginTop: 2 },
  openHint: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 99, borderWidth: 1, borderColor: COVER.goldSoft },
  openHintText: { fontFamily: TMA.fonts.headingBold, fontSize: 11, lineHeight: 14, letterSpacing: 1, color: COVER.gold },

  emptyBox: { marginTop: 22, padding: 20, gap: 12, borderRadius: 16, borderWidth: 1, borderStyle: 'dashed', borderColor: PAPER.line, alignItems: 'stretch' },
  emptyTitle: { fontFamily: TMA.fonts.headingHeavy, fontSize: 19, lineHeight: 24, color: PAPER.ink, textAlign: 'center' },
  emptyBody: { fontSize: 13, lineHeight: 19, color: PAPER.muted, textAlign: 'center' },

  goal: { marginTop: 18, padding: 16, borderRadius: 16, backgroundColor: COVER.leather, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' },
  goalText: { flex: 1, minWidth: 0 },
  goalTitle: { fontFamily: TMA.fonts.headingHeavy, fontSize: 16, lineHeight: 20, color: COVER.gold, marginTop: 2 },
  goalSub: { fontSize: 11.5, lineHeight: 14, color: '#c9b78a', marginTop: 2 },
  goalCount: { fontFamily: TMA.fonts.headingHeavy, fontSize: 20, lineHeight: 25, color: COVER.gold, marginLeft: 12 },
  goalBar: { width: '100%', height: 5, borderRadius: 3, backgroundColor: 'rgba(230,184,92,0.2)', marginTop: 12, overflow: 'hidden' },
  goalFill: { height: '100%', backgroundColor: COVER.gold, borderRadius: 3 },

  stampPage: { padding: 16, borderRadius: 16, backgroundColor: '#fbf6e9', borderWidth: 1, borderColor: PAPER.line },
  stampGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  stampCell: { alignItems: 'center', marginBottom: 6 },
  stampCaption: { fontSize: 9.5, lineHeight: 12, color: PAPER.muted, marginTop: 2 },
  pageNumber: { marginTop: 6, textAlign: 'right', fontFamily: TMA.fonts.headingBold, fontSize: 9, lineHeight: 11, letterSpacing: 1.2, color: PAPER.muted },
  mapBox: { padding: 12, borderRadius: 16, backgroundColor: '#fbf6e9', borderWidth: 1, borderColor: PAPER.line, alignItems: 'center' },

  collection: { marginBottom: 18 },
  collectionHead: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
  collectionTitle: { fontFamily: TMA.fonts.headingHeavy, fontSize: 15, lineHeight: 19, color: PAPER.ink },
  collectionCount: { fontFamily: TMA.fonts.headingBold, fontSize: 12, lineHeight: 15, color: COVER.goldSoft },
  collectionSub: { fontSize: 11.5, lineHeight: 14, color: PAPER.muted, marginTop: 2 },
  miniRow: { paddingHorizontal: PAD, paddingVertical: 10, gap: 10 },
  mini: { width: 74, alignItems: 'center' },
  miniLabel: { marginTop: 5, fontFamily: TMA.fonts.headingBold, fontSize: 9.5, lineHeight: 12, color: PAPER.ink },
  miniLabelLocked: { color: PAPER.muted },

  badges: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 18 },

  year: { marginBottom: 8 },
  yearLabel: { fontFamily: TMA.fonts.headingHeavy, fontSize: 26, lineHeight: 33, color: COVER.goldSoft },
  month: { marginTop: 8, paddingLeft: 12, borderLeftWidth: 1, borderLeftColor: PAPER.line },
  monthLabel: { fontFamily: TMA.fonts.headingHeavy, fontSize: 9, lineHeight: 11, letterSpacing: 1.6, color: PAPER.muted, marginBottom: 4 },
  entry: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 9 },
  entryDot: { width: 9, height: 9, borderRadius: 5, backgroundColor: COVER.goldSoft, marginLeft: -17 },
  entryTitle: { fontFamily: TMA.fonts.headingBold, fontSize: 14, lineHeight: 18, color: PAPER.ink },
  entrySub: { fontSize: 11.5, lineHeight: 14, color: PAPER.muted, marginTop: 1 },
  pressed: { opacity: 0.7 },
  annual: { marginTop: 30 },
});
