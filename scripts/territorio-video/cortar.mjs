// A partir do MP4 e da linha do tempo, gera: legendas e capítulos (.vtt), prévia, pôster e as telas das seções.
// Uso: node cortar.mjs <pt|en|es>
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const lang = process.argv[2];
const PORTAL = process.env.PORTAL ?? 'C:/Dev/Dinn/wt-captura-territorio';
const SITE = process.env.SITE_PUBLIC ?? 'C:/Dev/Dinn/dinn-site-2026/public';
const VIDEO = path.join(SITE, 'video');
const TELAS = path.join(SITE, 'territorio', 'v1');
fs.mkdirSync(TELAS, { recursive: true });
const MP4 = path.join(VIDEO, `territorio-v1-${lang}.mp4`);

const L = JSON.parse(fs.readFileSync(path.resolve('out', lang, 'linha.json'), 'utf8'));
const manifest = JSON.parse(fs.readFileSync(`${PORTAL}/lib/territorio/onboarding/narration.${lang}.json`, 'utf8'));
const texts = (await import(pathToFileURL(`${PORTAL}/locales/${lang}/pages/territory-onboarding.ts`).href)).default;
const scenes = (await import(pathToFileURL(`${PORTAL}/lib/territorio/onboarding/scenes.ts`).href)).TERRITORY_TOUR_SCENES;

// Começo do áudio de cada cena dentro do vídeo, em ms.
const start = {};
for (const p of L.plays.filter((x) => x.ev === 'playing')) {
  const id = p.src.split('/').pop().replace('.mp3', '');
  start[id] ??= Math.max(0, p.at - p.ct * 1000 - L.clique);
}
const line = (scene, id) => {
  const l = manifest.scenes[scene].lines.find((x) => x.id === id);
  return { ...l, from: start[scene] + l.startMs, to: start[scene] + l.endMs };
};
const at = (scene, id, plus = 0) => (line(scene, id).from + plus) / 1000;

const ts = (ms) => {
  const h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, s = Math.floor(ms / 1000) % 60, f = Math.round(ms % 1000);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(Math.min(f, 999)).padStart(3, '0')}`;
};

// Legendas: a pergunta digitada e a resposta falada, frase a frase.
const cues = [];
for (const scene of scenes) {
  if (!start.hasOwnProperty(scene.id)) continue;
  for (const l of scene.lines) {
    const t = line(scene.id, l.id);
    if (l.typed && t.askMs) {
      cues.push([t.from, t.from + t.askMs, `${texts.you}: ${texts.typed[l.typed]}`]);
      cues.push([t.from + (t.answerMs ?? t.askMs), t.to, texts.lines[l.id]]);
    } else cues.push([t.from, t.to, texts.lines[l.id]]);
  }
}
fs.writeFileSync(path.join(VIDEO, `territorio-v1-${lang}.vtt`), 'WEBVTT\n\n' + cues.map(([a, b, x], i) => `${i + 1}\n${ts(a)} --> ${ts(b)}\n${x}\n`).join('\n'));

const caps = [];
for (const scene of scenes) {
  if (!scene.chapter || !start.hasOwnProperty(scene.id)) continue;
  if (caps.at(-1)?.id !== scene.chapter) caps.push({ id: scene.chapter, from: start[scene.id] });
}
const fim = L.fim - L.clique;
fs.writeFileSync(path.join(VIDEO, `territorio-v1-capitulos-${lang}.vtt`), 'WEBVTT\n\n' + caps.map((c, i) => `${i + 1}\n${ts(i ? c.from : 0)} --> ${ts(caps[i + 1]?.from ?? fim)}\n${texts.chapters[c.id].title}\n`).join('\n'));

const ff = (...a) => execFileSync('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', ...a], { stdio: 'inherit' });
// Recortes (o vídeo tem 1600 × 900; a conversa ocupa x 0–360 e o cartão da direita começa em x 1300).
const MAPA = 'crop=1240:776:360:0';        // mapa, barra e cartão da direita
const CONVERSA = 'crop=1240:776:0:14';     // conversa (ficha, prioridade) e mapa
const SHARE = 'crop=592:370:1000:0,delogo=x=1:y=8:w=52:h=64,scale=1184:740:flags=lanczos'; // lista de participação, sem a projeção (selo "em validação")
const foto = (nome, t, crop) => ff('-ss', t.toFixed(2), '-i', MP4, '-frames:v', '1', '-vf', crop, '-c:v', 'libwebp', '-quality', '82', path.join(TELAS, `${nome}-${lang}.webp`));
const clipe = (nome, t, dur, crop) => {
  ff('-ss', t.toFixed(2), '-i', MP4, '-t', String(dur), '-an', '-vf', `${crop},fps=24`, '-c:v', 'libx264', '-crf', '28', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', path.join(TELAS, `${nome}-${lang}.mp4`));
  foto(nome, t + dur * 0.6, crop);
};

foto('porta-brasil', at('globo', 'globo_1', 1200), MAPA);
foto('porta-cidade', at('leitura', 'leitura_2', -300), MAPA);
foto('porta-farmacia', at('farmacia', 'farmacia_2', 2000), CONVERSA);
clipe('etapa-sinais', at('globo', 'globo_2'), 7, MAPA);
clipe('etapa-indicadores', at('leitura', 'leitura_3'), 7, MAPA);
clipe('etapa-participacao', at('espaco', 'espaco_2'), 6, SHARE);
clipe('etapa-prioridades', at('acao', 'acao_2'), 7, CONVERSA);
clipe('etapa-farmacia', at('farmacia', 'farmacia_1', 2500), 7, CONVERSA);

// Tela das listas de funcionalidades: o globo girando com os sinais e o voo até a farmácia, com fusão de 0,4 s.
const tela = path.join(TELAS, `tela-${lang}.mp4`);
ff('-ss', at('globo', 'globo_2').toFixed(2), '-t', '6.6', '-i', MP4, '-ss', at('farmacia', 'farmacia_1', 1500).toFixed(2), '-t', '7', '-i', MP4,
  '-filter_complex', `[0:v]${MAPA},fps=30,settb=AVTB[a];[1:v]${MAPA},fps=30,settb=AVTB[b];[a][b]xfade=transition=fade:duration=0.4:offset=6.2,format=yuv420p[v]`,
  '-map', '[v]', '-an', '-c:v', 'libx264', '-crf', '28', '-preset', 'slow', '-movflags', '+faststart', tela);
ff('-ss', '1', '-i', tela, '-frames:v', '1', '-c:v', 'libwebp', '-quality', '82', path.join(TELAS, `tela-${lang}.webp`));

// Prévia muda em laço: o globo, os alvos no mapa e a farmácia em 3D, com fusão de 0,4 s.
const trechos = [at('globo', 'globo_1', 0), at('acao', 'acao_2', 500), at('farmacia', 'farmacia_1', 3000)];
const previa = path.join(VIDEO, `territorio-v1-previa-${lang}.mp4`);
ff(...trechos.flatMap((t) => ['-ss', t.toFixed(2), '-t', '4.4', '-i', MP4]),
  '-filter_complex', '[0:v]fps=24,settb=AVTB[a];[1:v]fps=24,settb=AVTB[b];[2:v]fps=24,settb=AVTB[c];[a][b]xfade=transition=fade:duration=0.4:offset=4[ab];[ab][c]xfade=transition=fade:duration=0.4:offset=8,scale=1280:-2,format=yuv420p[v]',
  '-map', '[v]', '-an', '-c:v', 'libx264', '-crf', '28', '-preset', 'slow', '-movflags', '+faststart', previa);
ff('-ss', '2', '-i', previa, '-frames:v', '1', '-q:v', '4', path.join(VIDEO, `territorio-v1-previa-${lang}.jpg`));

const mb = (f) => (fs.statSync(f).size / 1e6).toFixed(2);
console.log(lang, 'legendas', cues.length, 'capítulos', caps.length, '| prévia', mb(previa), 'MB');
