import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type TextStyle, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { radius, space, type } from '../theme/tokens';
import { useTheme } from '../theme/useTheme';

export type IconName = React.ComponentProps<typeof Ionicons>['name'];
type Variant = keyof typeof type;

export function Txt({ v = 'body', color, style, children, ...rest }: { v?: Variant; color?: string; style?: TextStyle | TextStyle[]; children: React.ReactNode; numberOfLines?: number; accessibilityRole?: 'header' }) {
  const t = useTheme();
  const base = type[v];
  return (
    <Text {...rest} style={[base, { color: color ?? t.text, fontSize: base.fontSize * (v === 'hero' ? 1 : t.scale) }, style]}>
      {children}
    </Text>
  );
}

export function Card({ children, style, soft }: { children: React.ReactNode; style?: ViewStyle | ViewStyle[]; soft?: boolean }) {
  const t = useTheme();
  return (
    <View
      style={[
        { backgroundColor: soft ? t.surfaceSoft : t.surface, borderRadius: radius.lg, padding: space.lg, gap: space.sm, shadowColor: '#1E40AF', shadowOpacity: t.mode === 'light' ? 0.1 : 0, shadowRadius: 18, shadowOffset: { width: 0, height: 8 } },
        t.mode === 'dark' && { borderWidth: 1, borderColor: t.border },
        style,
      ]}>
      {children}
    </View>
  );
}

type BtnKind = 'primary' | 'success' | 'white' | 'outline' | 'danger' | 'ghost';
export function Btn({ label, onPress, kind = 'primary', icon, big, style, a11y }: { label: string; onPress: () => void; kind?: BtnKind; icon?: IconName; big?: boolean; style?: ViewStyle; a11y?: string }) {
  const t = useTheme();
  const map: Record<BtnKind, { bg: string; fg: string; border?: string }> = {
    primary: { bg: t.primary, fg: '#fff' },
    success: { bg: t.success, fg: '#fff' },
    white: { bg: '#fff', fg: '#0F172A' },
    outline: { bg: 'transparent', fg: t.text, border: t.border },
    danger: { bg: 'transparent', fg: t.mode === 'dark' ? '#FCA5A5' : t.danger, border: t.mode === 'dark' ? '#FCA5A5' : t.danger },
    ghost: { bg: 'transparent', fg: t.primary },
  };
  const c = map[kind];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={a11y ?? label}
      onPress={onPress}
      style={({ pressed }) => [
        { minHeight: big ? 64 : 56, borderRadius: radius.md + 2, backgroundColor: c.bg, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingHorizontal: space.lg, opacity: pressed ? 0.85 : 1 },
        c.border ? { borderWidth: 2, borderColor: c.border } : null,
        style,
      ]}>
      {icon ? <Ionicons name={icon} size={big ? 26 : 22} color={c.fg} /> : null}
      <Text style={{ color: c.fg, fontSize: (big ? 20 : 17) * t.scale, fontWeight: '700' }}>{label}</Text>
    </Pressable>
  );
}

export function IconCircle({ name, color, bg, size = 46 }: { name: IconName; color: string; bg: string; size?: number }) {
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>
      <Ionicons name={name} size={size * 0.48} color={color} />
    </View>
  );
}

export function Screen({ children, bg, scroll = true, padTop = true }: { children: React.ReactNode; bg?: string; scroll?: boolean; padTop?: boolean }) {
  const t = useTheme();
  const inner = <View style={{ padding: space.xl, paddingTop: padTop ? space.sm : 0, gap: space.lg, paddingBottom: 120 }}>{children}</View>;
  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: bg ?? t.bg }}>
      {scroll ? <ScrollView contentInsetAdjustmentBehavior="never">{inner}</ScrollView> : inner}
    </SafeAreaView>
  );
}

export function Back({ label = 'Voltar', color }: { label?: string; color?: string }) {
  const t = useTheme();
  const c = color ?? t.primary;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} style={{ flexDirection: 'row', alignItems: 'center', minHeight: 44, alignSelf: 'flex-start' }}>
      <Ionicons name="chevron-back" size={22} color={c} />
      <Text style={{ color: c, fontSize: 17 * t.scale, fontWeight: '600' }}>{label}</Text>
    </Pressable>
  );
}

export function Cap({ children, color }: { children: React.ReactNode; color?: string }) {
  const t = useTheme();
  return (
    <Txt v="cap" color={color ?? t.muted} style={{ textTransform: 'uppercase' }}>
      {children}
    </Txt>
  );
}

export function Row({ children, style, gap = space.md }: { children: React.ReactNode; style?: ViewStyle | ViewStyle[]; gap?: number }) {
  return <View style={[{ flexDirection: 'row', alignItems: 'center', gap }, style]}>{children}</View>;
}

export function Divider() {
  const t = useTheme();
  return <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: t.border }} />;
}

export function Pill({ label, bg, fg, icon }: { label: string; bg: string; fg: string; icon?: IconName }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: bg, paddingHorizontal: 10, paddingVertical: 5, borderRadius: radius.pill, alignSelf: 'flex-start' }}>
      {icon ? <Ionicons name={icon} size={13} color={fg} /> : null}
      <Text style={{ color: fg, fontSize: 12, fontWeight: '800', letterSpacing: 0.6 }}>{label}</Text>
    </View>
  );
}
