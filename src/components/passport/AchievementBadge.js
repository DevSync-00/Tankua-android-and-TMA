import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { TText, TMA } from '../tma';
import { COVER, PAPER, paletteFor } from '../../passport/art';
import { formatDay } from '../../passport/model';
import PassportArt from './PassportArt';

// A milestone: a gold seal when earned, a progress ring while it is not.
export default function AchievementBadge({ achievement, size = 64 }) {
  const { earned, progress = 0, goal = 1 } = achievement;
  const r = size / 2 - 3;
  const circumference = 2 * Math.PI * r;
  const share = Math.min(1, goal > 0 ? progress / goal : 0);
  const palette = earned
    ? { ...paletteFor('gold'), accent: COVER.gold, ink: '#f3e2b5', deep: COVER.leatherDeep }
    : { ...paletteFor('gold'), accent: '#b9ad92', ink: '#cfc5ae', deep: '#e7dcc4', base2: '#e7dcc4' };

  return (
    <View style={styles.wrap} accessible accessibilityLabel={`${achievement.title}. ${achievement.description}. ${earned ? `Earned ${formatDay(achievement.earned_at)}` : `${progress} of ${goal}`}`}>
      <View style={{ width: size, height: size }}>
        <View style={[styles.disc, { width: size, height: size, borderRadius: size / 2 }, earned ? styles.discEarned : styles.discOpen]}>
          <PassportArt motif={achievement.motif} palette={palette} size={size * 0.62} />
        </View>
        {!earned ? (
          <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
            <Circle cx={size / 2} cy={size / 2} r={r} stroke={PAPER.line} strokeWidth={3} fill="none" />
            {share > 0 ? (
              <Circle cx={size / 2} cy={size / 2} r={r} stroke={COVER.goldSoft} strokeWidth={3} fill="none"
                strokeDasharray={`${circumference * share} ${circumference}`} strokeLinecap="round"
                rotation={-90} origin={`${size / 2}, ${size / 2}`} />
            ) : null}
          </Svg>
        ) : null}
      </View>
      <TText style={[styles.title, !earned && styles.muted]} numberOfLines={2}>{achievement.title}</TText>
      <TText style={styles.caption} numberOfLines={1}>{earned ? formatDay(achievement.earned_at) : `${progress} of ${goal}`}</TText>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: 96, alignItems: 'center' },
  disc: { alignItems: 'center', justifyContent: 'center' },
  discEarned: { backgroundColor: COVER.leather, borderWidth: 1.5, borderColor: COVER.goldSoft, ...TMA.shadow.soft },
  discOpen: { backgroundColor: '#f1e9d6' },
  title: { marginTop: 8, fontFamily: TMA.fonts.headingBold, fontSize: 11.5, lineHeight: 14, textAlign: 'center', color: PAPER.ink },
  muted: { color: PAPER.muted },
  caption: { marginTop: 2, fontSize: 10, lineHeight: 13, color: PAPER.muted },
});
