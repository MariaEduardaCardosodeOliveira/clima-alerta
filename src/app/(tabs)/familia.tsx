import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Alert, Pressable, TextInput, View } from 'react-native';
import { Btn, Card, Divider, Row, Screen, Txt } from '../../components/ui';
import { askHelp, call, sendSafe } from '../../state/actions';
import { novoId, useStore } from '../../state/store';
import { radius } from '../../theme/tokens';
import { useTheme } from '../../theme/useTheme';

const CORES = ['#7C3AED', '#0891B2', '#DB2777', '#EA580C', '#16A34A'];
const iniciais = (n: string) => n.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase()).join('');

export default function Familia() {
  const t = useTheme();
  const { state, dispatch } = useStore();
  const [nome, setNome] = useState('');
  const [tel, setTel] = useState('');
  const enviado = (at: number) => dispatch({ type: 'contatosStatus', status: 'enviado', at });
  const add = () => {
    if (!nome.trim() || tel.replace(/\D/g, '').length < 10) {
      Alert.alert('Faltou algo', 'Escreva o nome e o celular com DDD.');
      return;
    }
    dispatch({ type: 'contato+', c: { id: novoId(), nome: nome.trim(), telefone: tel } });
    setNome('');
    setTel('');
  };
  const input = { backgroundColor: t.surfaceSoft, borderRadius: radius.md, paddingHorizontal: 14, minHeight: 50, fontSize: 16 * t.scale, color: t.text } as const;
  return (
    <Screen>
      <Txt v="title" accessibilityRole="header">Família</Txt>
      <Txt color={t.muted}>Sem conta e sem cadastro. O aviso vai por SMS (funciona sem internet) ou WhatsApp, com sua localização.</Txt>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Estou bem. Avisar a família"
        onPress={() => sendSafe(state, enviado, 'sms')}
        style={({ pressed }) => ({ backgroundColor: t.success, borderRadius: 28, height: 170, alignItems: 'center', justifyContent: 'center', gap: 8, opacity: pressed ? 0.9 : 1 })}>
        <View style={{ width: 60, height: 60, borderRadius: 30, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name="checkmark" size={40} color="#fff" />
        </View>
        <Txt v="title" color="#fff">Estou bem</Txt>
        <Txt v="small" color="#DCFCE7">Por SMS, funciona sem internet · {state.contatos.length ? `${state.contatos.length} ${state.contatos.length > 1 ? 'pessoas' : 'pessoa'}` : 'você escolhe para quem'}</Txt>
      </Pressable>
      <Btn kind="outline" icon="logo-whatsapp" label="Mandar pelo WhatsApp" onPress={() => sendSafe(state, enviado, 'whatsapp')} />
      <Btn kind="danger" label="Preciso de ajuda" icon="alert-circle" onPress={() => askHelp(state)} />
      {state.ultimoEstouBem ? (
        <Txt v="small" color={t.muted}>
          Último aviso: {new Date(state.ultimoEstouBem).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}
        </Txt>
      ) : null}

      <Card style={{ gap: 0, paddingVertical: 6 }}>
        {state.contatos.length === 0 ? <Txt color={t.muted} style={{ paddingVertical: 12 }}>Adicione quem deve receber seu aviso.</Txt> : null}
        {state.contatos.map((c, i) => (
          <View key={c.id}>
            {i > 0 ? <Divider /> : null}
            <Row style={{ paddingVertical: 10 }}>
              <View style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: CORES[i % CORES.length], alignItems: 'center', justifyContent: 'center' }}>
                <Txt v="bodyStrong" color="#fff" style={{ fontSize: 14 }}>{iniciais(c.nome)}</Txt>
              </View>
              <View style={{ flex: 1 }}>
                <Txt v="bodyStrong">{c.nome}</Txt>
                <Txt v="small" color={t.muted}>{c.telefone}</Txt>
              </View>
              <Pressable accessibilityRole="button" accessibilityLabel={`Ligar para ${c.nome}`} onPress={() => call(c.telefone.replace(/\D/g, ''))} style={{ minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="call" size={22} color={t.primary} />
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Remover ${c.nome}`}
                onPress={() => Alert.alert('Remover?', c.nome, [{ text: 'Cancelar', style: 'cancel' }, { text: 'Remover', style: 'destructive', onPress: () => dispatch({ type: 'contato-', id: c.id }) }])}
                style={{ minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="trash-outline" size={20} color={t.muted} />
              </Pressable>
            </Row>
          </View>
        ))}
      </Card>

      <Card>
        <Txt v="bodyStrong">Adicionar pessoa</Txt>
        <TextInput accessibilityLabel="Nome" placeholder="Nome (ex.: Mãe)" placeholderTextColor={t.muted} value={nome} onChangeText={setNome} style={input} />
        <TextInput accessibilityLabel="Celular com DDD" placeholder="Celular com DDD" placeholderTextColor={t.muted} keyboardType="phone-pad" value={tel} onChangeText={setTel} style={input} />
        <Btn label="Adicionar" icon="person-add" onPress={add} />
      </Card>
    </Screen>
  );
}
