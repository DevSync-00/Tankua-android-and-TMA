import 'react-native-url-polyfill/auto';
import React, { useEffect, useRef } from 'react';
import { View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider, useAuth } from './src/contexts/AuthContext';
import { LanguageProvider } from './src/contexts/LanguageContext';
import { BookingProvider } from './src/contexts/BookingContext';
import { FeedbackProvider } from './src/contexts/FeedbackContext';
import AppNavigator from './src/navigation/AppNavigator';
import ErrorBoundary from './src/components/ErrorBoundary';
import { addNotificationReceivedListener, addNotificationResponseListener, getLastNotificationResponse, setBadgeCount } from './src/services/notifications';
import { openNotification } from './src/services/openNotification';
import { navigationRef } from './src/navigation/navigationRef';
import { supabase } from './src/config/supabase';
import { configureGoogleSignIn } from './src/services/googleAuth';
import * as SplashScreen from 'expo-splash-screen';
import {
  useFonts,
  DMSans_400Regular,
  DMSans_500Medium,
  DMSans_600SemiBold,
  DMSans_700Bold,
} from '@expo-google-fonts/dm-sans';
import {
  Manrope_500Medium,
  Manrope_600SemiBold,
  Manrope_700Bold,
  Manrope_800ExtraBold,
} from '@expo-google-fonts/manrope';
import { fontsReady } from './src/components/tma/fontGate';

SplashScreen.preventAutoHideAsync().catch(() => {});

configureGoogleSignIn();

// Component to handle notification listeners
function NotificationHandler({ children }) {
  const { user } = useAuth();
  const notificationListener = useRef(null);
  const responseListener = useRef(null);

  useEffect(() => {
    // Set up notification received listener (when app is in foreground)
    notificationListener.current = addNotificationReceivedListener(notification => {
      console.log('Notification received:', notification);
      // Update badge count
      updateBadgeCount();
    });

    // Set up notification response listener (when user taps notification)
    responseListener.current = addNotificationResponseListener(response => {
      console.log('Notification tapped:', response);
      const data = response.notification.request.content.data;
      // Trip notifications (goal reached, payment open, trip open) open their screen.
      openNotification(navigationRef, data).catch((error) => console.error('Error opening notification:', error));
    });

    // The tap that launched the app from a closed state.
    getLastNotificationResponse()
      .then((response) => {
        if (response) openNotification(navigationRef, response.notification.request.content.data);
      })
      .catch(() => {});

    // Update badge count on mount
    updateBadgeCount();

    // Set up interval to update badge count periodically
    const interval = setInterval(updateBadgeCount, 60000); // Every minute

    return () => {
      if (notificationListener.current) {
        notificationListener.current.remove();
      }
      if (responseListener.current) {
        responseListener.current.remove();
      }
      clearInterval(interval);
    };
  }, [user]);

  const updateBadgeCount = async () => {
    if (!user?.id) {
      await setBadgeCount(0);
      return;
    }

    try {
      const { count } = await supabase
        .from('notifications')
        .select('id', { count: 'exact', head: true })
        .eq('recipient_type', 'user')
        .eq('recipient_id', user.id)
        .eq('is_read', false);

      await setBadgeCount(count || 0);
    } catch (error) {
      console.error('Error updating badge count:', error);
    }
  };

  return children;
}

export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    DMSans_400Regular,
    DMSans_500Medium,
    DMSans_600SemiBold,
    DMSans_700Bold,
    Manrope_500Medium,
    Manrope_600SemiBold,
    Manrope_700Bold,
    Manrope_800ExtraBold,
  });
  const ready = fontsReady(fontsLoaded, fontError);

  useEffect(() => {
    if (fontError) console.warn('[App] Mini App fonts failed to load; using the system font.', fontError);
    if (ready) SplashScreen.hideAsync().catch(() => {});
  }, [ready, fontError]);

  if (!ready) return null;

  return (
    <ErrorBoundary>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <SafeAreaProvider>
          <LanguageProvider>
            <AuthProvider>
              <FeedbackProvider>
                <NotificationHandler>
                  <BookingProvider>
                    <View style={{ flex: 1, backgroundColor: '#FFF8E6' }}>
                      {/* navigationInChildEnabled keeps React Navigation 6's behavior of
                          navigate() reaching screens inside nested navigators. */}
                      <NavigationContainer
                        ref={navigationRef}
                        navigationInChildEnabled
                        theme={{
                          dark: false,
                          fonts: DefaultTheme.fonts,
                          colors: {
                            primary: '#FFB800',
                            background: '#FFF8E6',
                            card: '#FFFFFF',
                            text: '#1A1A2E',
                            border: '#E5E7EB',
                            notification: '#FFB800',
                          },
                        }}
                      >
                        <StatusBar style="dark" />
                        <AppNavigator />
                      </NavigationContainer>
                    </View>
                  </BookingProvider>
                </NotificationHandler>
              </FeedbackProvider>
            </AuthProvider>
          </LanguageProvider>
        </SafeAreaProvider>
      </GestureHandlerRootView>
    </ErrorBoundary>
  );
}
