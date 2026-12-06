import React, { useEffect } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { useFonts } from 'expo-font';
import { BarlowCondensed_600SemiBold } from '@expo-google-fonts/barlow-condensed/600SemiBold';
import { BarlowCondensed_700Bold } from '@expo-google-fonts/barlow-condensed/700Bold';
import { BarlowCondensed_800ExtraBold } from '@expo-google-fonts/barlow-condensed/800ExtraBold';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Stack } from 'expo-router/js-stack';
import { CardStyleInterpolators, TransitionPresets } from 'expo-router/js-stack';
import { C } from '@/theme';
import { GlobalOverlays } from '@/components/GlobalOverlays';
import { registerServiceWorker } from '@/platform/serviceWorker';
import { TourOverlay } from '@/components/Tour';
import { InstallPopup } from '@/components/InstallPopup';
import '@/platform/install';

SplashScreen.preventAutoHideAsync().catch(() => {});
registerServiceWorker();

/**
 * One JavaScript stack for every platform, so the web link gets the same
 * slide-in pages and swipe-back gesture as the installed app.
 */
export default function RootLayout() {
  const [loaded] = useFonts({ BarlowCondensed_600SemiBold, BarlowCondensed_700Bold, BarlowCondensed_800ExtraBold });

  useEffect(() => {
    if (loaded) SplashScreen.hideAsync().catch(() => {});
  }, [loaded]);

  if (!loaded) return <View style={{ flex: 1, backgroundColor: C.oliveDeep }} />;

  const modal = { ...TransitionPresets.ModalSlideFromBottomIOS, gestureEnabled: true, gestureDirection: 'vertical' as const };
  const fade = { cardStyleInterpolator: CardStyleInterpolators.forFadeFromCenter, gestureEnabled: false };

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <View style={styles.outer}>
          <View style={styles.device}>
            <StatusBar style="dark" />
            <Stack
              screenOptions={{
                headerShown: false,
                gestureEnabled: true,
                gestureResponseDistance: 60,
                cardStyleInterpolator: CardStyleInterpolators.forHorizontalIOS,
                // flex: 1 keeps every page its own scroller. Without it, the stack lets a full-screen
                // phone page grow to its content and expects the browser to scroll, which the
                // fixed app shell (scripts/postexport-web.mjs) does not do.
                cardStyle: { backgroundColor: C.bg, flex: 1, overflow: 'hidden' },
                animation: 'slide_from_right',
              }}
            >
              <Stack.Screen name="index" options={fade} />
              <Stack.Screen name="onboarding" options={fade} />
              <Stack.Screen name="(tabs)" options={fade} />
              <Stack.Screen name="duel/matchmaking" options={modal} />
              <Stack.Screen name="duel/match" options={{ ...fade, gestureEnabled: false }} />
              <Stack.Screen name="duel/result" options={{ ...fade, gestureEnabled: false }} />
              <Stack.Screen name="promotion" options={{ ...modal, gestureEnabled: false }} />
              <Stack.Screen name="checkout/[id]" options={modal} />
              <Stack.Screen name="force" options={modal} />
              <Stack.Screen name="exam/[id]" options={{ ...fade, gestureEnabled: false }} />
              <Stack.Screen name="practice/[topic]" options={{ gestureEnabled: false }} />
            </Stack>
            <GlobalOverlays />
            <TourOverlay />
            <InstallPopup />
          </View>
        </View>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  outer: {
    flex: 1,
    backgroundColor: Platform.OS === 'web' ? '#1D2416' : C.bg,
    alignItems: 'center',
  },
  device: {
    flex: 1,
    width: '100%',
    maxWidth: Platform.OS === 'web' ? 460 : undefined,
    backgroundColor: C.bg,
    overflow: 'hidden',
    ...(Platform.OS === 'web' ? ({ boxShadow: '0 0 80px rgba(0,0,0,0.45)' } as object) : null),
  },
});
