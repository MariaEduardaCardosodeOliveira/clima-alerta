import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { View } from 'react-native';
import { Back, Btn, Card, Divider, IconCircle, Row, Screen, Txt } from '../components/ui';
import { useWeather } from '../state/weather';
import { useTheme } from '../theme/useTheme';

export default function SemInternet() {
  const t = useTheme();
  const w = useWeather();
  const desde = w.atualizadoEm ? new Date(w.atualizadoEm).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : 'sem dados salvos';
  const itens: [any, string, string][] = [
    ['chatbubble', 'Estou bem por SMS', 'Usa o sinal de celular, sem internet'],
    ['list', 'Passos do alerta', 'O último alerta fica salvo'],
    ['briefcase', 'Meu kit', 'Tudo guardado no celular'],
    ['call', 'Ligar 199 e 193', 'Funciona sempre'],
  ];
  return (
    <Screen>
      <Back />
      <Row style={{ backgroundColor: '#334155', borderRadius: 18, padding: 14 }}>
        <Ionicons name="cloud-offline" size={24} color="#fff" />
        <View>
          <Txt v="bodyStrong" color="#fff">{w.offline ? 'Sem internet' : 'Internet de volta'}</Txt>
          <Txt v="small" color="#CBD5E1">Dados de {desde}</Txt>
        </View>
      </Row>
      <Txt v="cap" color={t.muted}>CONTINUA FUNCIONANDO</Txt>
      <Card style={{ gap: 0, paddingVertical: 4 }}>
        {itens.map(([icon, a, b], i) => (
          <View key={a}>
            {i > 0 ? <Divider /> : null}
            <Row style={{ paddingVertical: 11 }}>
              <IconCircle name={icon} color="#15803D" bg="#DCFCE7" size={40} />
              <View style={{ flex: 1 }}>
                <Txt v="bodyStrong">{a}</Txt>
                <Txt v="small" color={t.muted}>{b}</Txt>
              </View>
              <Ionicons name="checkmark" size={20} color="#15803D" />
            </Row>
          </View>
        ))}
      </Card>
      <Txt v="small" color={t.muted} style={{ textAlign: 'center' }}>Quando a internet voltar, o app atualiza sozinho.</Txt>
      <Btn label="Tentar de novo" icon="refresh" onPress={() => { w.recarregar(); router.back(); }} />
    </Screen>
  );
}
