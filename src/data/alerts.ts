import type { AlertLevel } from '../theme/tokens';
import { pointInGeoJSON, type LatLon } from './geo';

// Formato dos avisos do INMET (apiprevmet3.inmet.gov.br/avisos/ativos).
export type InmetAviso = {
  id: number;
  descricao: string;
  severidade: string;
  inicio: string; // "2026-12-13 08:35"
  fim: string;
  geocodes?: string;
  poligono?: string | null;
  riscos?: string[];
  instrucoes?: string[];
  encerrado?: boolean;
};

export type Alerta = {
  id: string;
  fonte: 'INMET' | 'Defesa Civil';
  tipo: string;
  nivel: AlertLevel;
  inicio: Date;
  fim: Date;
  riscos: string;
  passos: string[];
};

export function levelFromSeverity(sev: string): AlertLevel {
  const s = sev.toLowerCase();
  if (s.includes('grande')) return 'vermelho';
  if (s.includes('potencial')) return 'amarelo';
  return 'laranja';
}

const order: Record<AlertLevel, number> = { amarelo: 1, laranja: 2, vermelho: 3 };

// "2026-12-13 08:35" no horário de Brasília (UTC-3).
export function parseInmetDate(s: string): Date {
  const [d, t = '00:00'] = s.trim().split(' ');
  return new Date(`${d}T${t}:00-03:00`);
}

// Três passos curtos por tipo de evento. Se não reconhecer, usa as instruções do próprio INMET.
export function stepsFor(tipo: string, instrucoes: string[] = []): string[] {
  const t = tipo.toLowerCase();
  if (t.includes('vendaval') || t.includes('vento') || t.includes('tempestade'))
    return ['Recolha o que pode voar do quintal', 'Fique longe de janelas e árvores', 'Carregue celular e lanterna'];
  if (t.includes('chuva') || t.includes('acumulado'))
    return ['Não atravesse rua alagada', 'Tire da tomada o que fica no chão', 'Se a água subir, vá para o alto'];
  if (t.includes('calor') || t.includes('umidade'))
    return ['Beba água mesmo sem sede', 'Evite sol das 10h às 16h', 'Cuide de idosos, crianças e animais'];
  if (t.includes('geada') || t.includes('temperatura'))
    return ['Agasalhe crianças e idosos', 'Proteja os animais do frio', 'Não use braseiro em lugar fechado'];
  return instrucoes.slice(0, 3);
}

export function parseInmet(json: { hoje?: InmetAviso[]; futuro?: InmetAviso[] }, place: LatLon & { ibge?: string }, now = new Date()): Alerta[] {
  const all = [...(json.hoje ?? []), ...(json.futuro ?? [])];
  const out: Alerta[] = [];
  for (const a of all) {
    if (a.encerrado) continue;
    let hit = false;
    if (a.poligono) {
      try {
        hit = pointInGeoJSON(place, JSON.parse(a.poligono));
      } catch {
        hit = false;
      }
    }
    if (!hit && place.ibge && a.geocodes) hit = a.geocodes.split(',').map((g) => g.trim()).includes(place.ibge);
    if (!hit) continue;
    const fim = parseInmetDate(a.fim);
    if (fim < now) continue;
    out.push({
      id: `inmet-${a.id}`,
      fonte: 'INMET',
      tipo: a.descricao,
      nivel: levelFromSeverity(a.severidade),
      inicio: parseInmetDate(a.inicio),
      fim,
      riscos: (a.riscos ?? []).join(' '),
      passos: stepsFor(a.descricao, a.instrucoes),
    });
  }
  return out.sort((x, y) => order[y.nivel] - order[x.nivel] || x.inicio.getTime() - y.inicio.getTime());
}

export function isActiveNow(a: Alerta, now = new Date()): boolean {
  return a.inicio <= now && now <= a.fim;
}
