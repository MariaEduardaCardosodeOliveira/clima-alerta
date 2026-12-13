import { getJson } from './http';
import type { LatLon } from '../data/geo';

const BASE = 'https://api.open-meteo.com/v1/forecast';

export type Forecast = {
  current: { time: string; temp: number; feels: number; code: number; isDay: boolean; wind: number; gust: number; humidity: number; uv: number };
  hourly: { time: string; temp: number; code: number; precipProb: number; precip: number; gust: number; isDay: boolean }[];
  daily: { date: string; max: number; min: number; code: number; precipSum: number; precipProb: number; gustMax: number; uvMax: number }[];
};

export function forecastUrl(p: LatLon): string {
  const q = new URLSearchParams({
    latitude: String(p.lat),
    longitude: String(p.lon),
    current: 'temperature_2m,apparent_temperature,weather_code,is_day,wind_speed_10m,wind_gusts_10m,relative_humidity_2m,uv_index',
    hourly: 'temperature_2m,weather_code,precipitation_probability,precipitation,wind_gusts_10m,is_day',
    daily: 'temperature_2m_max,temperature_2m_min,weather_code,precipitation_sum,precipitation_probability_max,wind_gusts_10m_max,uv_index_max',
    timezone: 'America/Sao_Paulo',
    forecast_days: '8',
    past_days: '1',
  });
  return `${BASE}?${q.toString()}`;
}

export function mapForecast(j: any): Forecast {
  const c = j.current;
  const h = j.hourly;
  const d = j.daily;
  return {
    current: {
      time: c.time,
      temp: c.temperature_2m,
      feels: c.apparent_temperature,
      code: c.weather_code,
      isDay: c.is_day === 1,
      wind: c.wind_speed_10m,
      gust: c.wind_gusts_10m,
      humidity: c.relative_humidity_2m,
      uv: c.uv_index ?? 0,
    },
    hourly: h.time.map((t: string, i: number) => ({
      time: t,
      temp: h.temperature_2m[i],
      code: h.weather_code[i],
      precipProb: h.precipitation_probability[i] ?? 0,
      precip: h.precipitation[i] ?? 0,
      gust: h.wind_gusts_10m[i] ?? 0,
      isDay: h.is_day[i] === 1,
    })),
    daily: d.time.map((t: string, i: number) => ({
      date: t,
      max: d.temperature_2m_max[i],
      min: d.temperature_2m_min[i],
      code: d.weather_code[i],
      precipSum: d.precipitation_sum[i] ?? 0,
      precipProb: d.precipitation_probability_max[i] ?? 0,
      gustMax: d.wind_gusts_10m_max[i] ?? 0,
      uvMax: d.uv_index_max[i] ?? 0,
    })),
  };
}

export async function getForecast(p: LatLon): Promise<Forecast> {
  return mapForecast(await getJson(forecastUrl(p)));
}

// Grade para o mapa animado: vários pontos numa chamada só.
export type GridFrame = { time: string; values: { speed: number; dir: number; gust: number; precip: number; temp: number }[] };
export type Grid = { points: LatLon[]; frames: GridFrame[] };

export function gridUrl(points: LatLon[], days = 3): string {
  const q = new URLSearchParams({
    latitude: points.map((p) => p.lat).join(','),
    longitude: points.map((p) => p.lon).join(','),
    hourly: 'wind_speed_10m,wind_direction_10m,wind_gusts_10m,precipitation,temperature_2m',
    timezone: 'America/Sao_Paulo',
    forecast_days: String(days),
  });
  return `${BASE}?${q.toString()}`;
}

export function mapGrid(points: LatLon[], j: any): Grid {
  const arr: any[] = Array.isArray(j) ? j : [j];
  const times: string[] = arr[0].hourly.time;
  const frames: GridFrame[] = times.map((time, ti) => ({
    time,
    values: arr.map((loc) => ({
      speed: loc.hourly.wind_speed_10m[ti] ?? 0,
      dir: loc.hourly.wind_direction_10m[ti] ?? 0,
      gust: loc.hourly.wind_gusts_10m[ti] ?? 0,
      precip: loc.hourly.precipitation[ti] ?? 0,
      temp: loc.hourly.temperature_2m[ti] ?? 0,
    })),
  }));
  return { points, frames };
}

export async function getGrid(points: LatLon[]): Promise<Grid> {
  return mapGrid(points, await getJson(gridUrl(points), 20000));
}
