import { getJson } from './http';
import { parseInmet, type Alerta } from '../data/alerts';
import type { LatLon } from '../data/geo';

const URL_AVISOS = 'https://apiprevmet3.inmet.gov.br/avisos/ativos';

export async function getAlerts(place: LatLon & { ibge?: string }): Promise<Alerta[]> {
  const json = await getJson<any>(URL_AVISOS);
  return parseInmet(json, place);
}

// Alertas vão para o cache como JSON; as datas voltam como texto.
export function reviveAlerts(list: any[]): Alerta[] {
  return list.map((a) => ({ ...a, inicio: new Date(a.inicio), fim: new Date(a.fim) }));
}
