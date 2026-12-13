import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Back, Card, IconCircle, Pill, Row, Screen, Txt } from '../components/ui';
import { WeatherIcon } from '../components/WeatherIcon';
import { LIMITES } from '../data/risk';
import { describeCode } from '../data/weatherCodes';
import { useWeather } from '../state/weather';
import { radius } from '../theme/tokens';
import { useTheme } from '../theme/useTheme';

const DIAS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

export default function Previsao() {
  const t = useTheme();
  const { forecast } = useWeather();
  const hoje = new Date().toISOString().slice(0, 10);
  const dias = (forecast?.daily ?? []).filter((d) => d.date >= hoje).slice(0, 7);
  const risco = (d: (typeof dias)[number]) => d.gustMax >= LIMITES.rajada || d.precipSum >= 50 || d.max >= LIMITES.calor;
  const [sel, setSel] = useState(() => Math.max(0, dias.findIndex(risco)));
  const d = dias[sel];
  const lo = Math.min(...dias.map((x) => x.min));
  const hi = Math.max(...dias.map((x) => x.max));
  return (
    <Screen>
      <Back label="Início" />
      <Txt v="title" accessibilityRole="header">Próximos 7 dias</Txt>
      <View style={{ gap: 6 }}>
        {dias.map((x, i) => {
          const dt = new Date(`${x.date}T12:00:00`);
          const on = i === sel;
          const r = risco(x);
          return (
            <Pressable key={x.date} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => setSel(i)} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: on && r ? t.alert.laranja.soft : t.surface, borderRadius: radius.md, paddingHorizontal: 12, paddingVertical: 8, borderWidth: on ? 2 : 0, borderColor: r ? t.alert.laranja.bg : t.primary }}>
              <View style={{ width: 46 }}>
                <Txt v="bodyStrong" color={on && r ? '#0F172A' : undefined}>{i === 0 ? 'Hoje' : DIAS[dt.getDay()]}</Txt>
                <Txt v="small" color={on && r ? '#475569' : t.muted} style={{ fontSize: 12 }}>{dt.getDate()}/{dt.getMonth() + 1}</Txt>
              </View>
              <WeatherIcon sky={describeCode(x.code).sky} size={36} />
              <Txt v="small" color={t.primaryStrong} style={{ width: 40, fontWeight: '700' }}>{x.precipProb}%</Txt>
              <Txt v="small" color={on && r ? '#475569' : t.muted} style={{ width: 28 }}>{Math.round(x.min)}°</Txt>
              <View style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: t.border }}>
                <View style={{ position: 'absolute', left: `${((x.min - lo) / (hi - lo || 1)) * 100}%`, width: `${((x.max - x.min) / (hi - lo || 1)) * 100}%`, height: 6, borderRadius: 3, backgroundColor: '#F59E0B' }} />
              </View>
              <Txt v="bodyStrong" color={on && r ? '#0F172A' : undefined} style={{ width: 30, textAlign: 'right' }}>{Math.round(x.max)}°</Txt>
            </Pressable>
          );
        })}
      </View>
      {d ? (
        <Card>
          <Row style={{ justifyContent: 'space-between' }}>
            <Txt v="h2">{describeCode(d.code).label}</Txt>
            {risco(d) ? <Pill label="ATENÇÃO" bg={t.alert.laranja.bg} fg={t.alert.laranja.fg} icon="warning" /> : null}
          </Row>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            <Metric icon="water" label="Chuva" value={`${Math.round(d.precipSum)} mm`} />
            <Metric icon="flag" label="Rajada" value={`${Math.round(d.gustMax)} km/h`} />
            <Metric icon="thermometer" label="Máx / mín" value={`${Math.round(d.max)}° / ${Math.round(d.min)}°`} />
            <Metric icon="sunny" label="UV" value={`${Math.round(d.uvMax)}`} />
          </View>
          <Txt v="small" color={t.muted}>Previsão do Open-Meteo. Alerta oficial aparece na tela inicial.</Txt>
        </Card>
      ) : null}
    </Screen>
  );
}

function Metric({ icon, label, value }: { icon: any; label: string; value: string }) {
  const t = useTheme();
  return (
    <View style={{ width: '48%', backgroundColor: t.surfaceSoft, borderRadius: radius.md, padding: 12, gap: 4 }}>
      <IconCircle name={icon} color={t.primaryStrong} bg={t.mode === 'dark' ? t.surface : '#DBEAFE'} size={34} />
      <Txt v="small" color={t.muted}>{label}</Txt>
      <Txt v="bodyStrong">{value}</Txt>
    </View>
  );
}
