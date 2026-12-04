import React, { createContext, useState, useContext, useCallback } from 'react';
import { supabase } from '../config/supabase';
import { validateProfile, getProfileIncompleteMessage } from '../utils/profileValidation';
import { BOOKING_WITH_TRIP } from '../services/bookingService';
import { calculatePriceWithFees, getTripCurrency } from '../utils/tripCurrency';

const BookingContext = createContext();

export const useBooking = () => {
  const context = useContext(BookingContext);
  if (!context) {
    throw new Error('useBooking must be used within BookingProvider');
  }
  return context;
};

export const BookingProvider = ({ children }) => {
  const [currentBooking, setCurrentBooking] = useState({
    destination: null,
    provider: null,
    trip: null,
    tripType: null,
    date: null,
    pickupStation: null,
    seats: 1,
    passengers: [], // Array of { name, age } for each passenger
    paymentMethod: null,
  });

  const updateBooking = (data) => {
    setCurrentBooking(prev => ({ ...prev, ...data }));
  };

  const resetBooking = () => {
    setCurrentBooking({
      destination: null,
      provider: null,
      trip: null,
      tripType: null,
      date: null,
      pickupStation: null,
      seats: 1,
      passengers: [],
      paymentMethod: null,
    });
  };

  // Helper function to check if a string is a valid UUID
  const isValidUUID = (str) => {
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    return uuidRegex.test(str);
  };

  const createBooking = async (userId, userProfile) => {
    try {
      // Validate user profile before creating booking
      const validation = validateProfile(userProfile);
      if (!validation.isValid) {
        const error = new Error(getProfileIncompleteMessage(validation.missingFields));
        error.code = 'PROFILE_INCOMPLETE';
        error.missingFields = validation.missingFields;
        throw error;
      }

      const price = calculateTotalPrice();
      if (!price) {
        throw new Error("This departure doesn't have a price yet, so it can't be booked. Choose another departure.");
      }

      const destination = currentBooking.destination;
      
      // Validate destination_id - only use if it's a valid UUID
      // If it's mock data with string IDs, set to null
      const destinationId = destination?.id && isValidUUID(String(destination.id))
        ? destination.id
        : null;

      // Validate provider_id - only use if it's a valid UUID
      const providerId = currentBooking.provider?.id && isValidUUID(String(currentBooking.provider.id))
        ? currentBooking.provider.id
        : null;

      // Validate trip_id - use from selected trip if available
      const tripId = currentBooking.trip?.id && isValidUUID(String(currentBooking.trip.id))
        ? currentBooking.trip.id
        : null;

      const destinationName = destination?.name || 'Unknown Destination';

      const booking = {
        user_id: userId,
        trip_id: tripId,
        destination_id: destinationId,
        destination_name: destinationName,
        provider_id: providerId,
        provider_name: currentBooking.provider?.name || null,
        trip_type: currentBooking.tripType || currentBooking.trip?.trip_type,
        date: currentBooking.date || currentBooking.trip?.departure_date || currentBooking.trip?.date,
        pickup_station: currentBooking.pickupStation,
        seats: currentBooking.seats,
        passenger_details: currentBooking.passengers && currentBooking.passengers.length > 0 
          ? currentBooking.passengers 
          : null, // Store passenger details as JSONB
        payment_method: currentBooking.paymentMethod,
        base_price: price.basePrice,
        service_fee: price.serviceFee,
        provider_fee: price.providerFee,
        total_price: price.total,
        currency: getTripCurrency(currentBooking.trip?.currency),
        status: 'confirmed',
        payment_status: 'pending',
        qr_code: generateQRCode(),
        created_at: new Date().toISOString(),
      };

      const { data, error } = await supabase
        .from('bookings')
        .insert([booking])
        .select(BOOKING_WITH_TRIP)
        .single();

      if (error) throw error;

      return data;
    } catch (error) {
      throw error;
    }
  };

  // The operator's price per seat times seats, plus any pickup add-on and fees.
  // Returns null when the trip has no price: the app never fills one in.
  const calculateTotalPrice = () => {
    const currency = getTripCurrency(currentBooking.trip?.currency);
    const basePricePerSeat = Number(currentBooking.trip?.price);
    if (!Number.isFinite(basePricePerSeat) || basePricePerSeat <= 0) return null;

    let basePrice = basePricePerSeat * (currentBooking.seats || 1);
    if (currentBooking.pickupStation?.extraPrice) {
      basePrice += Number(currentBooking.pickupStation.extraPrice);
    }
    return calculatePriceWithFees(basePrice, currency);
  };

  const generateQRCode = () => {
    return `TANKUA-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`.toUpperCase();
  };

  const getUserBookings = useCallback(async (userId) => {
    try {
      const { data, error } = await supabase
        .from('bookings')
        .select(BOOKING_WITH_TRIP)
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) throw error;

      return data || [];
    } catch (error) {
      throw error;
    }
  }, []);

  return (
    <BookingContext.Provider
      value={{
        currentBooking,
        updateBooking,
        resetBooking,
        createBooking,
        calculateTotalPrice,
        getUserBookings,
      }}
    >
      {children}
    </BookingContext.Provider>
  );
};
