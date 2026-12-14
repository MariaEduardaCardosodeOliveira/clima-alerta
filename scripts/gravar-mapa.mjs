// Grava um vídeo curto do mapa do tempo (vento → chuva → calor), com dados reais, para os slides.
// Uso (Windows, com o Microsoft Edge):
//   node scripts/map-preview.mjs                 -> gera as páginas do mapa com a previsão de agora
//   npm i --no-save playwright-core              -> só na primeira vez
//   node scripts/gravar-mapa.mjs                 -> grava docs/videos/mapa.webm
import { mkdirSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const page0 = pathToFileURL(join(root, 'resultados', 'mapa-preview', 'mapa-vento.html')).href;
const tmp = join(root, 'resultados', 'video-tmp');
const outDir = join(root, 'docs', 'videos');
mkdirSync(outDir, { recursive: true });
rmSync(tmp, { recursive: true, force: true });

const browser = await chromium.launch({ channel: 'msedge', headless: true });
const ctx = await browser.newContext({
  viewport: { width: 390, height: 760 },
  deviceScaleFactor: 2,
  recordVideo: { dir: tmp, size: { width: 780, height: 1520 } },
});
const t0 = Date.now();
const page = await ctx.newPage();
await page.goto(page0);
await page.waitForLoadState('networkidle').catch(() => {});
await page.waitForTimeout(3000); // fundo do mapa e contornos carregando
const marks = { inicio: (Date.now() - t0) / 1000 };

const send = (m) => page.evaluate((msg) => window.__map.send(msg), m);
const idx = await page.evaluate(() => (typeof FI === 'number' ? FI : 0));

// Vento: deixa as linhas andarem e passa algumas horas
await page.waitForTimeout(3000);
for (let i = 1; i <= 3; i++) { await send({ type: 'frame', index: idx + i * 2, anim: true }); await page.waitForTimeout(1300); }
// Chuva
await send({ type: 'layer', layer: 'chuva' });
await page.waitForTimeout(1200);
for (let i = 4; i <= 6; i++) { await send({ type: 'frame', index: idx + i * 2, anim: true }); await page.waitForTimeout(1300); }
// Calor
await send({ type: 'layer', layer: 'calor' });
await page.waitForTimeout(1200);
for (let i = 7; i <= 8; i++) { await send({ type: 'frame', index: idx + i * 2, anim: true }); await page.waitForTimeout(1300); }
await page.waitForTimeout(800);
marks.fim = (Date.now() - t0) / 1000;

await ctx.close();
await browser.close();
const webm = readdirSync(tmp).find((f) => f.endsWith('.webm'));
renameSync(join(tmp, webm), join(outDir, 'mapa.webm'));
writeFileSync(join(outDir, 'mapa.json'), JSON.stringify(marks, null, 2));
rmSync(tmp, { recursive: true, force: true });
console.log('vídeo salvo em docs/videos/mapa.webm', marks);
