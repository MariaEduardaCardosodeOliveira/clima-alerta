import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { Back, Btn, Card, Divider, IconCircle, Row, Screen, Txt } from '../components/ui';
import { PONTOS_APUCARANA, TIPO_LABEL, type HelpPoint } from '../data/places';
import { call, openMaps } from '../state/actions';
import { useStore } from '../state/store';
import { radius } from '../theme/tokens';
import { useTheme } from '../theme/useTheme';

const ICON: Record<HelpPoint['tipo'], { name: React.ComponentProps<typeof Ionicons>['name']; color: string; bg: string }> = {
  lona: { name: 'home', color: '#9A3412', bg: '#FFEDD5' },
  abrigo: { name: 'bed', color: '#0F766E', bg: '#CCFBF1' },
  agua: { name: 'water', color: '#1D4ED8', bg: '#DBEAFE' },
  saude: { name: 'medkit', color: '#B91C1C', bg: '#FEE2E2' },
  defesa: { name: 'shield-checkmark', color: '#1D4ED8', bg: '#DBEAFE' },
};

export default function Ajuda() {
  const t = useTheme();
  const { state } = useStore();
  const [filtro, setFiltro] = useState<HelpPoint['tipo'] | 'tudo'>('tudo');
  const pontos = PONTOS_APUCARANA.filter((p) => filtro === 'tudo' || p.tipo === filtro);
  const tipos: (HelpPoint['tipo'] | 'tudo')[] = ['tudo', 'lona', 'abrigo', 'agua', 'saude'];
  return (
    <Screen>
      <Back label="Voltar" />
      <Txt v="title" accessibilityRole="header">Onde tem ajuda</Txt>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        {tipos.map((k) => {
          const on = filtro === k;
          return (
            <Pressable key={k} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => setFiltro(k)} style={{ paddingHorizontal: 16, minHeight: 40, justifyContent: 'center', borderRadius: radius.pill, backgroundColor: on ? t.primary : t.surface }}>
              <Txt v="bodyStrong" color={on ? '#fff' : t.text} style={{ fontSize: 14 }}>
                {k === 'tudo' ? 'Tudo' : TIPO_LABEL[k]}
              </Txt>
            </Pressable>
          );
        })}
      </ScrollView>
      <Card style={{ gap: 0, paddingVertical: 6 }}>
        {pontos.length === 0 ? <Txt color={t.muted} style={{ paddingVertical: 12 }}>Nenhum ponto desse tipo cadastrado ainda em {state.local?.nome ?? 'sua cidade'}.</Txt> : null}
        {pontos.map((p, i) => (
          <View key={p.id}>
            {i > 0 ? <Divider /> : null}
            <Pressable accessibilityRole="button" accessibilityLabel={`${p.nome}. Abrir no Mapas`} onPress={() => openMaps(p.busca)} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 }}>
              <IconCircle name={ICON[p.tipo].name} color={ICON[p.tipo].color} bg={ICON[p.tipo].bg} />
              <View style={{ flex: 1 }}>
                <Txt v="bodyStrong">{p.nome}</Txt>
                <Txt v="small" color={t.muted}>{p.detalhe}</Txt>
                {!p.confirmado ? <Txt v="small" color="#9A3412">Do último temporal. Confirme antes de ir.</Txt> : null}
              </View>
              <Ionicons name="navigate" size={20} color={t.primary} />
            </Pressable>
          </View>
        ))}
      </Card>
      <Row gap={10}>
        <Btn kind="outline" icon="call" label="199" a11y="Ligar 199, Defesa Civil" onPress={() => call('199')} style={{ flex: 1 }} />
        <Btn kind="outline" icon="call" label="193" a11y="Ligar 193, Bombeiros" onPress={() => call('193')} style={{ flex: 1 }} />
      </Row>
      <Btn icon="megaphone" label="Relatar problema na rua" onPress={() => router.push('/relatar')} />
      <Btn kind="outline" icon="construct" label="Depois do temporal" onPress={() => router.push('/depois')} />
    </Screen>
  );
}
