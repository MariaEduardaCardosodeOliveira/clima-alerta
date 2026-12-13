import React from 'react';
import { View } from 'react-native';
import { AlertHome } from '../components/AlertHome';
import { Back, Card, Pill, Screen, Txt } from '../components/ui';
import { isActiveNow } from '../data/alerts';
import { useWeather } from '../state/weather';
import { useTheme } from '../theme/useTheme';

const fmt = (d: Date) => d.toLocaleString('pt-BR', { weekday: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit' });

export default function AlertaScreen() {
  const t = useTheme();
  const { alertas } = useWeather();
  const ativo = alertas.find((a) => isActiveNow(a));
  if (ativo) return <AlertHome alerta={ativo} />;
  return (
    <Screen>
      <Back />
      <Txt v="title" accessibilityRole="header">Alertas do seu bairro</Txt>
      {alertas.length === 0 ? <Txt color={t.muted}>Nenhum alerta oficial agora.</Txt> : null}
      {alertas.map((a) => (
        <Card key={a.id}>
          <Pill label={`ALERTA ${a.nivel.toUpperCase()}`} bg={t.alert[a.nivel].bg} fg={t.alert[a.nivel].fg} />
          <Txt v="h2">{a.tipo}</Txt>
          <Txt v="small" color={t.muted}>
            {fmt(a.inicio)} até {fmt(a.fim)} · {a.fonte}
          </Txt>
          {a.riscos ? <Txt>{a.riscos}</Txt> : null}
          <View style={{ gap: 4 }}>
            {a.passos.map((p, i) => (
              <Txt key={p} v="bodyStrong">
                {i + 1}. {p}
              </Txt>
            ))}
          </View>
        </Card>
      ))}
    </Screen>
  );
}
