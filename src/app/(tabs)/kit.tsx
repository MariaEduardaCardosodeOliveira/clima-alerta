import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, Share, View } from 'react-native';
import { Btn, Card, IconCircle, Row, Screen, Txt } from '../../components/ui';
import { buildKit, progress } from '../../data/kit';
import { useStore } from '../../state/store';
import { radius } from '../../theme/tokens';
import { useTheme } from '../../theme/useTheme';

export default function Kit() {
  const t = useTheme();
  const { state, dispatch } = useStore();
  const [aberto, setAberto] = React.useState<string | null>(null);
  const items = buildKit(state.casa);
  const p = progress(items, state.kit);
  const setCasa = (k: 'pessoas' | 'pets' | 'dias', d: number) => {
    const v = Math.max(k === 'pets' ? 0 : 1, Math.min(k === 'dias' ? 7 : 12, state.casa[k] + d));
    dispatch({ type: 'set', patch: { casa: { ...state.casa, [k]: v } } });
  };
  const compartilhar = () => {
    const falta = items.filter((i) => !state.kit[i.id]).map((i) => `• ${i.titulo}`).join('\n');
    Share.share({ message: `Kit para temporais (falta):\n${falta || 'Nada, está tudo pronto!'}\n\nFeito no Clima Alerta.` });
  };
  return (
    <Screen>
      <Row gap={16}>
        <View style={{ width: 96, height: 96, borderRadius: 48, borderWidth: 9, borderColor: p.pct >= 1 ? t.success : t.primary, alignItems: 'center', justifyContent: 'center' }}>
          <Txt v="h2" style={{ fontWeight: '800' }}>{p.done}/{p.total}</Txt>
          <Txt v="small" color={t.muted} style={{ fontSize: 11 }}>prontos</Txt>
        </View>
        <View style={{ flex: 1 }}>
          <Txt v="title" accessibilityRole="header">Meu kit</Txt>
          <Txt color={t.muted}>Para {state.casa.pessoas} pessoas{state.casa.pets ? ` e ${state.casa.pets} pet` : ''}, por {state.casa.dias} dias</Txt>
        </View>
      </Row>
      <Card style={{ gap: 4 }}>
        {(['pessoas', 'pets', 'dias'] as const).map((k) => (
          <Row key={k} style={{ justifyContent: 'space-between', minHeight: 48 }}>
            <Txt v="bodyStrong">{k === 'pessoas' ? 'Pessoas' : k === 'pets' ? 'Pets' : 'Dias'}</Txt>
            <Row gap={8}>
              <Stepper icon="remove" label={`Menos ${k}`} onPress={() => setCasa(k, -1)} />
              <Txt v="h2" style={{ minWidth: 28, textAlign: 'center' }}>{state.casa[k]}</Txt>
              <Stepper icon="add" label={`Mais ${k}`} onPress={() => setCasa(k, 1)} />
            </Row>
          </Row>
        ))}
      </Card>
      <Txt v="small" color={t.muted}>Toque num item para ver exemplos. Toque no círculo quando já tiver.</Txt>
      <View style={{ gap: 10 }}>
        {items.map((i) => {
          const on = !!state.kit[i.id];
          const open = aberto === i.id;
          return (
            <View key={i.id} style={{ backgroundColor: t.surface, borderRadius: radius.lg, padding: 14, gap: 10, borderWidth: 2, borderColor: on ? t.success : 'transparent' }}>
              <Row gap={12}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ expanded: open }}
                  accessibilityLabel={`${i.titulo}. ${i.detalhe}. ${open ? 'Esconder' : 'Ver'} exemplos`}
                  onPress={() => setAberto(open ? null : i.id)}
                  style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                  <IconCircle name={i.icone as any} color={t.primaryStrong} bg={t.mode === 'dark' ? t.surfaceSoft : '#DBEAFE'} />
                  <View style={{ flex: 1 }}>
                    <Txt v="bodyStrong">{i.titulo}</Txt>
                    <Txt v="small" color={t.muted}>{i.detalhe}</Txt>
                  </View>
                  <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={20} color={t.muted} />
                </Pressable>
                <Pressable
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: on }}
                  accessibilityLabel={`Já tenho: ${i.titulo}`}
                  hitSlop={10}
                  onPress={() => dispatch({ type: 'kit', id: i.id })}
                  style={{ width: 32, height: 32, borderRadius: 16, borderWidth: 2, borderColor: on ? t.success : t.border, backgroundColor: on ? t.success : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
                  {on ? <Ionicons name="checkmark" size={20} color="#fff" /> : null}
                </Pressable>
              </Row>
              {open ? (
                <View style={{ gap: 6, paddingLeft: 4, paddingTop: 2, borderTopWidth: 1, borderTopColor: t.border }}>
                  <Txt v="cap" color={t.muted} style={{ marginTop: 8 }}>EXEMPLOS</Txt>
                  {i.exemplos.map((e) => (
                    <Row key={e} gap={8} style={{ alignItems: 'flex-start' }}>
                      <Ionicons name="ellipse" size={6} color={t.primary} style={{ marginTop: 8 }} />
                      <Txt style={{ flex: 1 }}>{e}</Txt>
                    </Row>
                  ))}
                </View>
              ) : null}
            </View>
          );
        })}
      </View>
      <Btn kind="outline" icon="share-outline" label="Mandar lista para a família" onPress={compartilhar} />
    </Screen>
  );
}

function Stepper({ icon, label, onPress }: { icon: 'add' | 'remove'; label: string; onPress: () => void }) {
  const t = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: t.surfaceSoft, alignItems: 'center', justifyContent: 'center' }}>
      <Ionicons name={icon} size={22} color={t.primary} />
    </Pressable>
  );
}
