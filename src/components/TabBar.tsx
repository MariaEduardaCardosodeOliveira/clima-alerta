import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme/useTheme';
import type { IconName } from './ui';

const ICONS: Record<string, { label: string; on: IconName; off: IconName }> = {
  index: { label: 'Início', on: 'home', off: 'home-outline' },
  clima: { label: 'Clima', on: 'partly-sunny', off: 'partly-sunny-outline' },
  familia: { label: 'Família', on: 'people', off: 'people-outline' },
  kit: { label: 'Kit', on: 'briefcase', off: 'briefcase-outline' },
};

// Barra branca arredondada com o botão azul do mapa no meio (como na referência).
export function TabBar({ state, navigateToTab }: BottomTabBarProps) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const routes = state.routes.filter((r) => ICONS[r.name]);
  const left = routes.slice(0, 2);
  const right = routes.slice(2);
  const item = (r: (typeof routes)[number]) => {
    const i = state.routes.indexOf(r);
    const focused = state.index === i;
    const meta = ICONS[r.name];
    const color = focused ? t.primary : t.muted;
    return (
      <Pressable
        key={r.key}
        accessibilityRole="tab"
        accessibilityState={{ selected: focused }}
        accessibilityLabel={meta.label}
        onPress={() => navigateToTab(r.key)}
        style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3, minHeight: 52 }}>
        <Ionicons name={focused ? meta.on : meta.off} size={24} color={color} />
        <Text style={{ fontSize: 11, color, fontWeight: focused ? '700' : '500' }}>{meta.label}</Text>
      </Pressable>
    );
  };
  return (
    <View
      style={{
        position: 'absolute', left: 0, right: 0, bottom: 0,
        flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingTop: 6, paddingBottom: Math.max(insets.bottom, 12),
        backgroundColor: t.surface, borderTopLeftRadius: 30, borderTopRightRadius: 30,
        shadowColor: '#0F1B3D', shadowOpacity: 0.12, shadowRadius: 20, shadowOffset: { width: 0, height: -6 },
      }}>
      {left.map(item)}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Mapa do tempo"
        onPress={() => router.push('/mapa-tempo')}
        style={{ width: 66, height: 66, borderRadius: 33, backgroundColor: t.primary, alignItems: 'center', justifyContent: 'center', marginTop: -30, borderWidth: 5, borderColor: t.surface, shadowColor: t.primary, shadowOpacity: 0.45, shadowRadius: 12, shadowOffset: { width: 0, height: 8 } }}>
        <Ionicons name="layers" size={28} color="#fff" />
      </Pressable>
      {right.map(item)}
    </View>
  );
}
