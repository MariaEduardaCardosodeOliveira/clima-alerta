// Gera páginas de teste do mapa (vento, chuva, calor) fora do app, para ver no navegador.
// Uso:  node scripts/map-preview.mjs            -> dados reais (Open-Meteo + IBGE)
//       node scripts/map-preview.mjs --fake     -> dados inventados (sem internet para os dados)
//       node scripts/map-preview.mjs --edge     -> também tira prints com o Microsoft Edge (Windows)
// Saída: resultados/mapa-preview/*.html e *.png
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const fake = args.includes('--fake');
const leafletDir = args.find((a) => a.startsWith('--leaflet='))?.slice(10);
const out = join(root, 'resultados', 'mapa-preview');
mkdirSync(out, { recursive: true });

const src = readFileSync(join(root, 'src/components/mapHtml.ts'), 'utf8');
const SCRIPT = src.match(/MAP_SCRIPT = String\.raw`([\s\S]*?)`;/)[1];
const CSS = src.match(/MAP_CSS = `([\s\S]*?)`;/)[1];
const geo = readFileSync(join(root, 'src/data/geo.ts'), 'utf8');
const bb = geo.match(/MAPA_BBOX = \{ south: ([-\d.]+), north: ([-\d.]+), west: ([-\d.]+), east: ([-\d.]+) \}/);
const BBOX = { south: +bb[1], north: +bb[2], west: +bb[3], east: +bb[4] };
const ROWS = 14, COLS = 16;
const cities = [...readFileSync(join(root, 'src/data/cities.ts'), 'utf8').matchAll(/nome: '([^']+)', ibge: '(\d+)', lat: ([-\d.]+), lon: ([-\d.]+)/g)].map((m) => ({ nome: m[1], ibge: m[2], lat: +m[3], lon: +m[4] }));
const casa = cities[0];

const points = [];
for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) points.push({ lat: +(BBOX.north - ((BBOX.north - BBOX.south) * r) / (ROWS - 1)).toFixed(3), lon: +(BBOX.west + ((BBOX.east - BBOX.west) * c) / (COLS - 1)).toFixed(3) });

async function realGrid() {
  const q = new URLSearchParams({ latitude: points.map((p) => p.lat).join(','), longitude: points.map((p) => p.lon).join(','), hourly: 'wind_speed_10m,wind_direction_10m,wind_gusts_10m,precipitation,temperature_2m', timezone: 'America/Sao_Paulo', forecast_days: '3' });
  const j = await (await fetch(`https://api.open-meteo.com/v1/forecast?${q}`)).json();
  const arr = Array.isArray(j) ? j : [j];
  return arr[0].hourly.time.map((time, ti) => ({ time, values: arr.map((l) => ({ speed: l.hourly.wind_speed_10m[ti] ?? 0, dir: l.hourly.wind_direction_10m[ti] ?? 0, gust: l.hourly.wind_gusts_10m[ti] ?? 0, precip: l.hourly.precipitation[ti] ?? 0, temp: l.hourly.temperature_2m[ti] ?? 0 })) }));
}
function fakeGrid() {
  return Array.from({ length: 6 }, (_, ti) => ({
    time: `2026-12-14T${String(12 + ti).padStart(2, '0')}:00`,
    values: points.map((p) => {
      const cx = -52.5 + ti * 0.4, cy = -24.5 + ti * 0.15;
      const d = Math.hypot(p.lon - cx, p.lat - cy);
      return { speed: 12 + 25 * Math.exp(-d * d / 3), dir: 300 + 40 * Math.sin(p.lat), gust: 25 + 75 * Math.exp(-d * d / 2), precip: Math.max(0, 22 * Math.exp(-d * d / 1.2) - 1), temp: 18 + (p.lat + 27) * 2.2 + 6 * Math.exp(-d * d / 4) };
    }),
  }));
}
async function shapes() {
  if (fake) return { estado: { type: 'Polygon', coordinates: [[[-54.6, -25.5], [-53.8, -23.9], [-52.3, -22.5], [-50.2, -22.7], [-48.6, -24.6], [-48.2, -25.9], [-50.5, -26.3], [-53.7, -26.2], [-54.6, -25.5]]] }, cidade: { type: 'Polygon', coordinates: [[[-51.6, -23.45], [-51.35, -23.42], [-51.3, -23.62], [-51.55, -23.7], [-51.6, -23.45]]] } };
  const B = 'https://servicodados.ibge.gov.br/api/v3/malhas';
  const [estado, cidade] = await Promise.all([fetch(`${B}/estados/41?formato=application/vnd.geo+json&qualidade=minima`).then((r) => r.json()), fetch(`${B}/municipios/${casa.ibge}?formato=application/vnd.geo+json&qualidade=intermediaria`).then((r) => r.json())]);
  return { estado, cidade };
}

const frames = fake ? fakeGrid() : await realGrid();
const now = Date.now();
const idx = Math.max(0, frames.findIndex((f) => new Date(f.time).getTime() >= now - 3600000));
const malhas = await shapes();
const css = leafletDir ? pathToFileURL(join(leafletDir, 'leaflet.css')).href : 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
const js = leafletDir ? pathToFileURL(join(leafletDir, 'leaflet.js')).href : 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';

for (const layer of ['vento', 'chuva', 'calor']) {
  const boot = `window.__map.send({type:'grid',grid:${JSON.stringify({ frames, bbox: BBOX, rows: ROWS, cols: COLS })}});
window.__map.send({type:'frame',index:${idx},anim:false});
window.__map.send({type:'layer',layer:'${layer}'});
window.__map.send(Object.assign({type:'shapes'},${JSON.stringify(malhas)}));
window.__map.send({type:'cities',list:${JSON.stringify(cities.slice(1))}});
window.__map.send({type:'me',lat:${casa.lat},lon:${casa.lon},label:'${casa.nome}',zoom:${args.includes('--zoom7') ? 7 : 8},offset:90});`;
  const html = `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="${css}"><style>${CSS}</style></head><body><div id="m"></div><script src="${js}"></script><script>${SCRIPT}</script><script>${boot}</script></body></html>`;
  const file = join(out, `mapa-${layer}.html`);
  writeFileSync(file, html);
  console.log('gerado', file);
  if (args.includes('--edge')) {
    const edges = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'];
    const edge = edges.find((e) => existsSync(e));
    if (!edge) { console.log('Edge não encontrado'); continue; }
    const png = join(out, `mapa-${layer}.png`);
    execFileSync(edge, ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--screenshot=${png}`, '--window-size=390,760', '--force-device-scale-factor=2', '--virtual-time-budget=9000', pathToFileURL(file).href], { stdio: 'inherit' });
    console.log('print', png);
  }
}
