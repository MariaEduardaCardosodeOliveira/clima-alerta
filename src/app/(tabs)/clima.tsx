import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useMemo } from 'react';
import { Pressable, RefreshControl, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Metric, SevenDays } from '../../components/SevenDays';
import { Row, Txt } from '../../components/ui';
import { WeatherIcon } from '../../components/WeatherIcon';
import { describeCode } from '../../data/weatherCodes';
import { useStore } from '../../state/store';
import { useWeather } from '../../state/weather';
import { radius, space } from '../../theme/tokens';
import { useTheme } from '../../theme/useTheme';

const r0 = (n: number) => Math.round(n);

// Tela só do clima: agora, detalhes, hora a hora (24 h) e os próximos 7 dias.
export default function Clima() {
  const t = useTheme();
  const { state } = useStore();
  const w = useWeather();
  const f = w.forecast;
  const horas = useMemo(() => {
    if (!f) return [];
    const agora = Date.now() - 3600000;
    return f.hourly.filter((h) => new Date(h.time).getTime() >= agora).slice(0, 24);
  }, [f]);
  const hoje = f?.daily.find((d) => d.date === f.current.time.slice(0, 10));
  const desc = f ? describeCode(f.current.code, f.current.isDay) : null;
  const atualizado = w.atualizadoEm ? new Date(w.atualizadoEm).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : null;

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: t.bg }}>
      <ScrollView
        contentContainerStyle={{ padding: space.xl, paddingTop: space.sm, gap: space.lg, paddingBottom: 130 }}
        refreshControl={<RefreshControl refreshing={w.carregando} onRefresh={w.recarregar} />}>
        <View>
          <Txt v="title" accessibilityRole="header">Clima</Txt>
          <Row gap={4}>
            <Ionicons name="location" size={14} color={t.muted} />
            <Txt v="small" color={t.muted}>
              {state.local ? `${state.local.bairro ? `${state.local.bairro}, ` : ''}${state.local.nome}` : 'Sua cidade'}
              {atualizado ? ` · atualizado ${atualizado}${w.offline ? ' (sem internet)' : ''}` : ''}
            </Txt>
          </Row>
        </View>

        {/* Agora */}
        <LinearGradient colors={t.sky} style={{ borderRadius: radius.xl, padding: space.lg, overflow: 'hidden' }}>
          {f && desc ? (
            <Row style={{ justifyContent: 'space-between' }}>
              <View style={{ gap: 2 }}>
                <Txt v="small" color="#DCE8FF">Agora</Txt>
                <Txt color="#fff" style={{ fontSize: 72 * t.scale, fontWeight: '200', lineHeight: 80 * t.scale }}>{r0(f.current.temp)}°</Txt>
                <Txt v="bodyStrong" color="#fff">{desc.label}</Txt>
                {hoje ? <Txt v="small" color="#DCE8FF">Máx {r0(hoje.max)}° · Mín {r0(hoje.min)}°</Txt> : null}
              </View>
              <WeatherIcon sky={desc.sky} size={120} />
            </Row>
          ) : (
            <Txt color="#fff">Carregando o clima…</Txt>
          )}
        </LinearGradient>

        {/* Detalhes de agora */}
        {f ? (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'space-between' }}>
            <Metric icon="thermometer" label="Sensação" value={`${r0(f.current.feels)}°`} bg={t.surface} />
            <Metric icon="water" label="Chuva hoje" value={hoje ? `${r0(hoje.precipSum)} mm · ${hoje.precipProb}%` : '—'} bg={t.surface} />
            <Metric icon="navigate" label="Vento" value={`${r0(f.current.wind)} km/h`} />
            <Metric icon="flag" label="Rajada" value={`${r0(f.current.gust)} km/h`} />
            <Metric icon="cloud" label="Umidade" value={`${r0(f.current.humidity)}%`} bg={t.surface} />
            <Metric icon="sunny" label="Índice UV" value={`${r0(f.current.uv)}`} bg={t.surface} />
          </View>
        ) : null}

        {/* Hora a hora */}
        {horas.length ? (
          <View style={{ backgroundColor: t.surface, borderRadius: radius.lg, padding: space.lg, gap: space.md }}>
            <Txt v="h2">Próximas 24 horas</Txt>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 14 }}>
              {horas.map((h, i) => {
                const d = describeCode(h.code, h.isDay);
                return (
                  <View key={h.time} style={{ alignItems: 'center', gap: 4, width: 52 }} accessible accessibilityLabel={`${h.time.slice(11, 16)}, ${r0(h.temp)} graus, ${d.label}, chuva ${h.precipProb}%, rajada ${r0(h.gust)} km/h`}>
                    <Txt v="small" color={t.muted} style={{ fontSize: 11 }}>{i === 0 ? 'Agora' : h.time.slice(11, 16)}</Txt>
                    <WeatherIcon sky={d.sky} size={34} />
                    <Txt v="bodyStrong" style={{ fontSize: 17 }}>{r0(h.temp)}°</Txt>
                    <Txt v="small" color={h.precipProb >= 30 ? t.primaryStrong : t.muted} style={{ fontSize: 11, fontWeight: '700' }}>{h.precipProb}%</Txt>
                    <Txt v="small" color={h.gust >= 60 ? '#C2410C' : t.muted} style={{ fontSize: 10 }}>{r0(h.gust)} km/h</Txt>
                  </View>
                );
              })}
            </ScrollView>
            <Txt v="small" color={t.muted}>Azul: chance de chuva. Embaixo: rajada de vento.</Txt>
          </View>
        ) : null}

        <Txt v="h2">Próximos 7 dias</Txt>
        <SevenDays />

        <Pressable accessibilityRole="button" onPress={() => router.push('/mapa-tempo')} style={{ backgroundColor: t.surface, borderRadius: radius.lg, padding: space.lg, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <View style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: t.primary, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="layers" size={22} color="#fff" />
          </View>
          <View style={{ flex: 1 }}>
            <Txt v="bodyStrong">Ver no mapa do tempo</Txt>
            <Txt v="small" color={t.muted}>Chuva, vento e calor passando pela região</Txt>
          </View>
          <Ionicons name="chevron-forward" size={20} color={t.primary} />
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}
