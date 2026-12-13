import { getJson } from './http';

// Radar real das últimas ~2 horas (uso pessoal e educacional, zoom máximo 7).
export type RadarFrame = { time: number; url: string };

export async function getRadarFrames(): Promise<RadarFrame[]> {
  const j = await getJson<any>('https://api.rainviewer.com/public/weather-maps.json');
  const host: string = j.host;
  const past: { time: number; path: string }[] = j.radar?.past ?? [];
  return past.map((f) => ({ time: f.time, url: `${host}${f.path}/256/{z}/{x}/{y}/2/1_1.png` }));
}
