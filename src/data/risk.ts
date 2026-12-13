// Atenção pela previsão (não é alerta oficial). Serve para avisar "fique de olho".
export type HourPoint = { time: string; gust: number; precip: number; temp: number };

export type ForecastRisk = { motivo: string; hora: string } | null;

export const LIMITES = { rajada: 60, chuva: 25, calor: 36 };

export function forecastRisk(hours: HourPoint[]): ForecastRisk {
  for (const h of hours) {
    const hora = h.time.slice(11, 16);
    if (h.gust >= LIMITES.rajada) return { motivo: `Rajadas de até ${Math.round(h.gust)} km/h`, hora };
    if (h.precip >= LIMITES.chuva) return { motivo: `Chuva forte (${Math.round(h.precip)} mm/h)`, hora };
    if (h.temp >= LIMITES.calor) return { motivo: `Calor de ${Math.round(h.temp)}°`, hora };
  }
  return null;
}
