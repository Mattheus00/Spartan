import 'react-native-gesture-handler';
import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import {
  useFonts,
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  Inter_800ExtraBold,
} from '@expo-google-fonts/inter';
import {
  BarlowCondensed_600SemiBold,
  BarlowCondensed_700Bold,
  BarlowCondensed_800ExtraBold,
  BarlowCondensed_900Black,
  BarlowCondensed_900Black_Italic,
} from '@expo-google-fonts/barlow-condensed';
import { AppProviders } from '../src/providers/AppProviders';
import { useTheme } from '../src/providers/ThemeProvider';

export { ErrorBoundary } from 'expo-router';

SplashScreen.preventAutoHideAsync().catch(() => undefined);

function RootNavigator() {
  const { colors, mode } = useTheme();

  return (
    <>
      <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
          animation: 'fade',
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(onboarding)" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="challenge/[id]/index" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="challenge/[id]/invite" options={{ animation: 'slide_from_bottom' }} />
        <Stack.Screen name="challenge/[id]/results" options={{ animation: 'fade' }} />
        <Stack.Screen name="challenge/create" options={{ animation: 'slide_from_bottom' }} />
        <Stack.Screen name="feed/index" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="feed/[id]" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="activities/index" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="activity/[id]" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="user/[id]" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="stats/index" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="join/[code]" options={{ animation: 'slide_from_bottom' }} />
        <Stack.Screen name="achievements/index" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="premium/index" options={{ animation: 'slide_from_bottom' }} />
        <Stack.Screen name="premium/manage" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="notifications" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="integrations/index" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="integrations/strava" />
        <Stack.Screen name="integrations/apple-health" />
        <Stack.Screen name="integrations/health-connect" />
        <Stack.Screen name="settings/index" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="settings/profile" />
        <Stack.Screen name="settings/preferences" />
        <Stack.Screen name="settings/privacy" />
        <Stack.Screen name="settings/security" />
        <Stack.Screen name="settings/delete-account" />
        <Stack.Screen name="settings/help" />
        <Stack.Screen name="settings/offline" />
        <Stack.Screen name="friends/index" options={{ animation: 'slide_from_right' }} />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    Inter_800ExtraBold,
    BarlowCondensed_600SemiBold,
    BarlowCondensed_700Bold,
    BarlowCondensed_800ExtraBold,
    BarlowCondensed_900Black,
    BarlowCondensed_900Black_Italic,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync().catch(() => undefined);
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <AppProviders>
      <RootNavigator />
    </AppProviders>
  );
}
