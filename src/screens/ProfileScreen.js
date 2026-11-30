import React from 'react';
import { View, StyleSheet, Pressable, Image, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path } from 'react-native-svg';
import { Page, TText, TMA } from '../components/tma';
import { useAuth } from '../contexts/AuthContext';
import { useFeedback } from '../contexts/FeedbackContext';
import GoogleIcon from '../components/auth/GoogleIcon';
import PassportCover from '../components/passport/PassportCover';
import usePassport from '../passport/usePassport';
import { COVER } from '../passport/art';

const TelegramIcon = ({ size = 12, color = '#1a85c0' }) => (
  <Svg width={size} height={size} viewBox="0 0 640 640">
    <Path
      d="M320 72C183 72 72 183 72 320C72 457 183 568 320 568C457 568 568 457 568 320C568 183 457 72 320 72zM435 240.7C431.3 279.9 415.1 375.1 406.9 419C403.4 437.6 396.6 443.8 390 444.4C375.6 445.7 364.7 434.9 350.7 425.7C328.9 411.4 316.5 402.5 295.4 388.5C270.9 372.4 286.8 363.5 300.7 349C304.4 345.2 367.8 287.5 369 282.3C369.2 281.6 369.3 279.2 367.8 277.9C366.3 276.6 364.2 277.1 362.7 277.4C360.5 277.9 325.6 300.9 258.1 346.5C248.2 353.3 239.2 356.6 231.2 356.4C222.3 356.2 205.3 351.4 192.6 347.3C177.1 342.3 164.7 339.6 165.8 331C166.4 326.5 172.5 322 184.2 317.3C256.5 285.8 304.7 265 328.8 255C397.7 226.4 412 221.4 421.3 221.2C423.4 221.2 427.9 221.7 430.9 224.1C432.9 225.8 434.1 228.2 434.4 230.8C434.9 234 435 237.3 434.8 240.6z"
      fill={color}
    />
  </Svg>
);

// ─── Menu section definition ─────────────────────────────────────────────────

const MENU_SECTIONS = [
  {
    title: 'Account',
    items: [
      {
        id: 'account',
        icon: 'person-outline',
        label: 'My Account',
        sublabel: 'Edit your personal details',
        screen: 'MyAccount',
      },
      {
        id: 'saved',
        icon: 'heart-outline',
        label: 'Saved Destinations',
        sublabel: 'Your bookmarked places',
        screen: 'SavedDestinations',
      },
    ],
  },
  {
    title: 'Travel',
    items: [
      {
        id: 'suggest',
        icon: 'map-outline',
        label: 'Suggest a Trip',
        sublabel: 'Recommend a new route',
        screen: 'SuggestRoute',
      },
      {
        id: 'friends',
        icon: 'people-outline',
        label: 'Close Friends',
        sublabel: 'Travel with your circle',
        screen: 'CloseFriends',
      },
      {
        id: 'refer',
        icon: 'share-social-outline',
        label: 'Refer a Friend',
        sublabel: 'Invite friends and earn rewards',
        screen: 'ReferFriend',
      },
    ],
  },
  {
    title: 'Perks',
    items: [
      {
        id: 'rewards',
        icon: 'gift-outline',
        label: 'Rewards',
        sublabel: 'Your points and benefits',
        screen: 'Rewards',
      },
      {
        id: 'coupons',
        icon: 'pricetag-outline',
        label: 'Coupons',
        sublabel: 'Discounts and promo codes',
        screen: 'Coupons',
      },
      {
        id: 'payment',
        icon: 'card-outline',
        label: 'Payment Methods',
        sublabel: 'Manage your payment options',
        screen: 'PaymentMethods',
      },
    ],
  },
  {
    title: 'Support',
    items: [
      {
        id: 'notifications',
        icon: 'notifications-outline',
        label: 'Notifications',
        sublabel: 'See your activity',
        screen: 'Notifications',
      },
      {
        id: 'notificationSettings',
        icon: 'settings-outline',
        label: 'Notification Settings',
        sublabel: 'Manage push preferences',
        screen: 'NotificationPreferences',
      },
      {
        id: 'help',
        icon: 'help-circle-outline',
        label: 'Help Center',
        sublabel: 'FAQs and support',
        screen: 'HelpCenter',
      },
    ],
  },
];

/// ─── Sub-components (Mini App ProfileView) ────────────────────────────────────

const Avatar = ({ user }) => {
  const photoUrl = user?.profile_photo_url || user?.telegram_photo_url || user?.photo_url;
  const initials = (user?.name || 'T').split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  if (photoUrl) return <Image source={{ uri: photoUrl }} style={styles.avatar} resizeMode="cover" />;
  return (
    <LinearGradient colors={[C.gold, '#e49b00']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.avatar}>
      <TText style={styles.avatarInitials}>{initials}</TText>
    </LinearGradient>
  );
};

const PassportBanner = ({ onPress }) => {
  const { width } = useWindowDimensions();
  const { passport } = usePassport();
  const stamps = passport?.stamps?.length || 0;
  const cards = passport?.cards?.length || 0;
  const title = stamps ? `${stamps} ${stamps === 1 ? 'stamp' : 'stamps'} collected` : 'Ready for its first stamp';
  const subtitle = cards ? `${cards} ${cards === 1 ? 'card' : 'cards'} · your travel yearbook` : 'Collect a card for every trip';
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.passport, pressed && styles.rowPressed]}
      accessibilityRole="button" accessibilityLabel={`Travel passport. ${title}. ${subtitle}`}>
      <PassportCover compact width={width - 36} height={92} name={title} subtitle={subtitle}>
        <Ionicons name="chevron-forward" size={18} color={COVER.gold} />
      </PassportCover>
    </Pressable>
  );
};

const MenuRow = ({ item, onPress, isLast }) => (
  <Pressable style={({ pressed }) => [styles.row, !isLast && styles.rowBorder, pressed && styles.rowPressed]} onPress={onPress} accessibilityRole="button">
    <View style={styles.rowIcon}>
      <Ionicons name={item.icon} size={19} color={C.goldDark} />
    </View>
    <View style={styles.rowText}>
      <TText style={styles.rowLabel}>{item.label}</TText>
      {item.sublabel ? <TText style={styles.rowSub}>{item.sublabel}</TText> : null}
    </View>
    <Ionicons name="chevron-forward" size={16} color="#adb2b9" />
  </Pressable>
);

// ─── Main screen ──────────────────────────────────────────────────────────────

const ProfileScreen = ({ navigation }) => {
  const { user, authProvider, logout } = useAuth();
  const { confirm } = useFeedback();
  const isGoogleUser = authProvider === 'google';

  const handleLogout = () => {
    confirm({
      title: 'Sign Out',
      message: 'Are you sure you want to sign out?',
      confirmText: 'Sign Out',
      cancelText: 'Cancel',
      variant: 'danger',
    }).then((ok) => {
      if (ok) logout();
    });
  };

  const navigate = (screen) => navigation.navigateDeprecated(screen);

  return (
    <Page title="Profile">

      <View style={styles.hero}>
        <Pressable style={styles.heroLeft} onPress={() => navigate('MyAccount')} accessibilityRole="button" accessibilityLabel="Edit your profile">
          <Avatar user={user} />
          <View style={styles.heroText}>
            <TText style={styles.heroName} numberOfLines={1}>{user?.name || 'Traveler'}</TText>
            <TText style={styles.heroSub} numberOfLines={1}>
              {user?.telegram_username ? `@${user.telegram_username}` : user?.email || 'Tap to complete profile'}
            </TText>
            <View style={[styles.badge, isGoogleUser && styles.badgeGoogle]}>
              {isGoogleUser ? <GoogleIcon size={11} /> : <TelegramIcon size={11} color={C.blue} />}
              <TText style={[styles.badgeText, isGoogleUser && styles.badgeTextGoogle]}>{isGoogleUser ? 'Google' : 'Telegram'}</TText>
            </View>
          </View>
        </Pressable>
        <Pressable style={styles.editChip} onPress={() => navigate('MyAccount')} accessibilityRole="button">
          <Ionicons name="pencil" size={12} color={C.goldDark} />
          <TText style={styles.editChipText}>Edit</TText>
        </Pressable>
      </View>

      <PassportBanner onPress={() => navigation.navigate('Passport')} />

      {MENU_SECTIONS.map((section) => (
        <View key={section.title} style={styles.section}>
          <TText style={styles.sectionTitle}>{section.title.toUpperCase()}</TText>
          <View style={styles.sectionCard}>
            {section.items.map((item, idx) => (
              <MenuRow key={item.id} item={item} onPress={() => navigate(item.screen)} isLast={idx === section.items.length - 1} />
            ))}
          </View>
        </View>
      ))}

      <Pressable style={({ pressed }) => [styles.signOut, pressed && styles.rowPressed]} onPress={handleLogout} accessibilityRole="button">
        <Ionicons name="log-out-outline" size={19} color="#ef4444" />
        <TText style={styles.signOutText}>Sign out</TText>
      </Pressable>

      <TText style={styles.version}>Tankua · v1.0</TText>
    </Page>
  );
};

const C = TMA.colors;

const styles = StyleSheet.create({
  pageTitle: { fontFamily: TMA.fonts.headingHeavy, fontSize: 28, color: C.navy, marginBottom: 16 },
  hero: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, padding: 16, marginBottom: 20, borderRadius: 22, backgroundColor: C.white, ...TMA.shadow.card },
  heroLeft: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: 14 },
  avatar: { width: 58, height: 58, borderRadius: 29, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', backgroundColor: C.gold },
  avatarInitials: { fontFamily: TMA.fonts.headingHeavy, fontSize: 20, color: C.white },
  heroText: { flex: 1, minWidth: 0 },
  heroName: { fontFamily: TMA.fonts.headingHeavy, fontSize: 16, color: C.navy, marginBottom: 2 },
  heroSub: { fontSize: 11, color: C.muted, marginBottom: 6 },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start', paddingVertical: 4, paddingHorizontal: 9, borderRadius: 99, backgroundColor: 'rgba(34,158,217,0.1)' },
  badgeGoogle: { backgroundColor: 'rgba(66,133,244,0.1)' },
  badgeText: { fontFamily: TMA.fonts.headingBold, fontSize: 9, color: C.blue },
  badgeTextGoogle: { color: '#3b6fd8' },
  editChip: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: 6, paddingHorizontal: 12, borderRadius: 99, backgroundColor: 'rgba(255,184,0,0.12)' },
  editChipText: { fontFamily: TMA.fonts.headingHeavy, fontSize: 11, color: C.goldDark },
  passport: { borderRadius: 20, ...TMA.shadow.card },
  section: { marginTop: 18 },
  sectionTitle: { fontFamily: TMA.fonts.headingHeavy, fontSize: 9, letterSpacing: 1, color: '#9ba1aa', marginLeft: 4 },
  sectionCard: { marginTop: 8, borderRadius: 18, overflow: 'hidden', backgroundColor: C.white, ...TMA.shadow.soft },
  row: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 16, backgroundColor: C.white },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: C.line },
  rowPressed: { opacity: 0.7 },
  rowIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,184,0,0.12)' },
  rowText: { flex: 1, minWidth: 0, gap: 2 },
  rowLabel: { fontFamily: TMA.fonts.headingBold, fontSize: 13, color: C.navy },
  rowSub: { fontFamily: TMA.fonts.bodyMedium, fontSize: 11, color: C.muted },
  signOut: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 24, padding: 14, borderRadius: 18, borderWidth: 1, borderColor: 'rgba(239,68,68,0.2)', backgroundColor: 'rgba(239,68,68,0.05)' },
  signOutText: { fontFamily: TMA.fonts.headingHeavy, fontSize: 14, color: '#ef4444' },
  version: { textAlign: 'center', color: '#aaa', fontSize: 10, marginTop: 28 },
});

export default ProfileScreen;
