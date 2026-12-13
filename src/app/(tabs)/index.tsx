import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useMemo } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AlertHome } from '../../components/AlertHome';
import { Pill, Row, Txt } from '../../components/ui';
import { WeatherIcon } from '../../components/WeatherIcon';
import { isActiveNow } from '../../data/alerts';
import { buildKit, progress } from '../../data/kit';
import { describeCode } from '../../data/weatherCodes';
import { useStore } from '../../state/store';
import { useWeather } from '../../state/weather';
import { radius, space } from '../../theme/tokens';
import { useTheme } from '../../theme/useTheme';

const r0 = (n: number) => Math.round(n);

export default function Inicio() {
  const t = useTheme();
  const { state } = useStore();
  const w = useWeather();
  const ativo = w.alertas.find((a) => isActiveNow(a));
  const proximo = w.alertas.find((a) => !isActiveNow(a));

  const horas = useMemo(() => {
    if (!w.forecast) return [];
    const agora = Date.now() - 3600000;
    return w.forecast.hourly.filter((h) => new Date(h.time).getTime() >= agora).slice(0, 12);
  }, [w.forecast]);

  if (ativo) return <AlertHome alerta={ativo} />;

  const f = w.forecast;
  const hoje = f?.daily.find((d) => d.date === f.current.time.slice(0, 10));
  const ontem = f?.daily[0];
  const desc = f ? describeCode(f.current.code, f.current.isDay) : null;
  const kit = progress(buildKit(state.casa), state.kit);
  const proxChuva = horas.find((h) => h.precipProb >= 60);
  const onSky = t.onSky;

  return (
    <LinearGradient colors={t.sky} style={{ flex: 1 }}>
      <SafeAreaView edges={['top']} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ paddingHorizontal: space.xl, paddingBottom: 130, gap: space.md }}>
          {/* Topo: cartões pequenos e ajustes */}
          <Row style={{ justifyContent: 'space-between' }}>
            <View style={{ marginLeft: -40, marginTop: -24, opacity: 0.95 }}>
              <WeatherIcon sky="nuvem" size={120} />
            </View>
            <Row gap={8}>
              <MiniCard title={`UV ${r0(f?.current.uv ?? 0)}`} sub={uvLabel(f?.current.uv ?? 0)} warn={(f?.current.uv ?? 0) >= 8} />
              <MiniCard title={proxChuva ? proxChuva.time.slice(11, 16) : '—'} sub={proxChuva ? 'chance de chuva' : 'sem chuva forte'} />
              <Pressable accessibilityRole="button" accessibilityLabel="Ajustes" onPress={() => router.push('/ajustes')} style={{ width: 44, height: 66, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.22)', alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="settings-outline" size={20} color={onSky} />
              </Pressable>
            </Row>
          </Row>

          {/* Local, data e selo de risco */}
          <View style={{ gap: 6 }}>
            <Row gap={6}>
              <Ionicons name="location" size={22} color={onSky} />
              <Txt v="h2" color={onSky} style={{ fontSize: 24 * t.scale, fontWeight: '500' }} numberOfLines={1}>
                {state.local?.nome ?? 'Escolha seu bairro'}, PR
              </Txt>
            </Row>
            <Row gap={8} style={{ flexWrap: 'wrap' }}>
              <Txt v="small" color={onSky}>
                {state.local?.bairro ? `${state.local.bairro} · ` : ''}
                {w.atualizadoEm ? `atualizado ${new Date(w.atualizadoEm).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}` : 'carregando'}
              </Txt>
              {proximo ? (
                <Pressable onPress={() => router.push('/alerta')} accessibilityRole="button">
                  <Pill label={`ALERTA ${proximo.nivel.toUpperCase()} MAIS TARDE`} bg={t.alert[proximo.nivel].bg} fg={t.alert[proximo.nivel].fg} icon="warning" />
                </Pressable>
              ) : w.risco ? (
                <Pill label="FIQUE DE OLHO" bg={t.alert.amarelo.bg} fg={t.alert.amarelo.fg} icon="eye" />
              ) : (
                <Pill label="SEM ALERTA OFICIAL" bg={t.successSoft} fg={t.onSuccessSoft} icon="checkmark-circle" />
              )}
            </Row>
          </View>

          {w.offline ? (
            <Pressable onPress={() => router.push('/sem-internet')} accessibilityRole="button">
              <Row style={{ backgroundColor: '#334155', borderRadius: radius.md, padding: 12 }} gap={10}>
                <Ionicons name="cloud-offline" size={20} color="#fff" />
                <Txt v="small" color="#fff" style={{ flex: 1 }}>
                  Sem internet. Mostrando os dados salvos.
                </Txt>
                <Ionicons name="chevron-forward" size={18} color="#fff" />
              </Row>
            </Pressable>
          ) : null}

          {/* Temperatura gigante */}
          {f ? (
            <View style={{ height: 210 }}>
              <Text accessibilityLabel={`${r0(f.current.temp)} graus`} style={{ position: 'absolute', left: -6, top: -18, color: onSky, fontSize: 170, fontWeight: '200', letterSpacing: -8 }}>
                {r0(f.current.temp)}
              </Text>
              <Text style={{ position: 'absolute', left: 190, top: 4, color: onSky, fontSize: 34, fontWeight: '300' }}>°C</Text>
              <View style={{ position: 'absolute', left: 190, top: 100, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.6)', borderRadius: radius.pill, paddingHorizontal: 14, paddingVertical: 7 }}>
                <Txt v="body" color={onSky}>
                  ↑ {r0(hoje?.max ?? f.current.temp)}°   ↓ {r0(hoje?.min ?? f.current.temp)}°
                </Txt>
              </View>
              <View style={{ position: 'absolute', right: -70, top: 70, width: 170, transform: [{ rotate: '-90deg' }] }}>
                <Txt v="bodyStrong" color={onSky} numberOfLines={1} style={{ textAlign: 'center' }}>
                  {desc?.label} <Txt v="small" color={onSky}>(sensação {r0(f.current.feels)}°)</Txt>
                </Txt>
              </View>
              <Txt v="small" color={onSky} style={{ position: 'absolute', left: 2, top: 166, right: 40 }}>
                {resumo(horas)}
              </Txt>
            </View>
          ) : (
            <View style={{ height: 210, alignItems: 'center', justifyContent: 'center' }}>
              <ActivityIndicator color="#fff" />
            </View>
          )}

          {w.risco ? (
            <Row style={{ backgroundColor: t.alert.amarelo.soft, borderRadius: radius.md, padding: 14 }}>
              <Ionicons name="eye" size={22} color="#713F12" />
              <View style={{ flex: 1 }}>
                <Txt v="bodyStrong" color="#713F12">
                  {w.risco.motivo} perto das {w.risco.hora}
                </Txt>
                <Txt v="small" color="#713F12">É previsão, não alerta oficial. Deixe o kit à mão.</Txt>
              </View>
            </Row>
          ) : null}

          {/* Folha branca: previsão por hora */}
          <View style={{ backgroundColor: t.surface, borderRadius: radius.xl, padding: space.lg, gap: space.md }}>
            <View style={{ width: 40, height: 4, borderRadius: 2, backgroundColor: t.border, alignSelf: 'center' }} />
            <Txt v="bodyStrong">Previsão por hora</Txt>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 14 }}>
              {horas.map((h, i) => {
                const d = describeCode(h.code, h.isDay);
                return (
                  <View key={h.time} style={{ alignItems: 'center', gap: 4, width: 54 }} accessible accessibilityLabel={`${h.time.slice(11, 16)}, ${r0(h.temp)} graus, ${d.label}`}>
                    <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: i === 0 ? '#DBEAFE' : t.surfaceSoft, alignItems: 'center', justifyContent: 'center' }}>
                      <WeatherIcon sky={d.sky} size={36} />
                    </View>
                    <Txt v="small" color={t.muted} style={{ fontSize: 11 }}>
                      {i === 0 ? 'Agora' : h.time.slice(11, 16)}
                    </Txt>
                    <Txt v="bodyStrong" style={{ fontSize: 18 }}>
                      {r0(h.temp)}°
                    </Txt>
                    {h.precipProb >= 30 ? (
                      <Txt v="small" color={t.primaryStrong} style={{ fontSize: 11, fontWeight: '700' }}>
                        {h.precipProb}%
                      </Txt>
                    ) : null}
                  </View>
                );
              })}
            </ScrollView>
            {ontem ? (
              <Row style={{ borderRadius: radius.md + 2, padding: 12, backgroundColor: t.surfaceSoft }}>
                <View style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: t.surface, alignItems: 'center', justifyContent: 'center' }}>
                  <WeatherIcon sky={describeCode(ontem.code).sky} size={32} />
                </View>
                <View style={{ flex: 1 }}>
                  <Txt v="bodyStrong">Ontem</Txt>
                  <Txt v="small" color={t.muted}>{describeCode(ontem.code).label}</Txt>
                </View>
                <Txt v="bodyStrong">
                  ↑ {r0(ontem.max)}°  ↓ {r0(ontem.min)}°
                </Txt>
              </Row>
            ) : null}
            <Pressable accessibilityRole="button" onPress={() => router.push('/clima')} style={{ minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Txt v="bodyStrong">Próximos 7 dias</Txt>
              <Ionicons name="chevron-forward" size={20} color={t.primary} />
            </Pressable>
          </View>

          {/* Kit */}
          <Pressable accessibilityRole="button" onPress={() => router.push('/kit')} style={{ backgroundColor: t.surface, borderRadius: radius.lg, padding: space.lg, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <View style={{ width: 56, height: 56, borderRadius: 28, borderWidth: 6, borderColor: kit.pct >= 1 ? t.success : t.primary, alignItems: 'center', justifyContent: 'center' }}>
              <Txt v="small" style={{ fontWeight: '800' }}>
                {kit.done}/{kit.total}
              </Txt>
            </View>
            <View style={{ flex: 1 }}>
              <Txt v="bodyStrong">Seu kit para temporais</Txt>
              <Txt v="small" color={t.muted}>{kit.pct >= 1 ? 'Tudo pronto' : 'Toque para ver o que falta'}</Txt>
            </View>
            <Ionicons name="chevron-forward" size={20} color={t.primary} />
          </Pressable>

          {/* Ajuda */}
          <Pressable accessibilityRole="button" onPress={() => router.push('/ajuda')} style={{ backgroundColor: t.surface, borderRadius: radius.lg, padding: space.lg, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: '#FFEDD5', alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="location" size={26} color="#9A3412" />
            </View>
            <View style={{ flex: 1 }}>
              <Txt v="bodyStrong">Onde tem ajuda</Txt>
              <Txt v="small" color={t.muted}>Lona, abrigo, água, saúde, 199 e 193</Txt>
            </View>
            <Ionicons name="chevron-forward" size={20} color={t.primary} />
          </Pressable>

          <Pressable accessibilityRole="button" onPress={() => w.setDemo(true)} style={{ alignSelf: 'center', minHeight: 44, justifyContent: 'center' }}>
            <Txt v="small" color={onSky} style={{ textDecorationLine: 'underline' }}>
              Ver como o app fica num alerta (demonstração)
            </Txt>
          </Pressable>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

function MiniCard({ title, sub, warn }: { title: string; sub: string; warn?: boolean }) {
  return (
    <View style={{ width: 62, height: 66, borderRadius: 14, backgroundColor: '#fff', borderWidth: warn ? 2 : 0, borderColor: '#F87171', alignItems: 'center', justifyContent: 'center', padding: 4 }}>
      <Text style={{ fontSize: 12, fontWeight: '800', color: '#0F172A' }}>{title}</Text>
      <Text style={{ fontSize: 9, color: '#475569', textAlign: 'center' }}>{sub}</Text>
    </View>
  );
}

function uvLabel(uv: number) {
  if (uv >= 11) return 'extremo';
  if (uv >= 8) return 'muito alto';
  if (uv >= 6) return 'alto';
  if (uv >= 3) return 'moderado';
  return 'baixo';
}

function resumo(horas: { time: string; precipProb: number; code: number }[]): string {
  const prox = horas.slice(0, 8);
  const chuva = prox.find((h) => h.precipProb >= 60);
  if (chuva) return `Próximas 8 horas: chuva provável perto das ${chuva.time.slice(11, 16)}.`;
  return 'Próximas 8 horas: sem chuva forte prevista.';
}
