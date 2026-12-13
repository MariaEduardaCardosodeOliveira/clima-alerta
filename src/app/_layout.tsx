import * as Notifications from 'expo-notifications';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StoreProvider, useStore } from '../state/store';
import { WeatherProvider } from '../state/weather';
import { useTheme } from '../theme/useTheme';

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
});

function Nav() {
  const { state } = useStore();
  const t = useTheme();
  if (!state.pronto) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: t.sky[0] }}>
        <ActivityIndicator color="#fff" />
      </View>
    );
  }
  return (
    <>
      <StatusBar style={t.mode === 'dark' ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: t.bg } }}>
        <Stack.Protected guard={!state.onboarded}>
          <Stack.Screen name="onboarding" />
        </Stack.Protected>
        <Stack.Protected guard={state.onboarded}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="alerta" />
          <Stack.Screen name="mapa-tempo" options={{ presentation: 'fullScreenModal' }} />
          <Stack.Screen name="previsao" />
          <Stack.Screen name="ajuda" />
          <Stack.Screen name="estou-bem" options={{ presentation: 'modal' }} />
          <Stack.Screen name="relatar" />
          <Stack.Screen name="estragos" />
          <Stack.Screen name="depois" />
          <Stack.Screen name="sem-internet" />
          <Stack.Screen name="ajustes" />
        </Stack.Protected>
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <WeatherProvider>
          <Nav />
        </WeatherProvider>
      </StoreProvider>
    </SafeAreaProvider>
  );
}
