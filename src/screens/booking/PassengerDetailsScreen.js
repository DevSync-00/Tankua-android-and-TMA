import React, { useState, useEffect } from 'react';
import { View, StyleSheet, TextInput } from 'react-native';
import { FlowPage, TText, Button, InfoNote, TMA } from '../../components/tma';
import TripStrip from '../../components/booking/TripStrip';
import { useLanguage } from '../../contexts/LanguageContext';
import { useBooking } from '../../contexts/BookingContext';
import { useFeedback } from '../../contexts/FeedbackContext';

const PassengerDetailsScreen = ({ navigation }) => {
  const { t } = useLanguage();
  const { currentBooking, updateBooking } = useBooking();
  const { showToast } = useFeedback();
  const [passengers, setPassengers] = useState([]);
  const [activeField, setActiveField] = useState(null); // tracking focus

  useEffect(() => {
    const seats = currentBooking.seats || 1;
    const initialPassengers = Array.from({ length: seats }, (_, index) => ({
      id: index + 1,
      name: '',
      age: '',
    }));
    setPassengers(initialPassengers);
  }, [currentBooking.seats]);

  const updatePassenger = (index, field, value) => {
    const updated = [...passengers];
    updated[index] = { ...updated[index], [field]: value };
    setPassengers(updated);
  };

  const validatePassengers = () => {
    for (let i = 0; i < passengers.length; i++) {
      const passenger = passengers[i];
      if (!passenger.name || passenger.name.trim() === '') {
        showToast({ type: 'warning', title: 'Missing Information', message: `Please enter the name for passenger ${i + 1}` });
        return false;
      }
      if (!passenger.age || passenger.age.trim() === '') {
        showToast({ type: 'warning', title: 'Missing Information', message: `Please enter the age for passenger ${i + 1}` });
        return false;
      }
      const age = parseInt(passenger.age);
      if (isNaN(age) || age < 1 || age > 120) {
        showToast({ type: 'warning', title: 'Invalid Age', message: `Please enter a valid age (1-120) for passenger ${i + 1}` });
        return false;
      }
    }
    return true;
  };

  const handleContinue = () => {
    if (!validatePassengers()) {
      return;
    }

    updateBooking({ passengers });
    navigation.navigateDeprecated('Payment');
  };

  return (
    <FlowPage
      routeName="PassengerDetails"
      onBack={() => navigation.goBack()}
      title="Who's traveling?"
      subtitle="A full name and age for each seat. They go on your ticket."
      summary={<TripStrip />}
      footer={<Button label={t('continue') || 'Continue'} iconRight="chevron-forward" onPress={handleContinue} />}
    >
      {passengers.map((passenger, index) => (
        <View key={passenger.id} style={styles.card}>
          <View style={styles.cardHead}>
            <View style={[styles.badge, index === 0 && styles.badgePrimary]}>
              <TText style={styles.badgeText}>{index + 1}</TText>
            </View>
            <TText style={styles.cardTitle}>{index === 0 ? 'Primary traveler' : `Traveler ${index + 1}`}</TText>
          </View>
          <View style={styles.row}>
            <View style={styles.nameField}>
              <TText style={styles.label}>Full name</TText>
              <TextInput
                style={[styles.input, activeField === `name-${index}` && styles.inputFocused]}
                placeholder="As on their ID"
                placeholderTextColor={C.muted}
                value={passenger.name}
                onFocus={() => setActiveField(`name-${index}`)}
                onBlur={() => setActiveField(null)}
                onChangeText={(text) => updatePassenger(index, 'name', text)}
                autoCapitalize="words"
                autoComplete={index === 0 ? 'name' : 'off'}
                accessibilityLabel={`Full name, traveler ${index + 1}`}
              />
            </View>
            <View style={styles.ageField}>
              <TText style={styles.label}>Age</TText>
              <TextInput
                style={[styles.input, activeField === `age-${index}` && styles.inputFocused]}
                placeholder="Age"
                placeholderTextColor={C.muted}
                value={passenger.age}
                onFocus={() => setActiveField(`age-${index}`)}
                onBlur={() => setActiveField(null)}
                onChangeText={(text) => updatePassenger(index, 'age', text.replace(/[^0-9]/g, ''))}
                keyboardType="number-pad"
                maxLength={3}
                accessibilityLabel={`Age, traveler ${index + 1}`}
              />
            </View>
          </View>
        </View>
      ))}
      <InfoNote title="Why we ask">Names and ages are used for your ticket and the provider's passenger list.</InfoNote>
    </FlowPage>
  );
};

const C = TMA.colors;

const styles = StyleSheet.create({
  card: { padding: 14, marginBottom: 12, borderWidth: 1.5, borderColor: '#eee9df', borderRadius: 16, backgroundColor: C.white },
  cardHead: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  badge: { width: 26, height: 26, borderRadius: 9, backgroundColor: C.paper, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  badgePrimary: { backgroundColor: C.gold, borderColor: C.gold },
  badgeText: { fontFamily: TMA.fonts.headingHeavy, fontSize: 12, color: C.navy },
  cardTitle: { fontFamily: TMA.fonts.headingHeavy, fontSize: 14, color: C.navy },
  row: { flexDirection: 'row', gap: 10 },
  nameField: { flex: 1, minWidth: 0 },
  ageField: { width: 80 },
  label: { fontFamily: TMA.fonts.bodySemi, fontSize: 13, lineHeight: 17, color: C.muted, marginBottom: 6 },
  input: { borderWidth: 1.5, borderColor: '#eee9df', borderRadius: 12, backgroundColor: C.paper, paddingHorizontal: 12, paddingVertical: 11, fontFamily: TMA.fonts.body, fontSize: 14, color: C.navy },
  inputFocused: { borderColor: C.gold, backgroundColor: C.white },
});

export default PassengerDetailsScreen;
