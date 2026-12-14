// Desenho dos slides de dado no PDF (apresentação versão 2).
//
// Só formas e texto do pdf-lib: barras em pílula, linha com curva, rosca,
// antes e depois, cartões, tabela. Nada de imagem do gráfico: o PDF fica leve e o
// texto continua selecionável. Medidas em pixel lógico (1280×720), como o resto do
// PDF. Quem chama (presentation-pdf.ts) converte para ponto com `K`.

import {
  appendBezierCurve,
  clip,
  closePath,
  endPath,
  LineCapStyle,
  lineTo,
  moveTo,
  popGraphicsState,
  pushGraphicsState,
  rgb,
  type PDFFont,
  type PDFImage,
  type PDFPage,
} from 'pdf-lib';
import { curve } from '@/components/site/ChartKit';
import type { Para } from '@/lib/presentation-assets';
import {
  formatValue,
  niceCeil,
  type ComparacaoVisual,
  type FontesVisual,
  type GraficoVisual,
  type IndicadoresVisual,
  type LeituraVisual,
  type Natureza,
  type PassosVisual,
  type SlideVisual,
} from '@/lib/presentation-visual';
import type { VisualLabels } from '@/components/blog/PresentationVisuals';

export const K = 0.75; // pixel lógico para ponto do PDF

/** Cores da biblioteca de gráficos (Design System, seção 11.2) e dos cartões. */
export const PALETTE = {
  primary: '7008E7',
  lilac: 'C9AAF7',
  ink: '08090A',
  lime: 'E4F222',
  orange: 'FD673E',
  orangeLine: 'EE5A2F',
  soft: 'E1D0FB',
  track: 'F1EBFC',
  card: 'F6F4FB',
  border: 'E6E3EF',
  grid: 'EEEDF4',
  secondary: '5C5A6E',
  white: 'FFFFFF',
} as const;
const SERIES = [PALETTE.primary, PALETTE.lilac, PALETTE.ink, PALETTE.lime, PALETTE.orange];
const LINE_COLORS = [PALETTE.primary, PALETTE.orangeLine, PALETTE.ink];
const LINE_DASH: (number[] | undefined)[] = [undefined, [7, 6], [2, 5]];

export interface Region {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface TextStyle {
  font: 'inter' | 'display';
  size: number;
  minSize: number;
  lineHeight: number;
  color: string;
  valign?: 'top' | 'middle' | 'bottom';
  gap?: number;
}

export interface Fonts {
  inter: PDFFont;
  interBold: PDFFont;
  display: PDFFont;
}

/** Ferramentas da página atual. Tudo em pixel lógico, origem no canto superior esquerdo. */
export interface Kit {
  page: PDFPage;
  pageH: number;
  fonts: Fonts;
  /** Parágrafos com quebra de linha e redução do corpo até caber. */
  paras(paras: Para[], box: Region, style: TextStyle): void;
  /** Cartão com fundo em degradê (JPEG já embutido), usado no indicador em destaque. */
  featuredBg?: PDFImage;
  locale: string;
  labels: VisualLabels;
}

export const hex = (value: string) => {
  const n = parseInt(value, 16);
  return rgb(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
};

// ---- Formas ----
function roundPath(x: number, y: number, w: number, h: number, r: number): string {
  const q = Math.max(0, Math.min(r, w / 2, h / 2));
  return `M${x + q},${y}H${x + w - q}A${q},${q} 0 0 1 ${x + w},${y + q}V${y + h - q}A${q},${q} 0 0 1 ${x + w - q},${y + h}H${x + q}A${q},${q} 0 0 1 ${x},${y + h - q}V${y + q}A${q},${q} 0 0 1 ${x + q},${y}Z`;
}

export function rect(
  kit: Kit,
  x: number,
  y: number,
  w: number,
  h: number,
  o: { color?: string; radius?: number; opacity?: number; border?: string; borderWidth?: number; dash?: number[] },
) {
  kit.page.drawSvgPath(roundPath(x, y, w, h, o.radius ?? 0), {
    x: 0,
    y: kit.pageH,
    scale: K,
    ...(o.color ? { color: hex(o.color), opacity: o.opacity } : {}),
    ...(o.border ? { borderColor: hex(o.border), borderWidth: (o.borderWidth ?? 1) * K, borderDashArray: o.dash?.map((d) => d * K) } : {}),
  });
}

function stroke(kit: Kit, d: string, color: string, width: number, dash?: number[]) {
  kit.page.drawSvgPath(d, {
    x: 0,
    y: kit.pageH,
    scale: K,
    borderColor: hex(color),
    borderWidth: width * K,
    borderLineCap: LineCapStyle.Round,
    ...(dash ? { borderDashArray: dash.map((v) => v * K), borderDashPhase: 0 } : {}),
  });
}

function dot(kit: Kit, cx: number, cy: number, r: number, color: string) {
  kit.page.drawCircle({ x: cx * K, y: kit.pageH - cy * K, size: r * K, color: hex(color) });
}

function hline(kit: Kit, x1: number, x2: number, y: number, color: string, width = 1) {
  kit.page.drawLine({
    start: { x: x1 * K, y: kit.pageH - y * K },
    end: { x: x2 * K, y: kit.pageH - y * K },
    thickness: width * K,
    color: hex(color),
  });
}

/** Retângulo arredondado como máscara: o que for desenhado depois fica dentro. */
function withClip(kit: Kit, x: number, y: number, w: number, h: number, r: number, draw: () => void) {
  const q = Math.min(r, w / 2, h / 2);
  const c = 0.5523 * q;
  const X = (v: number) => v * K;
  const Y = (v: number) => kit.pageH - v * K;
  kit.page.pushOperators(
    pushGraphicsState(),
    moveTo(X(x + q), Y(y)),
    lineTo(X(x + w - q), Y(y)),
    appendBezierCurve(X(x + w - q + c), Y(y), X(x + w), Y(y + q - c), X(x + w), Y(y + q)),
    lineTo(X(x + w), Y(y + h - q)),
    appendBezierCurve(X(x + w), Y(y + h - q + c), X(x + w - q + c), Y(y + h), X(x + w - q), Y(y + h)),
    lineTo(X(x + q), Y(y + h)),
    appendBezierCurve(X(x + q - c), Y(y + h), X(x), Y(y + h - q + c), X(x), Y(y + h - q)),
    lineTo(X(x), Y(y + q)),
    appendBezierCurve(X(x), Y(y + q - c), X(x + q - c), Y(y), X(x + q), Y(y)),
    closePath(),
    clip(),
    endPath(),
  );
  draw();
  kit.page.pushOperators(popGraphicsState());
}

// ---- Texto de uma linha ----
function width(kit: Kit, text: string, size: number, font: PDFFont) {
  return font.widthOfTextAtSize(text, size);
}

/** Corta o texto com reticências até caber em `maxW`. */
function clipText(kit: Kit, text: string, size: number, font: PDFFont, maxW: number): string {
  if (width(kit, text, size, font) <= maxW) return text;
  let out = text;
  while (out.length > 1 && width(kit, `${out}…`, size, font) > maxW) out = out.slice(0, -1);
  return `${out.trimEnd()}…`;
}

function text(
  kit: Kit,
  value: string,
  x: number,
  baseline: number,
  size: number,
  font: PDFFont,
  color: string,
  align: 'left' | 'center' | 'right' = 'left',
) {
  const w = width(kit, value, size, font);
  const left = align === 'left' ? x : align === 'center' ? x - w / 2 : x - w;
  kit.page.drawText(value, { x: left * K, y: kit.pageH - baseline * K, size: size * K, font, color: hex(color) });
}

const plain = (value: string): Para[] => [{ runs: [{ text: value }] }];

// ---- Rodapé do gráfico: período · base · fonte · natureza ----
export function drawChartFoot(
  kit: Kit,
  box: Region,
  meta: { periodo: string; base?: string; fonte: string; natureza: Natureza },
) {
  const L = kit.labels;
  const runs: Para['runs'] = [{ text: `${L.period}:`, strong: true }, { text: ` ${meta.periodo}  ·  ` }];
  if (meta.base) runs.push({ text: `${L.base}:`, strong: true }, { text: ` ${meta.base}  ·  ` });
  runs.push({ text: `${L.source}:`, strong: true }, { text: ` ${meta.fonte}  ·  ` });
  runs.push({ text: meta.natureza === 'observado' ? L.observed : L.estimated, strong: true });
  kit.paras([{ runs }], box, { font: 'inter', size: 14, minSize: 10, lineHeight: 1.4, color: PALETTE.secondary, valign: 'bottom' });
}

// ---- Gráficos ----
function drawBars(kit: Kit, v: Extract<GraficoVisual, { tipo: 'barras' }>, R: Region) {
  const n = v.itens.length;
  const pitch = Math.min(78, R.h / n);
  const top = R.y + Math.max(0, (R.h - pitch * n) / 2);
  const max = Math.max(...v.itens.map((i) => i.valor), 1e-9);
  v.itens.forEach((item, i) => {
    const y = top + i * pitch;
    const value = formatValue(item.valor, v.unidade, kit.locale);
    const valueW = width(kit, value, 20, kit.fonts.interBold);
    text(kit, clipText(kit, item.nome, 20, kit.fonts.inter, R.w - valueW - 16), R.x, y + 22, 20, kit.fonts.inter, PALETTE.ink);
    text(kit, value, R.x + R.w, y + 22, 20, kit.fonts.interBold, PALETTE.ink, 'right');
    rect(kit, R.x, y + 34, R.w, 14, { color: PALETTE.track, radius: 7 });
    rect(kit, R.x, y + 34, Math.max(14, (R.w * item.valor) / max), 14, { color: item.destaque ? PALETTE.orange : PALETTE.primary, radius: 7 });
  });
}

function arcPath(cx: number, cy: number, r: number, a0: number, a1: number): string {
  const pol = (a: number) => {
    const t = ((a - 90) * Math.PI) / 180;
    return [cx + r * Math.cos(t), cy + r * Math.sin(t)];
  };
  const [x0, y0] = pol(a0);
  const [x1, y1] = pol(a1);
  return `M${x0},${y0}A${r},${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1},${y1}`;
}

function drawDonut(kit: Kit, v: Extract<GraficoVisual, { tipo: 'rosca' }>, R: Region) {
  const sw = 36;
  const r = Math.min(R.h / 2 - sw / 2 - 4, 150);
  const cx = R.x + r + sw / 2 + 4;
  const cy = R.y + R.h / 2;
  const total = v.itens.reduce((sum, i) => sum + i.valor, 0) || 1;
  const gap = v.itens.length > 1 ? ((sw + 8) / r) * (180 / Math.PI) : 0;
  let a = 0;
  v.itens.forEach((item, i) => {
    const span = (item.valor / total) * 360;
    const a0 = a + gap / 2;
    const a1 = Math.min(Math.max(a0 + 1, a + span - gap / 2), a0 + 359.9);
    a += span;
    stroke(kit, arcPath(cx, cy, r, a0, a1), SERIES[i % 5], sw);
  });
  if (v.total) {
    text(kit, clipText(kit, v.total.valor, 44, kit.fonts.display, r * 1.5), cx, cy + 8, 44, kit.fonts.display, PALETTE.ink, 'center');
    text(kit, clipText(kit, v.total.rotulo, 15, kit.fonts.inter, r * 1.5), cx, cy + 34, 15, kit.fonts.inter, PALETTE.secondary, 'center');
  }
  // Legenda: ponto, nome e parte do todo.
  const lx = cx + r + sw / 2 + 48;
  const lw = R.x + R.w - lx;
  const pitch = Math.min(52, R.h / v.itens.length);
  const top = cy - (pitch * v.itens.length) / 2;
  v.itens.forEach((item, i) => {
    const y = top + i * pitch + pitch / 2;
    const pct = `${((item.valor / total) * 100).toLocaleString(kit.locale, { maximumFractionDigits: 1 })}%`;
    dot(kit, lx + 6, y, 6, SERIES[i % 5]);
    const pw = width(kit, pct, 18, kit.fonts.interBold);
    text(kit, clipText(kit, item.nome, 18, kit.fonts.inter, lw - pw - 36), lx + 22, y + 6, 18, kit.fonts.inter, PALETTE.ink);
    text(kit, pct, lx + lw, y + 6, 18, kit.fonts.interBold, PALETTE.ink, 'right');
  });
}

function drawLine(kit: Kit, v: Extract<GraficoVisual, { tipo: 'linha' }>, R: Region) {
  const f = (n: number) => formatValue(n, v.unidade, kit.locale);
  const legend = v.series.length > 1;
  const left = R.x + 74;
  const right = R.x + R.w - 14;
  const top = R.y + 44;
  const bottom = R.y + R.h - (legend ? 76 : 40);
  const n = v.eixo.length;
  const maxRaw = Math.max(...v.series.flatMap((s) => s.valores), 1e-9);
  const ceil = niceCeil(maxRaw);
  const X = (i: number) => left + 6 + (i / (n - 1)) * (right - left - 12);
  const Y = (value: number) => top + (1 - value / ceil) * (bottom - top);

  [0, ceil / 2, ceil].forEach((t) => {
    hline(kit, left, right, Y(t), PALETTE.grid);
    text(kit, f(t), left - 12, Y(t) + 5, 14, kit.fonts.inter, PALETTE.secondary, 'right');
  });

  const pts = v.series.map((s) => s.valores.map((value, i) => [X(i), Y(value)] as [number, number]));
  // Só a série em foco recebe preenchimento.
  const lead = pts[0];
  kit.page.drawSvgPath(`${curve(lead)}L${X(n - 1)},${Y(0)}L${X(0)},${Y(0)}Z`, {
    x: 0,
    y: kit.pageH,
    scale: K,
    color: hex(PALETTE.primary),
    opacity: 0.14,
  });
  v.series.forEach((_, k) => stroke(kit, curve(pts[k]), LINE_COLORS[k % 3], 2.5, LINE_DASH[k % 3]));

  // Rótulos do eixo: no máximo 6, sempre o último.
  const step = Math.ceil(n / 6);
  const shown: number[] = [];
  for (let i = 0; i < n; i += step) shown.push(i);
  if (shown[shown.length - 1] !== n - 1) {
    if (n - 1 - shown[shown.length - 1] < step / 2) shown[shown.length - 1] = n - 1;
    else shown.push(n - 1);
  }
  shown.forEach((i) => {
    const a = i === 0 ? 'left' : i === n - 1 ? 'right' : 'center';
    const lx = i === 0 ? X(i) - 6 : i === n - 1 ? X(i) + 6 : X(i);
    text(kit, clipText(kit, v.eixo[i], 14, kit.fonts.inter, 110), lx, bottom + 26, 14, kit.fonts.inter, PALETTE.secondary, a);
  });

  if (!legend) {
    // Rótulo só na ponta da série em foco.
    const [px, py] = lead[n - 1];
    const label = f(v.series[0].valores[n - 1]);
    const lw = width(kit, label, 15, kit.fonts.interBold) + 28;
    const cx = Math.min(px, right - lw / 2 + 8);
    rect(kit, cx - lw / 2, py - 46, lw, 30, { color: PALETTE.ink, radius: 15 });
    text(kit, label, cx, py - 26, 15, kit.fonts.interBold, PALETTE.white, 'center');
    dot(kit, px, py, 7, PALETTE.white);
    dot(kit, px, py, 5, PALETTE.primary);
  } else {
    // Legenda com o traço de cada série e o último valor.
    let x = R.x;
    const y = R.y + R.h - 14;
    v.series.forEach((s, k) => {
      const last = f(s.valores[n - 1]);
      const label = `${s.nome}  ${last}`;
      const dash = LINE_DASH[k % 3];
      stroke(kit, `M${x},${y - 5}L${x + 26},${y - 5}`, LINE_COLORS[k % 3], 2.5, dash);
      const maxLabel = Math.max(80, (R.w - 3 * 40) / v.series.length);
      const clipped = clipText(kit, label, 15, kit.fonts.inter, maxLabel);
      text(kit, clipped, x + 34, y, 15, kit.fonts.inter, PALETTE.ink);
      x += 34 + width(kit, clipped, 15, kit.fonts.inter) + 28;
    });
  }
}

function drawBeforeAfter(kit: Kit, v: Extract<GraficoVisual, { tipo: 'antes_depois' }>, R: Region) {
  const pillH = 52;
  const labelsH = 62;
  const baseY = R.y + R.h - pillH - 20 - labelsH;
  const maxBar = baseY - R.y - 56;
  const top = niceCeil(Math.max(v.antes.valor, v.depois.valor));
  const colW = Math.min(230, (R.w - 90) / 2);
  const gap = R.w - colW * 2;
  const sides = [
    { side: v.antes, tag: kit.labels.before, color: PALETTE.soft, x: R.x + gap / 4 },
    { side: v.depois, tag: kit.labels.after, color: PALETTE.primary, x: R.x + gap / 4 + colW + gap / 2 },
  ];
  sides.forEach(({ side, tag, color, x }) => {
    const h = Math.max(6, (side.valor / top) * maxBar);
    const value = formatValue(side.valor, v.unidade, kit.locale);
    rect(kit, x, baseY - h, colW, h + 40, { color, radius: 22 });
    // Cobre a base arredondada: a barra só tem o topo redondo.
    rect(kit, x - 1, baseY, colW + 2, 46, { color: PALETTE.white });
    text(kit, value, x + colW / 2, baseY - h - 14, 40, kit.fonts.display, PALETTE.ink, 'center');
    text(kit, tag, x + colW / 2, baseY + 28, 17, kit.fonts.interBold, PALETTE.ink, 'center');
    text(kit, clipText(kit, side.rotulo, 17, kit.fonts.inter, colW + 40), x + colW / 2, baseY + 52, 17, kit.fonts.inter, PALETTE.secondary, 'center');
  });
  hline(kit, R.x, R.x + R.w, baseY, PALETTE.border);
  // A diferença em destaque: ganho em lime, queda em laranja, texto preto.
  const falling = /^\s*[-−–]/.test(v.diferenca);
  const diff = clipText(kit, v.diferenca, 30, kit.fonts.display, R.w - 220);
  const label = kit.labels.difference;
  const pw = width(kit, label, 16, kit.fonts.inter) + width(kit, diff, 30, kit.fonts.display) + 64;
  const px = R.x + (R.w - pw) / 2;
  const py = R.y + R.h - pillH;
  rect(kit, px, py, pw, pillH, { color: falling ? PALETTE.orange : PALETTE.lime, radius: pillH / 2 });
  text(kit, label, px + 26, py + 33, 16, kit.fonts.inter, PALETTE.ink);
  text(kit, diff, px + pw - 26, py + 37, 30, kit.fonts.display, PALETTE.ink, 'right');
}

export function drawGrafico(kit: Kit, v: GraficoVisual, R: Region) {
  // O rodapé usa as duas últimas linhas da região; o gráfico fica acima.
  const foot: Region = { x: R.x, y: R.y + R.h - 44, w: R.w, h: 44 };
  const body: Region = { x: R.x, y: R.y, w: R.w, h: R.h - 60 };
  switch (v.tipo) {
    case 'barras':
      drawBars(kit, v, body);
      break;
    case 'linha':
      drawLine(kit, v, body);
      break;
    case 'rosca':
      drawDonut(kit, v, body);
      break;
    case 'antes_depois':
      drawBeforeAfter(kit, v, body);
      break;
  }
  drawChartFoot(kit, foot, v);
}

// ---- Indicadores ----
export function drawIndicadores(kit: Kit, v: IndicadoresVisual, R: Region) {
  const foot: Region = { x: R.x, y: R.y + R.h - 44, w: R.w, h: 44 };
  const n = v.itens.length;
  const gap = 18;
  const rows = Math.ceil(n / 2);
  const cw = (R.w - gap) / 2;
  const area = R.h - 60;
  const ch = Math.min(210, (area - gap * (rows - 1)) / rows);
  const top = R.y + Math.max(0, (area - (ch * rows + gap * (rows - 1))) / 2);
  const featured = Math.max(0, v.itens.findIndex((i) => i.destaque));
  v.itens.forEach((item, i) => {
    const x = R.x + (i % 2) * (cw + gap);
    const y = top + Math.floor(i / 2) * (ch + gap);
    const feat = i === featured;
    const ink = feat ? PALETTE.white : PALETTE.ink;
    const sub = feat ? 'E9E9EA' : PALETTE.secondary;
    if (feat && kit.featuredBg) {
      withClip(kit, x, y, cw, ch, 28, () => {
        kit.page.drawImage(kit.featuredBg!, { x: x * K, y: kit.pageH - (y + ch) * K, width: cw * K, height: ch * K });
      });
    } else {
      rect(kit, x, y, cw, ch, { color: feat ? PALETTE.primary : PALETTE.card, radius: 28 });
    }
    const inner = { x: x + 24, w: cw - 48 };
    kit.paras(plain(item.valor), { x: inner.x, y: y + 18, w: inner.w, h: 62 }, { font: 'display', size: 52, minSize: 26, lineHeight: 1.05, color: ink, valign: 'top' });
    kit.paras(plain(item.rotulo), { x: inner.x, y: y + 88, w: inner.w, h: item.nota ? 44 : 70 }, { font: 'inter', size: 18, minSize: 12, lineHeight: 1.25, color: ink, valign: 'top' });
    if (item.nota) {
      kit.paras(plain(item.nota), { x: inner.x, y: y + 134, w: inner.w, h: ch - 134 - 14 }, { font: 'inter', size: 15, minSize: 10, lineHeight: 1.3, color: sub, valign: 'top' });
    }
  });
  drawChartFoot(kit, foot, v);
}

// ---- Comparação ----
export function drawComparacao(kit: Kit, v: ComparacaoVisual, R: Region) {
  const gap = 18;
  const cw = (R.w - gap) / 2;
  const h = Math.min(R.h - 20, 340);
  const top = R.y + (R.h - h) / 2;
  v.colunas.forEach((col, i) => {
    const x = R.x + i * (cw + gap);
    rect(kit, x, top, cw, h, { color: i === 1 ? PALETTE.track : PALETTE.card, radius: 28 });
    kit.paras(plain(col.titulo), { x: x + 26, y: top + 24, w: cw - 52, h: 70 }, { font: 'display', size: 26, minSize: 16, lineHeight: 1.15, color: PALETTE.ink, valign: 'top' });
    kit.paras(
      col.itens.map((item) => ({ runs: [{ text: item }], bullet: true })),
      { x: x + 26, y: top + 104, w: cw - 52, h: h - 104 - 24 },
      { font: 'inter', size: 18, minSize: 11, lineHeight: 1.4, color: PALETTE.ink, valign: 'top', gap: 12 },
    );
  });
}

// ---- Passos ----
export function drawPassos(kit: Kit, v: PassosVisual, R: Region) {
  const gap = 16;
  const ch = Math.min(138, (R.h - gap * 2) / 3);
  const top = R.y + (R.h - (ch * 3 + gap * 2)) / 2;
  v.itens.forEach((item, i) => {
    const y = top + i * (ch + gap);
    rect(kit, R.x, y, R.w, ch, { color: PALETTE.card, radius: 28 });
    dot(kit, R.x + 54, y + ch / 2, 24, PALETTE.primary);
    text(kit, String(i + 1), R.x + 54, y + ch / 2 + 10, 28, kit.fonts.display, PALETTE.white, 'center');
    kit.paras(plain(item.titulo), { x: R.x + 100, y: y + 16, w: R.w - 124, h: 34 }, { font: 'display', size: 26, minSize: 16, lineHeight: 1.1, color: PALETTE.ink, valign: 'top' });
    kit.paras(plain(item.texto), { x: R.x + 100, y: y + 54, w: R.w - 124, h: ch - 54 - 12 }, { font: 'inter', size: 17, minSize: 11, lineHeight: 1.35, color: PALETTE.secondary, valign: 'top' });
  });
}

// ---- Leitura: sinal, o que significa, o que fazer ----
export function drawLeitura(kit: Kit, v: LeituraVisual, R: Region) {
  const cols = [0.3, 0.38, 0.32];
  const pad = 14;
  const xs: number[] = [];
  let acc = R.x;
  cols.forEach((c) => {
    xs.push(acc);
    acc += R.w * c;
  });
  const heads = [kit.labels.signal, kit.labels.meaning, kit.labels.action];
  const headH = 40;
  heads.forEach((h, i) => text(kit, h, xs[i], R.y + 24, 15, kit.fonts.interBold, PALETTE.secondary));
  const rowH = Math.min(112, (R.h - headH) / v.linhas.length);
  const top = R.y + headH;
  v.linhas.forEach((row, r) => {
    const y = top + r * rowH;
    hline(kit, R.x, R.x + R.w, y, PALETTE.border);
    const cells = [row.sinal, row.significa, row.acao];
    cells.forEach((cell, i) => {
      kit.paras(
        [{ runs: [{ text: cell, strong: i === 0 }] }],
        { x: xs[i], y: y + 12, w: R.w * cols[i] - pad, h: rowH - 20 },
        { font: 'inter', size: 18, minSize: 11, lineHeight: 1.3, color: PALETTE.ink, valign: 'top' },
      );
    });
  });
  hline(kit, R.x, R.x + R.w, top + rowH * v.linhas.length, PALETTE.border);
}

// ---- Fontes ----
export function drawFontes(kit: Kit, v: FontesVisual, R: Region) {
  const gap = 14;
  const sw = (R.w - gap * 2) / 3;
  const stats = [
    { value: String(v.fatos), label: kit.labels.verifiedFacts },
    { value: String(v.fontes), label: kit.labels.sources },
    { value: v.periodo, label: kit.labels.period },
  ];
  stats.forEach((s, i) => {
    const x = R.x + i * (sw + gap);
    rect(kit, x, R.y, sw, 104, { color: PALETTE.white, radius: 24 });
    kit.paras(plain(s.value), { x: x + 20, y: R.y + 14, w: sw - 40, h: 52 }, { font: 'display', size: 38, minSize: 16, lineHeight: 1.1, color: PALETTE.ink, valign: 'top' });
    text(kit, clipText(kit, s.label, 14, kit.fonts.inter, sw - 40), x + 20, R.y + 90, 14, kit.fonts.inter, PALETTE.secondary);
  });
  const top = R.y + 104 + 24;
  const avail = R.h - 104 - 24;
  const n = v.itens.length;
  const cols = n > 8 ? 2 : 1;
  const per = Math.ceil(n / cols);
  const cw = (R.w - (cols - 1) * 24) / cols;
  const pitch = Math.min(52, avail / per);
  v.itens.forEach((item, i) => {
    const col = Math.floor(i / per);
    const row = i % per;
    const x = R.x + col * (cw + 24);
    const y = top + row * pitch;
    hline(kit, x, x + cw, y, PALETTE.border);
    const size = Math.max(10, Math.min(16, pitch * 0.36));
    kit.paras(
      [{ runs: [{ text: item.chamada, strong: true }, { text: `  ${item.titulo}` }] }],
      { x, y: y + 6, w: cw, h: pitch - 8 },
      { font: 'inter', size, minSize: 8, lineHeight: 1.25, color: PALETTE.ink, valign: 'top' },
    );
  });
}

export function drawVisual(kit: Kit, visual: SlideVisual, R: Region) {
  switch (visual.kind) {
    case 'indicadores':
      return drawIndicadores(kit, visual, R);
    case 'grafico':
      return drawGrafico(kit, visual, R);
    case 'comparacao':
      return drawComparacao(kit, visual, R);
    case 'passos':
      return drawPassos(kit, visual, R);
    case 'leitura':
      return drawLeitura(kit, visual, R);
    case 'fontes':
      return drawFontes(kit, visual, R);
  }
}
