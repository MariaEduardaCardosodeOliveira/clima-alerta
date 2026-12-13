import { getJson } from './http';

// Contornos oficiais do IBGE (GeoJSON), usados no mapa para mostrar o Paraná e a sua cidade.
const BASE = 'https://servicodados.ibge.gov.br/api/v3/malhas';

export function estadoUrl(uf = '41'): string {
  return `${BASE}/estados/${uf}?formato=application/vnd.geo+json&qualidade=minima`;
}

export function municipioUrl(ibge: string): string {
  return `${BASE}/municipios/${ibge}?formato=application/vnd.geo+json&qualidade=intermediaria`;
}

export async function getMalhas(ibge?: string): Promise<{ estado: unknown; cidade: unknown | null }> {
  const [estado, cidade] = await Promise.all([
    getJson(estadoUrl(), 15000),
    ibge ? getJson(municipioUrl(ibge), 15000).catch(() => null) : Promise.resolve(null),
  ]);
  return { estado, cidade };
}
