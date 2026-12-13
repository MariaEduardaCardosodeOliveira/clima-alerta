import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, Switch, TextInput, View } from 'react-native';
import { Btn, Card, Row, Screen, Txt } from '../../components/ui';
import { MENSAGENS_PRONTAS } from '../../data/family';
import { askHelp, sendSafe, type Via } from '../../state/actions';
import { useStore } from '../../state/store';
import { radius, space } from '../../theme/tokens';
import { useTheme } from '../../theme/useTheme';

// Avisar a família: escolhe a mensagem, toca em Enviar e escolhe os contatos no próprio SMS/WhatsApp.
export default function Familia() {
  const t = useTheme();
  const { state, dispatch } = useStore();
  const m = state.mensagem;
  const setMsg = (patch: Partial<typeof m>) => dispatch({ type: 'set', patch: { mensagem: { ...m, ...patch } } });
  const textoAtual = m.id === 'custom' ? m.texto : MENSAGENS_PRONTAS.find((x) => x.id === m.id)?.texto ?? MENSAGENS_PRONTAS[0].texto;
  const vazio = m.id === 'custom' && !m.texto.trim();
  const enviar = (via: Via) => sendSafe(state, (at) => dispatch({ type: 'contatosStatus', status: 'enviado', at }), via, { texto: textoAtual, local: m.local });
  const ultimo = state.ultimoEstouBem
    ? new Date(state.ultimoEstouBem).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
    : null;

  return (
    <Screen>
      <View style={{ gap: 4 }}>
        <Txt v="title" accessibilityRole="header">Avisar a família</Txt>
        <Txt color={t.muted}>Escolha a mensagem e toque em Enviar. Você escolhe os contatos no seu próprio celular.</Txt>
      </View>

      {/* 1. Mensagem */}
      <View style={{ gap: 8 }}>
        <Txt v="cap" color={t.muted}>1. ESCOLHA A MENSAGEM</Txt>
        {MENSAGENS_PRONTAS.map((x) => (
          <Opcao key={x.id} on={m.id === x.id} onPress={() => setMsg({ id: x.id })} label={x.texto} />
        ))}
        <Opcao on={m.id === 'custom'} onPress={() => setMsg({ id: 'custom' })} label="Escrever a minha" icon="create-outline" />
        {m.id === 'custom' ? (
          <TextInput
            accessibilityLabel="Sua mensagem"
            value={m.texto}
            onChangeText={(texto) => setMsg({ texto })}
            placeholder="Ex.: Estou na casa da vó, tudo certo por aqui."
            placeholderTextColor={t.muted}
            multiline
            maxLength={240}
            autoFocus
            style={{ backgroundColor: t.surface, borderRadius: radius.md, borderWidth: 2, borderColor: t.primary, padding: 14, minHeight: 96, fontSize: 16 * t.scale, color: t.text, textAlignVertical: 'top' }}
          />
        ) : null}
      </View>

      {/* 2. Localização */}
      <Card style={{ paddingVertical: 12 }}>
        <Row style={{ justifyContent: 'space-between' }} gap={12}>
          <Ionicons name="location" size={22} color={t.primary} />
          <View style={{ flex: 1 }}>
            <Txt v="bodyStrong">Mandar minha localização</Txt>
            <Txt v="small" color={t.muted}>Vai um link do mapa junto com a mensagem</Txt>
          </View>
          <Switch accessibilityLabel="Mandar minha localização" value={m.local} onValueChange={(local) => setMsg({ local })} trackColor={{ true: t.primary }} />
        </Row>
      </Card>

      {/* 3. Enviar */}
      <View style={{ gap: 10 }}>
        <Txt v="cap" color={t.muted}>2. ENVIE</Txt>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Enviar por SMS. Funciona sem internet"
          disabled={vazio}
          onPress={() => enviar('sms')}
          style={({ pressed }) => ({ backgroundColor: t.success, borderRadius: radius.lg, paddingVertical: 18, paddingHorizontal: space.lg, flexDirection: 'row', alignItems: 'center', gap: 14, opacity: vazio ? 0.5 : pressed ? 0.9 : 1 })}>
          <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="chatbubble-ellipses" size={28} color="#fff" />
          </View>
          <View style={{ flex: 1 }}>
            <Txt v="h2" color="#fff">Enviar por SMS</Txt>
            <Txt v="small" color="#DCFCE7">Funciona sem internet</Txt>
          </View>
          <Ionicons name="send" size={22} color="#fff" />
        </Pressable>
        <Btn kind="outline" icon="logo-whatsapp" label="Enviar pelo WhatsApp" onPress={() => !vazio && enviar('whatsapp')} />
        {ultimo ? <Txt v="small" color={t.muted} style={{ textAlign: 'center' }}>Último aviso: {ultimo}</Txt> : null}
      </View>

      {/* Emergência */}
      <Card style={{ gap: 10 }}>
        <Row gap={10}>
          <Ionicons name="alert-circle" size={22} color={t.danger} />
          <Txt v="bodyStrong" style={{ flex: 1 }}>Está em perigo?</Txt>
        </Row>
        <Txt v="small" color={t.muted}>Manda um SMS pedindo ajuda com sua localização. Se for grave, ligue 193.</Txt>
        <Btn kind="danger" label="Preciso de ajuda" icon="alert-circle" onPress={() => askHelp(state)} />
      </Card>
    </Screen>
  );
}

function Opcao({ on, onPress, label, icon }: { on: boolean; onPress: () => void; label: string; icon?: React.ComponentProps<typeof Ionicons>['name'] }) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected: on }}
      onPress={onPress}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: t.surface, borderRadius: radius.md, paddingVertical: 12, paddingHorizontal: 14, borderWidth: 2, borderColor: on ? t.primary : 'transparent' }}>
      <View style={{ width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: on ? t.primary : t.border, alignItems: 'center', justifyContent: 'center' }}>
        {on ? <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: t.primary }} /> : null}
      </View>
      <Txt style={{ flex: 1 }}>{label}</Txt>
      {icon ? <Ionicons name={icon} size={20} color={t.primary} /> : null}
    </Pressable>
  );
}
