// Grava a apresentação guiada do Território (portal local, mundo de demonstração) em quadros + linha do tempo do áudio.
// Uso: node gravar.mjs <pt|en|es> [largura altura]
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';

const lang = process.argv[2] ?? 'pt';
const W = Number(process.argv[3] ?? 1600);
const H = Number(process.argv[4] ?? 900);
const BASE = 'http://localhost:3111';
const OUT = path.resolve('out', lang);
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, 'frames'), { recursive: true });

const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio', '--autoplay-policy=no-user-gesture-required', `--window-size=${W + 40},${H + 160}`, '--force-device-scale-factor=1', '--hide-scrollbars', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'],
});
const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, locale: lang === 'pt' ? 'pt-BR' : lang === 'es' ? 'es-ES' : 'en-US', timezoneId: 'America/Sao_Paulo', colorScheme: 'light' });
await ctx.addInitScript((l) => {
  localStorage.clear();
  localStorage.setItem('i18nextLng', l);
  localStorage.setItem('theme', 'light');
  window.__plays = [];
  const play = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function (...a) {
    const el = this;
    if (!el.__marcado) {
      el.__marcado = true;
      el.addEventListener('playing', () => window.__plays.push({ ev: 'playing', src: el.currentSrc || el.src, at: performance.timeOrigin + performance.now(), ct: el.currentTime }));
      el.addEventListener('pause', () => window.__plays.push({ ev: 'pause', src: el.currentSrc || el.src, at: performance.timeOrigin + performance.now(), ct: el.currentTime }));
      el.addEventListener('ended', () => window.__plays.push({ ev: 'ended', src: el.currentSrc || el.src, at: performance.timeOrigin + performance.now(), ct: el.currentTime }));
    }
    return play.apply(this, a);
  };
}, lang);

const page = await ctx.newPage();
const bloqueados = new Set();
await page.route('**/*', (r) => {
  const u = new URL(r.request().url());
  if (u.hostname === 'localhost' || u.hostname.endsWith('openfreemap.org')) return r.continue();
  bloqueados.add(u.hostname);
  return r.abort();
});
const erros = [];
page.on('pageerror', (e) => erros.push(e.message.slice(0, 300)));

await page.goto(`${BASE}/captura-apresentacao`, { timeout: 300000, waitUntil: 'domcontentloaded' });
const assistir = { pt: 'Assistir', en: 'Watch', es: 'Ver' }[lang];
const botao = page.getByRole('button', { name: assistir, exact: true }).first();
await botao.waitFor({ state: 'visible', timeout: 300000 });
await page.waitForTimeout(6000); // mapa assenta
// Tira o "x" de fechar e qualquer aviso do Next que não é do produto.
await page.addStyleTag({ content: 'nextjs-portal{display:none!important} [data-sonner-toaster]{display:none!important} *{caret-color:transparent!important}' });

const cdp = await ctx.newCDPSession(page);
const frames = [];
cdp.on('Page.screencastFrame', async ({ data, metadata, sessionId }) => {
  cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
  const n = frames.length;
  const file = `f${String(n).padStart(6, '0')}.jpg`;
  frames.push({ file, ts: metadata.timestamp * 1000 });
  fs.writeFile(path.join(OUT, 'frames', file), Buffer.from(data, 'base64'), () => {});
});
await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: W, maxHeight: H, everyNthFrame: 1 });
await page.waitForTimeout(800);
await page.mouse.move(W - 2, H - 2);
const clique = await page.evaluate(() => performance.timeOrigin + performance.now());
await botao.click();
await page.mouse.move(W - 2, H - 2);
console.log(lang, 'gravando…');

// Fim: o áudio da última cena ("outro") acaba. Limite de segurança: 6 minutos.
await page.waitForFunction(() => (window.__plays || []).some((p) => p.ev === 'ended' && /\/outro\.mp3/.test(p.src)), null, { timeout: 360000, polling: 500 });
await page.waitForTimeout(4000);
const fim = await page.evaluate(() => performance.timeOrigin + performance.now());
await cdp.send('Page.stopScreencast');
const plays = await page.evaluate(() => window.__plays);
fs.writeFileSync(path.join(OUT, 'linha.json'), JSON.stringify({ lang, W, H, clique, fim, frames, plays, bloqueados: [...bloqueados], erros }, null, 1));
console.log(lang, 'quadros', frames.length, 'áudios', plays.filter((p) => p.ev === 'playing').length, 'duração s', ((fim - clique) / 1000).toFixed(1));
console.log('bloqueados', [...bloqueados].join(', ') || '-', '| erros', erros.length);
await browser.close();
