import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import * as Notifications from 'expo-notifications';
import { AppState } from 'react-native';
import type { Alerta } from '../data/alerts';
import { forecastRisk, type ForecastRisk } from '../data/risk';
import { fetchWithCache } from '../services/cache';
import { getAlerts, reviveAlerts } from '../services/inmet';
import { getForecast, type Forecast } from '../services/openMeteo';
import { useStore } from './store';

type WeatherState = {
  forecast: Forecast | null;
  alertas: Alerta[];
  risco: ForecastRisk;
  offline: boolean;
  atualizadoEm: number | null;
  carregando: boolean;
  recarregar: () => void;
  // Modo demonstração: simula o temporal de 21/09/2026 para mostrar o modo alerta.
  demo: boolean;
  setDemo: (v: boolean) => void;
};

const Ctx = createContext<WeatherState | null>(null);

export const ALERTA_DEMO: Alerta = {
  id: 'demo-2109',
  fonte: 'Defesa Civil',
  tipo: 'Vendaval',
  nivel: 'laranja',
  inicio: new Date(Date.now() - 30 * 60000),
  fim: new Date(Date.now() + 4 * 3600000),
  riscos: 'Rajadas acima de 100 km/h, queda de árvores e destelhamento.',
  passos: ['Recolha o que pode voar do quintal', 'Fique longe de janelas e árvores', 'Carregue celular e lanterna'],
};

export function WeatherProvider({ children }: { children: React.ReactNode }) {
  const { state } = useStore();
  const [forecast, setForecast] = useState<Forecast | null>(null);
  const [alertas, setAlertas] = useState<Alerta[]>([]);
  const [offline, setOffline] = useState(false);
  const [atualizadoEm, setAtualizadoEm] = useState<number | null>(null);
  const [carregando, setCarregando] = useState(false);
  const [demo, setDemo] = useState(false);
  const avisados = useRef<Set<string>>(new Set());

  const local = state.local;
  const recarregar = useCallback(async () => {
    if (!local) return;
    setCarregando(true);
    const key = `${local.lat.toFixed(2)},${local.lon.toFixed(2)}`;
    const [f, a] = await Promise.all([
      fetchWithCache(`forecast:${key}`, () => getForecast(local)),
      fetchWithCache(`alerts:${key}`, () => getAlerts(local)),
    ]);
    setForecast(f.data);
    setAlertas(a.data ? reviveAlerts(a.data as any[]) : []);
    setOffline(f.offline);
    setAtualizadoEm(f.savedAt);
    setCarregando(false);
  }, [local]);

  useEffect(() => {
    recarregar();
    const sub = AppState.addEventListener('change', (s) => s === 'active' && recarregar());
    const t = setInterval(recarregar, 15 * 60000);
    return () => {
      sub.remove();
      clearInterval(t);
    };
  }, [recarregar]);

  const lista = demo ? [ALERTA_DEMO, ...alertas] : alertas;

  // Notificação local quando aparece um alerta novo (com o app aberto ou voltando para ele).
  useEffect(() => {
    if (!state.avisos) return;
    for (const a of lista) {
      if (avisados.current.has(a.id)) continue;
      avisados.current.add(a.id);
      Notifications.scheduleNotificationAsync({
        content: { title: `Alerta ${a.nivel}: ${a.tipo}`, body: a.passos[0] ?? a.riscos, interruptionLevel: 'timeSensitive' },
        trigger: null,
      }).catch(() => {});
    }
  }, [lista, state.avisos]);

  const risco = useMemo(() => {
    if (!forecast) return null;
    const agora = Date.now();
    const prox = forecast.hourly
      .filter((h) => new Date(h.time).getTime() >= agora - 3600000)
      .slice(0, 24)
      .map((h) => ({ time: h.time, gust: h.gust, precip: h.precip, temp: h.temp }));
    return forecastRisk(prox);
  }, [forecast]);

  const value: WeatherState = { forecast, alertas: lista, risco, offline, atualizadoEm, carregando, recarregar, demo, setDemo };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useWeather() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useWeather fora do WeatherProvider');
  return v;
}
