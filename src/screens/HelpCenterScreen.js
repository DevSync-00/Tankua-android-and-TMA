import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SubHeader, createTmaStyles } from '../components/tma';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SPACING, BORDER_RADIUS, SHADOWS } from '../config/theme';

const HelpCenterScreen = ({ navigation }) => {
  const [expandedSection, setExpandedSection] = useState(null);

  const faqSections = [
    {
      id: 'booking',
      title: 'Booking & Trips',
      icon: 'calendar-outline',
      questions: [
        {
          q: 'How do I book a trip?',
          a: 'Open a place, tap Book trip, then choose a departure, a pickup point and your seats. After you pay, your ticket with its QR code is in the Trips tab.',
        },
        {
          q: 'Can I cancel my booking?',
          a: 'Yes. Open the booking in the Trips tab and choose Cancel. The app shows what you get back before you confirm. If the operator set a cancellation policy, it shows on the departure when you book.',
        },
        {
          q: 'What happens if I miss my trip?',
          a: 'Contact support as soon as you can. Whether you get money back depends on the trip\'s cancellation policy.',
        },
      ],
    },
    {
      id: 'payment',
      title: 'Payment & Refunds',
      icon: 'card-outline',
      questions: [
        {
          q: 'What payment methods are accepted?',
          a: 'Payments go through Chapa. The checkout shows the options open to you, such as telebirr and bank cards.',
        },
        {
          q: 'How do I get a refund?',
          a: 'When a cancellation qualifies for a refund, the booking moves to Cancelled in the Trips tab and shows the refund status.',
        },
        {
          q: 'When will I receive my refund?',
          a: 'Refunds go back to the method you paid with. How long it takes depends on your bank or wallet. Contact support if one seems stuck.',
        },
      ],
    },
    {
      id: 'account',
      title: 'Account & Profile',
      icon: 'person-outline',
      questions: [
        {
          q: 'How do I update my profile?',
          a: 'Go to Profile, then Personal details, to update your name and emergency contact.',
        },
        {
          q: 'How do I change my phone number?',
          a: 'If you signed in with Telegram, your phone number comes from Telegram and can\'t be changed in the app. Contact support if it is wrong.',
        },
      ],
    },
    {
      id: 'support',
      title: 'Support & Contact',
      icon: 'help-circle-outline',
      questions: [
        {
          q: 'How do I contact support?',
          a: 'Email support@tankua.et. Include your booking details if your question is about a trip.',
        },
        {
          q: 'What are your support hours?',
          a: 'We reply by email as soon as we can.',
        },
      ],
    },
  ];

  const toggleSection = (sectionId) => {
    setExpandedSection(expandedSection === sectionId ? null : sectionId);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <SubHeader title="Help center" onBack={() => navigation.goBack()} />

      <ScrollView 
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.introCard}>
          <Ionicons name="help-circle" size={48} color={COLORS.primary} />
          <Text style={styles.introTitle}>How can we help you?</Text>
          <Text style={styles.introText}>
            Find answers to common questions or contact our support team
          </Text>
        </View>

        {faqSections.map((section) => (
          <View key={section.id} style={styles.section}>
            <TouchableOpacity
              style={styles.sectionHeader}
              onPress={() => toggleSection(section.id)}
              activeOpacity={0.7}
            >
              <View style={styles.sectionHeaderLeft}>
                <View style={styles.sectionIcon}>
                  <Ionicons name={section.icon} size={24} color={COLORS.primary} />
                </View>
                <Text style={styles.sectionTitle}>{section.title}</Text>
              </View>
              <Ionicons
                name={expandedSection === section.id ? 'chevron-up' : 'chevron-down'}
                size={24}
                color={COLORS.gray}
              />
            </TouchableOpacity>

            {expandedSection === section.id && (
              <View style={styles.questionsContainer}>
                {section.questions.map((item, index) => (
                  <View key={index} style={styles.questionItem}>
                    <Text style={styles.question}>{item.q}</Text>
                    <Text style={styles.answer}>{item.a}</Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        ))}

        <View style={styles.contactCard}>
          <Ionicons name="mail-outline" size={32} color={COLORS.primary} />
          <Text style={styles.contactTitle}>Still need help?</Text>
          <Text style={styles.contactText}>
            Email support@tankua.et
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = createTmaStyles({
  container: {
    flex: 1,
    backgroundColor: COLORS.backgroundSecondary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  backButton: {
    padding: SPACING.xs,
  },
  title: {
    fontSize: FONTS.sizes.xl,
    fontWeight: FONTS.weights.bold,
    color: COLORS.secondary,
  },
  placeholder: {
    width: 40,
  },
  content: {
    padding: SPACING.md,
    paddingBottom: SPACING.xl + SPACING.xxl,
  },
  introCard: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.xl,
    alignItems: 'center',
    marginBottom: SPACING.lg,
    ...SHADOWS.medium,
  },
  introTitle: {
    fontSize: FONTS.sizes.xl,
    fontWeight: FONTS.weights.bold,
    color: COLORS.secondary,
    marginTop: SPACING.md,
    marginBottom: SPACING.sm,
  },
  introText: {
    fontSize: FONTS.sizes.md,
    color: COLORS.gray,
    textAlign: 'center',
  },
  section: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: SPACING.md,
    overflow: 'hidden',
    ...SHADOWS.small,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SPACING.md,
  },
  sectionHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  sectionIcon: {
    width: 40,
    height: 40,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: `${COLORS.primary}15`,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  sectionTitle: {
    fontSize: FONTS.sizes.md,
    fontWeight: FONTS.weights.bold,
    color: COLORS.secondary,
  },
  questionsContainer: {
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.md,
  },
  questionItem: {
    paddingVertical: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
  question: {
    fontSize: FONTS.sizes.md,
    fontWeight: FONTS.weights.semibold,
    color: COLORS.secondary,
    marginBottom: SPACING.sm,
  },
  answer: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.gray,
    lineHeight: 20,
  },
  contactCard: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.xl,
    alignItems: 'center',
    marginTop: SPACING.md,
    ...SHADOWS.medium,
  },
  contactTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: FONTS.weights.bold,
    color: COLORS.secondary,
    marginTop: SPACING.md,
    marginBottom: SPACING.sm,
  },
  contactText: {
    fontSize: FONTS.sizes.md,
    color: COLORS.gray,
    textAlign: 'center',
  },
});

export default HelpCenterScreen;
