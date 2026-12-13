import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Btn, Card, Divider, Row, Txt } from '../components/ui';
import { sendSafe } from '../state/actions';
import { useStore } from '../state/store';

export default function EstouBemEnviado() {
  const { state, dispatch } = useStore();
  const hora = state.ultimoEstouBem ? new Date(state.ultimoEstouBem).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : '';
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#15803D' }}>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 18 }}>
        <View style={{ alignItems: 'center', gap: 10, marginTop: 20 }}>
          <View style={{ width: 120, height: 120, borderRadius: 60, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' }}>
            <View style={{ width: 88, height: 88, borderRadius: 44, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="checkmark" size={56} color="#15803D" />
            </View>
          </View>
          <Txt v="title" color="#fff" accessibilityRole="header">Aviso enviado</Txt>
          <Txt color="#fff" style={{ textAlign: 'center' }}>
            “Estou bem” foi às {hora}
            {state.contatos.length ? ` para ${state.contatos.length} pessoas` : ''}, com sua localização.
          </Txt>
        </View>
        {state.contatos.length ? (
          <Card style={{ gap: 0, paddingVertical: 6 }}>
            {state.contatos.map((c, i) => (
              <View key={c.id}>
                {i > 0 ? <Divider /> : null}
                <Row style={{ paddingVertical: 10, justifyContent: 'space-between' }}>
                  <Txt v="bodyStrong" color="#0F172A">{c.nome}</Txt>
                  <Txt v="small" color="#1D4ED8" style={{ fontWeight: '700' }}>Enviado</Txt>
                </Row>
              </View>
            ))}
          </Card>
        ) : null}
        <Txt v="small" color="#DCFCE7" style={{ textAlign: 'center' }}>Se alguém não responder em 30 minutos, ligue para essa pessoa.</Txt>
        <Btn kind="white" label="Voltar ao início" onPress={() => router.replace('/')} />
        <Pressable accessibilityRole="button" onPress={() => sendSafe(state, (at) => dispatch({ type: 'contatosStatus', status: 'enviado', at }))} style={{ minHeight: 48, alignItems: 'center', justifyContent: 'center' }}>
          <Txt v="bodyStrong" color="#fff">Mandar de novo</Txt>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}
