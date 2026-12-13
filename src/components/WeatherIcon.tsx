import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { View } from 'react-native';
import Svg, { Defs, LinearGradient as SvgGrad, Path, Stop } from 'react-native-svg';
import type { Sky } from '../data/weatherCodes';

// Ícone de tempo com volume (3D leve), desenhado com gradientes. Um só estilo no app todo.
export function WeatherIcon({ sky, size = 120 }: { sky: Sky; size?: number }) {
  const s = size / 200;
  const px = (v: number) => v * s;
  const sun = sky === 'sol' || sky === 'sol-nuvem';
  const cloud = sky !== 'sol' && sky !== 'noite';
  const rain = sky === 'chuva' || sky === 'tempestade';
  const bolt = sky === 'tempestade';
  const moon = sky === 'noite';
  const cloudColors = ['#FFFFFF', '#E8EEF8', '#C3D0E6'] as const;
  const blob = (l: number, t: number, w: number) => (
    <LinearGradient key={`${l}-${t}`} colors={cloudColors} start={{ x: 0.2, y: 0.1 }} end={{ x: 0.8, y: 1 }} style={{ position: 'absolute', left: px(l), top: px(t), width: px(w), height: px(w), borderRadius: px(w) / 2 }} />
  );
  return (
    <View style={{ width: size, height: size }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {sun || moon ? (
        <View style={{ position: 'absolute', left: px(sky === 'sol' ? 50 : 92), top: px(sky === 'sol' ? 50 : 6), shadowColor: moon ? '#C7D2FE' : '#FDBA3C', shadowOpacity: 0.9, shadowRadius: px(30), shadowOffset: { width: 0, height: 0 } }}>
          <LinearGradient colors={moon ? ['#F8FAFF', '#C7D2FE'] : ['#FFF3B0', '#FFC93C', '#F59E0B']} start={{ x: 0.2, y: 0.1 }} end={{ x: 0.9, y: 1 }} style={{ width: px(sky === 'sol' ? 100 : 86), height: px(sky === 'sol' ? 100 : 86), borderRadius: px(50) }} />
        </View>
      ) : null}
      {cloud ? (
        <>
          {blob(18, 70, 78)}
          {blob(62, 40, 96)}
          {blob(120, 66, 70)}
          <View style={{ position: 'absolute', left: px(30), top: px(100), shadowColor: '#0F1E50', shadowOpacity: 0.25, shadowRadius: px(16), shadowOffset: { width: 0, height: px(14) } }}>
            <LinearGradient colors={cloudColors} start={{ x: 0.2, y: 0 }} end={{ x: 0.8, y: 1 }} style={{ width: px(150), height: px(52), borderRadius: px(26) }} />
          </View>
        </>
      ) : null}
      {bolt ? (
        <Svg width={px(56)} height={px(80)} viewBox="0 0 56 80" style={{ position: 'absolute', left: px(80), top: px(118) }}>
          <Defs>
            <SvgGrad id="b" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor="#FFE873" />
              <Stop offset="1" stopColor="#F59E0B" />
            </SvgGrad>
          </Defs>
          <Path d="M30 0 L6 44 H26 L18 80 L50 30 H30 L40 0 Z" fill="url(#b)" />
        </Svg>
      ) : null}
      {rain
        ? [52, 140].map((l) => (
            <Svg key={l} width={px(18)} height={px(26)} viewBox="0 0 18 26" style={{ position: 'absolute', left: px(l), top: px(152) }}>
              <Path d="M9 0 C9 0 18 12 18 17 A9 9 0 0 1 0 17 C0 12 9 0 9 0Z" fill="#38BDF8" />
            </Svg>
          ))
        : null}
    </View>
  );
}
