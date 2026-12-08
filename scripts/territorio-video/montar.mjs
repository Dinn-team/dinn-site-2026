// Monta o MP4 a partir dos quadros e da linha do tempo do áudio. Uso: node montar.mjs <pt|en|es> <pasta-mp3> <saida.mp4>
// Áudio: cada MP3 entra no instante em que o navegador começou a tocá-lo (evento "playing").
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const [lang, mp3dir, saida] = process.argv.slice(2);
const OUT = path.resolve('out', lang);
const L = JSON.parse(fs.readFileSync(path.join(OUT, 'linha.json'), 'utf8'));
const t0 = L.clique;
const fim = L.fim;

// Vídeo: lista do concat com a duração de cada quadro (o screencast só manda quadro quando a tela muda).
const fr = L.frames.filter((f) => f.ts <= fim);
let start = fr.findIndex((f) => f.ts >= t0);
if (start > 0) start -= 1; // o quadro que estava na tela no clique
const lista = [];
for (let i = start; i < fr.length; i++) {
  const a = Math.max(fr[i].ts, t0);
  const b = i + 1 < fr.length ? fr[i + 1].ts : fim;
  const d = Math.max(0.001, (b - a) / 1000);
  lista.push(`file 'frames/${fr[i].file}'`, `duration ${d.toFixed(4)}`);
}
lista.push(`file 'frames/${fr[fr.length - 1].file}'`);
fs.writeFileSync(path.join(OUT, 'quadros.txt'), lista.join('\n'));

// Áudio: um MP3 por "playing" (retomadas depois de pausa não acontecem na gravação).
const plays = L.plays.filter((p) => p.ev === 'playing');
const entradas = [];
const filtros = [];
plays.forEach((p, i) => {
  const nome = decodeURIComponent(new URL(p.src).pathname.split('/').pop());
  const file = path.join(mp3dir, nome);
  if (!fs.existsSync(file)) throw new Error('MP3 não achado: ' + file);
  const ms = Math.max(0, Math.round(p.at - p.ct * 1000 - t0));
  entradas.push('-i', file);
  filtros.push(`[${i + 1}:a]aresample=48000,adelay=${ms}|${ms}[a${i}]`);
  console.log(nome.padEnd(16), (ms / 1000).toFixed(2), 's');
});
const mix = `${filtros.join(';')};${plays.map((_, i) => `[a${i}]`).join('')}amix=inputs=${plays.length}:normalize=0,apad[aout]`;
const total = ((fim - t0) / 1000).toFixed(3);

execFileSync('ffmpeg', [
  '-y', '-hide_banner', '-loglevel', 'error',
  '-f', 'concat', '-safe', '0', '-i', path.join(OUT, 'quadros.txt'),
  ...entradas,
  '-filter_complex', `[0:v]fps=30,scale=1600:-2:flags=lanczos,format=yuv420p[vout];${mix}`,
  '-map', '[vout]', '-map', '[aout]', '-t', total,
  '-c:v', 'libx264', '-crf', '28', '-preset', 'slow', '-movflags', '+faststart',
  '-c:a', 'aac', '-b:a', '96k',
  saida,
], { stdio: 'inherit' });
const mb = fs.statSync(saida).size / 1e6;
console.log(lang, 'ok', saida, mb.toFixed(1), 'MB', total, 's');
