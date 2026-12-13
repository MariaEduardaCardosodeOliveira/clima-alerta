import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { Alerta } from '../data/alerts';
import { call, sendSafe } from '../state/actions';
import { useStore } from '../state/store';
import { useWeather } from '../state/weather';
import { radius, space } from '../theme/tokens';
import { useTheme } from '../theme/useTheme';
import { Btn, Row, Txt } from './ui';
import { WeatherIcon } from './WeatherIcon';

const hhmm = (d: Date) => d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

// Modo alerta: fundo escuro, cor do nível, 3 passos e botões grandes. Lido em 3 segundos.
export function AlertHome({ alerta }: { alerta: Alerta }) {
  const t = useTheme();
  const { state, dispatch } = useStore();
  const { offline, demo, setDemo } = useWeather();
  const c = t.alert[alerta.nivel];
  const sky = /chuva|acumulado/i.test(alerta.tipo) ? 'chuva' : 'tempestade';
  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: t.alertScreen }}>
      <ScrollView contentContainerStyle={{ padding: space.xl, paddingTop: space.sm, gap: space.lg, paddingBottom: 130 }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <View style={{ backgroundColor: c.bg, paddingHorizontal: 12, paddingVertical: 7, borderRadius: radius.pill }}>
            <Text style={{ color: c.fg, fontWeight: '800', letterSpacing: 1, fontSize: 14 }}>ALERTA {alerta.nivel.toUpperCase()}</Text>
          </View>
          <Txt v="small" color="#AAB4D4">
            {alerta.fonte} · {hhmm(alerta.inicio)}
          </Txt>
        </Row>
        <Row gap={4}>
          <WeatherIcon sky={sky} size={124} />
          <View style={{ flex: 1, gap: 4 }}>
            <Txt v="title" color="#fff" style={{ fontSize: 34 * t.scale, lineHeight: 36 * t.scale }} accessibilityRole="header">
              {alerta.tipo}
            </Txt>
            <Txt v="bodyStrong" color="#FDBA74">
              Até {hhmm(alerta.fim)}
            </Txt>
            {state.local ? <Txt v="small" color="#fff">{state.local.bairro || state.local.nome}</Txt> : null}
          </View>
        </Row>
        {alerta.riscos ? <Txt color="#E2E8F0">{alerta.riscos}</Txt> : null}
        <Txt v="cap" color="#AAB4D4">FAÇA AGORA</Txt>
        <View style={{ gap: 8 }}>
          {alerta.passos.map((p, i) => (
            <Row key={p} style={{ backgroundColor: '#161E3A', borderColor: '#232C4E', borderWidth: 1, borderRadius: radius.md + 2, padding: 14 }}>
              <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: c.bg, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ color: c.fg, fontWeight: '800', fontSize: 17 }}>{i + 1}</Text>
              </View>
              <Txt v="bodyStrong" color="#fff" style={{ flex: 1, fontSize: 18 * t.scale }}>
                {p}
              </Txt>
            </Row>
          ))}
        </View>
        <Btn big kind="success" icon="checkmark-circle" label="Estou bem: avisar família" onPress={() => sendSafe(state, (at) => dispatch({ type: 'contatosStatus', status: 'enviado', at }))} />
        <Row gap={10}>
          <Btn kind="white" icon="call" label="199" a11y="Ligar 199, Defesa Civil" onPress={() => call('199')} style={{ flex: 1 }} />
          <Btn kind="white" icon="call" label="193" a11y="Ligar 193, Bombeiros" onPress={() => call('193')} style={{ flex: 1 }} />
        </Row>
        <Row style={{ justifyContent: 'center' }} gap={6}>
          <Ionicons name={offline ? 'cloud-offline' : 'download'} size={16} color="#AAB4D4" />
          <Txt v="small" color="#AAB4D4">Salvo no celular: funciona sem internet</Txt>
        </Row>
        <Btn kind="white" icon="location" label="Onde tem ajuda (lona, abrigo)" onPress={() => router.push('/ajuda')} />
        <Pressable accessibilityRole="link" onPress={() => router.push('/depois')} style={{ alignSelf: 'center', minHeight: 44, justifyContent: 'center' }}>
          <Txt v="bodyStrong" color="#7DB4FF">O temporal passou? Veja o que fazer</Txt>
        </Pressable>
        {demo ? (
          <Pressable accessibilityRole="button" onPress={() => setDemo(false)} style={{ alignSelf: 'center', minHeight: 44, justifyContent: 'center' }}>
            <Txt v="small" color="#AAB4D4">Sair da demonstração</Txt>
          </Pressable>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}
