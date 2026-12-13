import React from 'react';
import { Pressable, Switch, TextInput, View } from 'react-native';
import { Back, Btn, Card, Cap, Divider, Row, Screen, Txt } from '../components/ui';
import { useStore, type State } from '../state/store';
import { radius } from '../theme/tokens';
import { useTheme } from '../theme/useTheme';

export default function Ajustes() {
  const t = useTheme();
  const { state, dispatch } = useStore();
  const set = (patch: Partial<State>) => dispatch({ type: 'set', patch });
  const tipo = (k: keyof State['tiposAlerta']) => (v: boolean) => set({ tiposAlerta: { ...state.tiposAlerta, [k]: v } });
  const linha = (label: string, value: boolean, onChange: (v: boolean) => void, sub?: string) => (
    <Row style={{ justifyContent: 'space-between', minHeight: 52 }}>
      <View style={{ flex: 1 }}>
        <Txt v="bodyStrong" style={{ fontWeight: '600' }}>{label}</Txt>
        {sub ? <Txt v="small" color={t.muted}>{sub}</Txt> : null}
      </View>
      <Switch accessibilityLabel={label} value={value} onValueChange={onChange} trackColor={{ true: t.primary }} />
    </Row>
  );
  return (
    <Screen>
      <Back />
      <Txt v="title" accessibilityRole="header">Ajustes</Txt>
      <Card>
        <Cap>Você</Cap>
        <TextInput accessibilityLabel="Seu nome" placeholder="Seu nome (vai no aviso “Estou bem”)" placeholderTextColor={t.muted} value={state.meuNome} onChangeText={(v) => set({ meuNome: v })} style={{ backgroundColor: t.surfaceSoft, borderRadius: radius.md, paddingHorizontal: 14, minHeight: 50, fontSize: 16 * t.scale, color: t.text }} />
        <Cap>Meu bairro</Cap>
        <Txt v="bodyStrong">{state.local ? `${state.local.bairro ? state.local.bairro + ', ' : ''}${state.local.nome}` : 'Não escolhido'}</Txt>
        <Btn kind="outline" label="Trocar bairro" onPress={() => set({ onboarded: false })} />
      </Card>
      <Card style={{ gap: 0 }}>
        <Cap>Alertas</Cap>
        {linha('Avisos no celular', state.avisos, (v) => set({ avisos: v }))}
        <Divider />
        {linha('Vendaval e granizo', state.tiposAlerta.vento, tipo('vento'))}
        <Divider />
        {linha('Chuva forte e alagamento', state.tiposAlerta.chuva, tipo('chuva'))}
        <Divider />
        {linha('Calor extremo', state.tiposAlerta.calor, tipo('calor'))}
        <Divider />
        {linha('Frio e geada', state.tiposAlerta.frio, tipo('frio'))}
        <Divider />
        {linha('Tocar mesmo no silencioso', state.tiposAlerta.silencioso, tipo('silencioso'), 'Só para alerta vermelho')}
      </Card>
      <Card style={{ gap: 8 }}>
        <Cap>Leitura</Cap>
        <Txt v="bodyStrong" style={{ fontWeight: '600' }}>Tamanho do texto</Txt>
        <Row gap={8}>
          {([1, 1.15, 1.3] as const).map((s, i) => {
            const on = state.escalaTexto === s;
            return (
              <Pressable key={s} accessibilityRole="radio" accessibilityState={{ selected: on }} accessibilityLabel={['Normal', 'Grande', 'Muito grande'][i]} onPress={() => set({ escalaTexto: s })} style={{ flex: 1, minHeight: 48, borderRadius: radius.md, backgroundColor: on ? t.primary : t.surfaceSoft, alignItems: 'center', justifyContent: 'center' }}>
                <Txt v="bodyStrong" color={on ? '#fff' : t.text} style={{ fontSize: 14 + i * 4 }}>A</Txt>
              </Pressable>
            );
          })}
        </Row>
        <Txt v="bodyStrong" style={{ fontWeight: '600', marginTop: 8 }}>Aparência</Txt>
        <Row gap={8}>
          {(['claro', 'escuro', 'sistema'] as const).map((m) => {
            const on = state.tema === m;
            return (
              <Pressable key={m} accessibilityRole="radio" accessibilityState={{ selected: on }} onPress={() => set({ tema: m })} style={{ flex: 1, minHeight: 48, borderRadius: radius.md, backgroundColor: on ? t.primary : t.surfaceSoft, alignItems: 'center', justifyContent: 'center' }}>
                <Txt v="bodyStrong" color={on ? '#fff' : t.text} style={{ fontSize: 14, textTransform: 'capitalize' }}>{m}</Txt>
              </Pressable>
            );
          })}
        </Row>
      </Card>
      <Txt v="small" color={t.muted} style={{ textAlign: 'center' }}>Sem conta. Nada sai do celular sem você mandar.</Txt>
    </Screen>
  );
}
