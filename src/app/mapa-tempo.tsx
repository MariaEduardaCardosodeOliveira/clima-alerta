import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import RNWebView, { type WebViewMessageEvent } from 'react-native-webview';

const WebView = RNWebView as unknown as React.ComponentType<any>;
import { MAP_HTML } from '../components/mapHtml';
import { Row, Txt } from '../components/ui';
import { CIDADES_PR } from '../data/cities';
import { buildGrid, MAPA_BBOX } from '../data/geo';
import { getMalhas } from '../services/ibge';
import { fetchWithCache } from '../services/cache';
import { getGrid, type Grid } from '../services/openMeteo';
import { getRadarFrames, type RadarFrame } from '../services/rainviewer';
import { useStore } from '../state/store';
import { radius } from '../theme/tokens';
import { useTheme } from '../theme/useTheme';

type Layer = 'chuva' | 'vento' | 'calor';
const ROWS = 14;
const COLS = 16;
const DIAS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

export default function MapaTempo() {
  const t = useTheme();
  const { state } = useStore();
  const web = useRef<{ postMessage: (m: string) => void } | null>(null);
  const [ready, setReady] = useState(false);
  const [grid, setGrid] = useState<Grid | null>(null);
  const [radar, setRadar] = useState<RadarFrame[]>([]);
  const [layer, setLayer] = useState<Layer>('vento');
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [radarOn, setRadarOn] = useState(false);
  const [erro, setErro] = useState(false);
  const [malhas, setMalhas] = useState<{ estado: unknown; cidade: unknown | null } | null>(null);

  const points = useMemo(() => buildGrid(MAPA_BBOX, ROWS, COLS), []);
  useEffect(() => {
    fetchWithCache('grid-pr-v2', () => getGrid(points)).then((r) => {
      if (!r.data) return setErro(true);
      setGrid(r.data);
      const now = Date.now();
      const i = r.data.frames.findIndex((f) => new Date(f.time).getTime() >= now - 3600000);
      setIdx(Math.max(0, i));
    });
    getRadarFrames().then(setRadar).catch(() => {});
    const ibge = state.local?.ibge;
    fetchWithCache(`malhas-${ibge ?? 'pr'}`, () => getMalhas(ibge)).then((r) => r.data && setMalhas(r.data));
  }, [points]);

  const send = (m: object) => web.current?.postMessage(JSON.stringify(m));
  useEffect(() => {
    if (!ready || !grid) return;
    send({ type: 'grid', grid: { frames: grid.frames, bbox: MAPA_BBOX, rows: ROWS, cols: COLS } });
    send({ type: 'frame', index: idx, anim: false });
    send({ type: 'cities', list: CIDADES_PR.filter((c) => c.nome !== state.local?.nome).map((c) => ({ nome: c.nome, lat: c.lat, lon: c.lon })) });
    if (state.local) send({ type: 'me', lat: state.local.lat, lon: state.local.lon, label: state.local.nome, zoom: 8, offset: 90 });
  }, [ready, grid]);
  useEffect(() => {
    if (ready && malhas) send({ type: 'shapes', ...malhas });
  }, [ready, malhas]);
  useEffect(() => {
    if (ready && grid) send({ type: 'frame', index: idx });
  }, [idx, ready]);
  useEffect(() => {
    if (ready) send({ type: 'layer', layer });
  }, [layer, ready]);
  useEffect(() => {
    if (!ready) return;
    const last = radar[radar.length - 1];
    send({ type: 'radar', url: radarOn && layer === 'chuva' && last ? last.url : null });
  }, [radarOn, layer, radar, ready]);

  // Toca a linha do tempo hora a hora.
  useEffect(() => {
    if (!playing || !grid) return;
    const id = setInterval(() => setIdx((i) => (i + 1) % grid.frames.length), 1200);
    return () => clearInterval(id);
  }, [playing, grid]);

  const frames = grid?.frames ?? [];
  const cur = frames[idx];
  const days = useMemo(() => Array.from(new Set(frames.map((f) => f.time.slice(0, 10)))), [frames]);
  const curDay = cur?.time.slice(0, 10);
  const hoursOfDay = frames.map((f, i) => ({ f, i })).filter((x) => x.f.time.slice(0, 10) === curDay && Number(x.f.time.slice(11, 13)) % 3 === 0);
  const info = useMemo(() => {
    if (!cur || !state.local) return null;
    // ponto da grade mais perto da casa
    let best = 0;
    let bd = Infinity;
    points.forEach((p, i) => {
      const d = (p.lat - state.local!.lat) ** 2 + (p.lon - state.local!.lon) ** 2;
      if (d < bd) {
        bd = d;
        best = i;
      }
    });
    const v = cur.values[best];
    if (layer === 'vento') return { t: `Rajadas de ${Math.round(v.gust)} km/h`, s: `Vento ${Math.round(v.speed)} km/h · perto de ${state.local.nome}` };
    if (layer === 'chuva') return { t: `Chuva de ${v.precip.toFixed(1)} mm/h`, s: `Previsão perto de ${state.local.nome}` };
    return { t: `Temperatura ${Math.round(v.temp)}°`, s: `Perto de ${state.local.nome}` };
  }, [cur, layer, state.local, points]);

  const dayLabel = (d: string) => {
    const dt = new Date(`${d}T12:00:00`);
    return `${DIAS[dt.getDay()]}, ${dt.getDate()}`;
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#0E2A3B' }}>
      <WebView ref={web} source={{ html: MAP_HTML, baseUrl: 'https://climaalerta.app/' }} originWhitelist={['*']} onMessage={(e: WebViewMessageEvent) => e.nativeEvent.data === 'pronto' && setReady(true)} style={{ flex: 1, backgroundColor: '#0E2A3B' }} />
      <SafeAreaView edges={['top']} style={{ position: 'absolute', left: 0, right: 0, top: 0 }} pointerEvents="box-none">
        <Row style={{ justifyContent: 'space-between', paddingHorizontal: 16, alignItems: 'flex-start' }}>
          <View style={{ gap: 8 }}>
            <Pressable accessibilityRole="button" onPress={() => router.back()} style={{ backgroundColor: '#fff', borderRadius: 14, paddingHorizontal: 18, minHeight: 46, flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <Text style={{ color: t.primary, fontWeight: '600', fontSize: 16 }}>Pronto</Text>
              <Ionicons name="chevron-forward" size={16} color={t.primary} />
            </Pressable>
            {info ? (
              <Row style={{ backgroundColor: 'rgba(30,41,59,0.82)', borderRadius: radius.lg, padding: 12, maxWidth: 260 }}>
                <View style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' }}>
                  <Ionicons name={layer === 'vento' ? 'flag' : layer === 'chuva' ? 'rainy' : 'thermometer'} size={22} color="#0F172A" />
                </View>
                <View style={{ flexShrink: 1 }}>
                  <Txt v="bodyStrong" color="#fff">{info.t}</Txt>
                  <Txt v="small" color="#CBD5E1">{info.s}</Txt>
                </View>
              </Row>
            ) : null}
          </View>
          <View accessibilityRole="radiogroup" style={{ backgroundColor: '#fff', borderRadius: 16, padding: 4, gap: 4 }}>
            {(['chuva', 'vento', 'calor'] as Layer[]).map((l) => {
              const on = layer === l;
              return (
                <Pressable key={l} accessibilityRole="radio" accessibilityState={{ selected: on }} accessibilityLabel={l} onPress={() => setLayer(l)} style={{ width: 56, height: 56, borderRadius: 12, backgroundColor: on ? t.primary : '#fff', alignItems: 'center', justifyContent: 'center' }}>
                  <Ionicons name={l === 'chuva' ? 'water' : l === 'vento' ? 'flag' : 'thermometer'} size={20} color={on ? '#fff' : t.primary} />
                  <Text style={{ fontSize: 10, fontWeight: '600', color: on ? '#fff' : '#334155', textTransform: 'capitalize' }}>{l}</Text>
                </Pressable>
              );
            })}
          </View>
        </Row>
      </SafeAreaView>

      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: '#fff', borderTopLeftRadius: 30, borderTopRightRadius: 30, paddingTop: 12, paddingBottom: 34, alignItems: 'center', gap: 10 }}>
        <View style={{ width: 40, height: 4, borderRadius: 2, backgroundColor: '#CBD5E1' }} />
        {!grid ? (
          erro ? <Txt color="#475569">Sem internet para carregar o mapa.</Txt> : <ActivityIndicator color={t.primary} />
        ) : (
          <>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingHorizontal: 16, alignItems: 'center' }}>
              {days.map((d) => {
                const on = d === curDay;
                return (
                  <Pressable
                    key={d}
                    accessibilityRole="button"
                    accessibilityState={{ selected: on }}
                    onPress={() => {
                      setPlaying(false);
                      setIdx(frames.findIndex((f) => f.time.startsWith(d) && f.time.slice(11, 13) === '12'));
                    }}
                    style={{ paddingHorizontal: 16, minHeight: 42, justifyContent: 'center', borderRadius: radius.pill, backgroundColor: on ? t.primary : 'transparent', borderWidth: on ? 0 : 1.5, borderColor: '#F59E0B' }}>
                    <Text style={{ color: on ? '#fff' : '#B45309', fontWeight: on ? '700' : '500', fontSize: 15 }}>{dayLabel(d)}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>
            <Row gap={4}>
              <Pressable accessibilityRole="button" accessibilityLabel={playing ? 'Pausar' : 'Tocar'} onPress={() => setPlaying(!playing)} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name={playing ? 'pause' : 'play'} size={20} color={t.primary} />
              </Pressable>
              {hoursOfDay.map(({ f, i }) => {
                const on = Math.abs(i - idx) < 3 && i <= idx;
                return (
                  <Pressable key={f.time} accessibilityRole="button" onPress={() => { setPlaying(false); setIdx(i); }} style={{ paddingHorizontal: 6, minHeight: 44, justifyContent: 'center' }}>
                    <Text style={{ fontSize: 15, color: on ? t.primary : '#94A3B8', fontWeight: on ? '700' : '500' }}>{f.time.slice(11, 16)}</Text>
                  </Pressable>
                );
              })}
            </Row>
            <Legenda layer={layer} />
            {layer === 'chuva' ? (
              <Pressable accessibilityRole="switch" accessibilityState={{ checked: radarOn }} onPress={() => setRadarOn(!radarOn)} style={{ minHeight: 40, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Ionicons name={radarOn ? 'radio-button-on' : 'radio-button-off'} size={18} color={t.primary} />
                <Text style={{ color: '#334155', fontSize: 14 }}>Radar real (última 1–2 h)</Text>
              </Pressable>
            ) : (
              <Text style={{ fontSize: 12, color: '#64748B' }}>{cur ? `Agora mostrando ${dayLabel(cur.time.slice(0, 10))} às ${cur.time.slice(11, 16)}` : ''}</Text>
            )}
          </>
        )}
      </View>
    </View>
  );
}

const LEGENDAS: Record<Layer, { titulo: string; cores: string[]; marcas: string[] }> = {
  vento: { titulo: 'Rajada (km/h)', cores: ['#284696', '#2882BE', '#32AA8C', '#82C346', '#EBC332', '#F07D28', '#D7323C', '#A02896'], marcas: ['0', '25', '55', '90', '120'] },
  chuva: { titulo: 'Chuva (mm/h)', cores: ['#BFE3FF', '#5ABEFF', '#328CFA', '#2850E6', '#8C3CDC', '#E13CB4', '#F03737'], marcas: ['0,3', '1', '3', '8', '15', '30'] },
  calor: { titulo: 'Temperatura (°C)', cores: ['#463CBE', '#3264E1', '#28A0E1', '#32C3AA', '#78CD50', '#F0CD3C', '#F5912D', '#E14132', '#AA195F'], marcas: ['0', '14', '22', '30', '40'] },
};

function Legenda({ layer }: { layer: Layer }) {
  const l = LEGENDAS[layer];
  return (
    <View style={{ width: '100%', paddingHorizontal: 20, gap: 4 }} accessible accessibilityLabel={`Legenda: ${l.titulo}`}>
      <Text style={{ fontSize: 12, color: '#475569', fontWeight: '600' }}>{l.titulo}</Text>
      <LinearGradient colors={l.cores as [string, string, ...string[]]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ height: 8, borderRadius: 4 }} />
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        {l.marcas.map((m) => (
          <Text key={m} style={{ fontSize: 11, color: '#64748B' }}>{m}</Text>
        ))}
      </View>
    </View>
  );
}
