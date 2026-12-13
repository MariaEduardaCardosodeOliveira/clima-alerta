/// <reference types="jest" />
import { isActiveNow, levelFromSeverity, parseInmet, parseInmetDate, stepsFor } from '../data/alerts';
import { findCity } from '../data/cities';
import { composeMessage, MENSAGENS_PRONTAS, safeMessage, smsUrl, toWhatsApp, whatsappShareUrl, whatsappUrl } from '../data/family';
import { buildGrid, distanceKm, pointInGeoJSON, PARANA_BBOX } from '../data/geo';
import { buildKit, progress } from '../data/kit';
import { forecastRisk } from '../data/risk';
import { describeCode } from '../data/weatherCodes';
import { mapGrid } from '../services/openMeteo';

const apucarana = { lat: -23.5508, lon: -51.4607, ibge: '4101408' };
const quadrado = JSON.stringify({ type: 'Polygon', coordinates: [[[-52, -23], [-51, -23], [-51, -24], [-52, -24], [-52, -23]]] });

describe('alertas do INMET', () => {
  const base = { severidade: 'Perigo', inicio: '2026-09-21 17:00', fim: '2026-09-22 06:00', riscos: ['Ventos de 60 a 100 km/h'], instrucoes: ['Desligue aparelhos'] };
  const now = new Date('2026-09-21T20:00:00-03:00');

  it('severidade vira cor', () => {
    expect(levelFromSeverity('Perigo Potencial')).toBe('amarelo');
    expect(levelFromSeverity('Perigo')).toBe('laranja');
    expect(levelFromSeverity('Grande Perigo')).toBe('vermelho');
  });

  it('lê a data no horário de Brasília', () => {
    expect(parseInmetDate('2026-09-21 17:00').toISOString()).toBe('2026-09-21T20:00:00.000Z');
  });

  it('acha o alerta pelo polígono', () => {
    const r = parseInmet({ hoje: [{ id: 1, descricao: 'Tempestade', poligono: quadrado, ...base }] }, apucarana, now);
    expect(r).toHaveLength(1);
    expect(r[0].nivel).toBe('laranja');
    expect(r[0].passos[0]).toMatch(/Recolha/);
    expect(isActiveNow(r[0], now)).toBe(true);
  });

  it('acha pelo código IBGE quando não tem polígono', () => {
    const r = parseInmet({ hoje: [{ id: 2, descricao: 'Chuvas Intensas', geocodes: '4100103, 4101408', ...base }] }, apucarana, now);
    expect(r).toHaveLength(1);
    expect(r[0].passos[0]).toMatch(/alagada/);
  });

  it('ignora alerta de outra cidade, encerrado ou vencido', () => {
    const outros = [
      { id: 3, descricao: 'Tempestade', geocodes: '4106902', ...base },
      { id: 4, descricao: 'Tempestade', geocodes: '4101408', encerrado: true, ...base },
      { id: 5, descricao: 'Tempestade', geocodes: '4101408', ...base, fim: '2026-09-21 18:00' },
    ];
    expect(parseInmet({ hoje: outros }, apucarana, now)).toHaveLength(0);
  });

  it('põe o mais grave primeiro', () => {
    const r = parseInmet(
      { hoje: [{ id: 6, descricao: 'Tempestade', geocodes: '4101408', ...base, severidade: 'Perigo Potencial' }], futuro: [{ id: 7, descricao: 'Vendaval', geocodes: '4101408', ...base, severidade: 'Grande Perigo' }] },
      apucarana,
      now,
    );
    expect(r.map((a) => a.nivel)).toEqual(['vermelho', 'amarelo']);
  });

  it('usa as instruções do INMET para tipo desconhecido', () => {
    expect(stepsFor('Nevoeiro', ['a', 'b', 'c', 'd'])).toEqual(['a', 'b', 'c']);
  });
});

describe('risco pela previsão', () => {
  it('avisa rajada forte', () => {
    expect(forecastRisk([{ time: '2026-09-21T20:00', gust: 124.9, precip: 3, temp: 20 }])).toEqual({ motivo: 'Rajadas de até 125 km/h', hora: '20:00' });
  });
  it('fica quieto em dia normal', () => {
    expect(forecastRisk([{ time: '2026-12-13T15:00', gust: 20, precip: 0, temp: 27 }])).toBeNull();
  });
});

describe('kit', () => {
  it('calcula a água para a casa', () => {
    const k = buildKit({ pessoas: 3, pets: 1, dias: 3 });
    expect(k[0].titulo).toBe('Água: 39 L');
    expect(k.some((i) => i.id === 'pet')).toBe(true);
  });
  it('conta o progresso', () => {
    const k = buildKit({ pessoas: 2, pets: 0, dias: 3 });
    expect(progress(k, { agua: true, lona: true })).toEqual({ done: 2, total: 8, pct: 0.25 });
  });
});

describe('família', () => {
  it('formata o WhatsApp com DDI do Brasil', () => {
    expect(toWhatsApp('(43) 99999-1234')).toBe('5543999991234');
    expect(toWhatsApp('+55 43 99999-1234')).toBe('5543999991234');
    expect(whatsappUrl('43 99999-1234', 'oi')).toBe('https://wa.me/5543999991234?text=oi');
  });
  it('manda SMS para vários números', () => {
    expect(smsUrl(['43 9999-0000', '(43) 98888-1111'], 'Estou bem')).toBe('sms:/open?addresses=4399990000,43988881111&body=Estou%20bem');
  });
  it('mensagem leva nome e localização', () => {
    const m = safeMessage('Maria', { lat: -23.55, lon: -51.46 }, new Date('2026-09-21T22:42:00-03:00'));
    expect(m).toMatch(/^Maria está bem/);
    expect(m).toContain('maps.apple.com/?q=-23.55000,-51.46000');
  });
});

describe('geografia', () => {
  it('ponto no polígono', () => {
    expect(pointInGeoJSON(apucarana, JSON.parse(quadrado))).toBe(true);
    expect(pointInGeoJSON({ lat: -25.43, lon: -49.27 }, JSON.parse(quadrado))).toBe(false);
  });
  it('distância Apucarana–Londrina ~ 40 km', () => {
    expect(distanceKm(apucarana, { lat: -23.3045, lon: -51.1696 })).toBeGreaterThan(35);
    expect(distanceKm(apucarana, { lat: -23.3045, lon: -51.1696 })).toBeLessThan(45);
  });
  it('grade cobre o Paraná', () => {
    const g = buildGrid(PARANA_BBOX, 3, 4);
    expect(g).toHaveLength(12);
    expect(g[0]).toEqual({ lat: PARANA_BBOX.north, lon: PARANA_BBOX.west });
    expect(g[11]).toEqual({ lat: PARANA_BBOX.south, lon: PARANA_BBOX.east });
  });
  it('acha cidade sem acento', () => {
    expect(findCity('maringa')?.ibge).toBe('4115200');
  });
});

describe('Open-Meteo', () => {
  it('monta quadros da grade', () => {
    const loc = (v: number) => ({ hourly: { time: ['t0', 't1'], wind_speed_10m: [v, v + 1], wind_direction_10m: [270, 270], wind_gusts_10m: [v * 2, 0], precipitation: [0, 1], temperature_2m: [20, 21] } });
    const g = mapGrid([{ lat: 0, lon: 0 }, { lat: 1, lon: 1 }], [loc(10), loc(20)]);
    expect(g.frames).toHaveLength(2);
    expect(g.frames[0].values[1]).toEqual({ speed: 20, dir: 270, gust: 40, precip: 0, temp: 20 });
  });
  it('código de tempo em português', () => {
    expect(describeCode(95).sky).toBe('tempestade');
    expect(describeCode(2).label).toBe('Sol entre nuvens');
  });
});

describe('ajustes depois do teste no iPhone', () => {
  test('todo item do kit tem exemplos', () => {
    const k = buildKit({ pessoas: 2, pets: 1, dias: 3 });
    for (const i of k) expect(i.exemplos.length).toBeGreaterThanOrEqual(3);
    expect(k.find((i) => i.id === 'comida')!.exemplos.join(' ')).toMatch(/Enlatados/);
  });
  test('SMS sem contatos abre só com o texto', () => {
    expect(smsUrl([], 'Estou bem')).toBe('sms:&body=Estou%20bem');
  });
  test('WhatsApp sem número deixa escolher a conversa', () => {
    expect(whatsappShareUrl('Estou bem')).toBe('https://wa.me/?text=Estou%20bem');
  });
});

describe('mensagem da família', () => {
  test('junta texto, hora e localização', () => {
    const m = composeMessage('Estou bem e em segurança.', { lat: -23.55, lon: -51.46 }, new Date('2026-09-21T22:42:00-03:00'));
    expect(m).toMatch(/^Estou bem e em segurança \(\d\d:\d\d\)\. Onde estou: https:\/\/maps\.apple\.com\/\?q=-23\.55000,-51\.46000$/);
  });
  test('sem localização quando a pessoa desliga', () => {
    expect(composeMessage('Saí de casa!', null, new Date())).toMatch(/^Saí de casa \(\d\d:\d\d\)\.$/);
  });
  test('tem mensagens prontas', () => {
    expect(MENSAGENS_PRONTAS.length).toBeGreaterThanOrEqual(3);
  });
});
