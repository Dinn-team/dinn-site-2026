// Desenho dos slides de dado no PPTX (apresentação versão 2).
//
// Barras, linha e rosca saem como gráfico nativo do PowerPoint (os dados ficam
// editáveis). Antes e depois também é gráfico nativo, com a diferença em uma
// pílula ao lado. Cartões, passos, comparação, leitura e fontes saem como formas e
// tabela, sempre com texto editável. Medidas em pixel lógico (1280×720).

import type pptxgen from 'pptxgenjs';
import type { VisualLabels } from '@/components/blog/PresentationVisuals';
import {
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

const FONT = 'Arial';
const IN = 1 / 96;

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
  deep: '3D0A82',
} as const;
const SERIES = [PALETTE.primary, PALETTE.lilac, PALETTE.ink, PALETTE.lime, PALETTE.orange];
const LINE_COLORS = [PALETTE.primary, PALETTE.orangeLine, PALETTE.ink];

export interface Region {
  x: number;
  y: number;
  w: number;
  h: number;
}

type TextRun = { text: string; options: pptxgen.TextPropsOptions };

export interface TextOpts {
  size: number;
  color: string;
  valign?: 'top' | 'middle' | 'bottom';
  lineHeight?: number;
  gap?: number;
  align?: 'left' | 'right' | 'center';
  link?: string;
  bold?: boolean;
}

export interface PptxKit {
  pptx: pptxgen;
  slide: pptxgen.Slide;
  /** Caixa de texto editável (o mesmo ajuste do resto do arquivo). */
  text(content: TextRun[] | string, box: Region, o: TextOpts): void;
  labels: VisualLabels;
  locale: string;
}

const px = (value: number) => value * IN;
const box = (r: Region) => ({ x: px(r.x), y: px(r.y), w: px(r.w), h: px(r.h) });

/** Formato de número do Office: o número do PowerPoint mais a unidade como texto fixo. */
export function numberFormat(unidade: string): string {
  const u = unidade.trim().replace(/"/g, '');
  if (!u) return 'General';
  if (u === '%') return 'General"%"';
  const money = /^R\$\s*(.*)$/.exec(u);
  if (money) return `"R$ "General${money[1] ? `" ${money[1]}"` : ''}`;
  return `General" ${u}"`;
}

function roundRect(kit: PptxKit, r: Region, color: string, radius = 28) {
  kit.slide.addShape(kit.pptx.ShapeType.roundRect, {
    ...box(r),
    fill: { color },
    line: { type: 'none' },
    rectRadius: px(Math.min(radius, r.w / 2, r.h / 2)),
  });
}

function ellipse(kit: PptxKit, cx: number, cy: number, d: number, color: string) {
  kit.slide.addShape(kit.pptx.ShapeType.ellipse, {
    x: px(cx - d / 2),
    y: px(cy - d / 2),
    w: px(d),
    h: px(d),
    fill: { color },
    line: { type: 'none' },
  });
}

const run = (text: string, options: pptxgen.TextPropsOptions = {}): TextRun => ({ text, options });

// ---- Rodapé do gráfico: período · base · fonte · natureza ----
function chartFoot(kit: PptxKit, r: Region, meta: { periodo: string; base?: string; fonte: string; natureza: Natureza }) {
  const L = kit.labels;
  const runs: TextRun[] = [run(`${L.period}:`, { bold: true }), run(` ${meta.periodo}  ·  `)];
  if (meta.base) runs.push(run(`${L.base}:`, { bold: true }), run(` ${meta.base}  ·  `));
  runs.push(run(`${L.source}:`, { bold: true }), run(` ${meta.fonte}  ·  `));
  runs.push(run(meta.natureza === 'observado' ? L.observed : L.estimated, { bold: true }));
  kit.text(runs, r, { size: 14, color: PALETTE.secondary, valign: 'bottom', lineHeight: 1.2 });
}

// ---- Gráficos nativos ----
const axisText = { catAxisLabelFontFace: FONT, valAxisLabelFontFace: FONT, catAxisLabelColor: PALETTE.secondary, valAxisLabelColor: PALETTE.secondary };

function chartBars(kit: PptxKit, v: Extract<GraficoVisual, { tipo: 'barras' }>, r: Region) {
  const max = Math.max(...v.itens.map((i) => i.valor), 1e-9);
  kit.slide.addChart(
    kit.pptx.ChartType.bar,
    [{ name: v.unidade || kit.labels.valueCol, labels: v.itens.map((i) => i.nome), values: v.itens.map((i) => i.valor) }],
    {
      ...box(r),
      barDir: 'bar',
      catAxisOrientation: 'maxMin',
      barGapWidthPct: 70,
      chartColors: v.itens.map((i) => (i.destaque ? PALETTE.orange : PALETTE.primary)),
      showLegend: false,
      showValue: true,
      dataLabelPosition: 'outEnd',
      dataLabelFormatCode: numberFormat(v.unidade),
      dataLabelFontFace: FONT,
      dataLabelFontSize: 14,
      dataLabelFontBold: true,
      dataLabelColor: PALETTE.ink,
      valAxisHidden: true,
      valAxisMinVal: 0,
      valAxisMaxVal: max * 1.25,
      valGridLine: { style: 'none' },
      catGridLine: { style: 'none' },
      catAxisLabelFontSize: 14,
      catAxisLabelColor: PALETTE.ink,
      catAxisLabelFontFace: FONT,
    } as unknown as pptxgen.IChartOpts,
  );
}

function chartLine(kit: PptxKit, v: Extract<GraficoVisual, { tipo: 'linha' }>, r: Region) {
  const ceil = niceCeil(Math.max(...v.series.flatMap((s) => s.valores), 1e-9));
  // Um tipo de gráfico por série: assim cada uma tem o seu traço (contínuo, tracejado, pontilhado).
  const dashes = ['solid', 'dash', 'sysDot'] as const;
  const types = v.series.map((s, k) => ({
    type: kit.pptx.ChartType.line,
    data: [{ name: s.nome, labels: v.eixo, values: s.valores }],
    options: {
      chartColors: [LINE_COLORS[k % 3]],
      lineSize: 3,
      lineDash: dashes[k % 3],
      lineDataSymbol: 'none',
      lineSmooth: true,
    },
  }));
  // Vários tipos no mesmo gráfico: a chamada leva só (tipos, opções), sem o `data` do tipo único.
  const addMulti = kit.slide.addChart as unknown as (types: unknown, options: unknown) => void;
  addMulti.call(kit.slide, types, {
    ...box(r),
    ...axisText,
    showLegend: v.series.length > 1,
    legendPos: 'b',
    legendFontFace: FONT,
    legendFontSize: 14,
    legendColor: PALETTE.ink,
    valAxisMinVal: 0,
    valAxisMaxVal: ceil,
    valAxisMajorUnit: ceil / 2,
    valAxisLabelFormatCode: numberFormat(v.unidade),
    valAxisLabelFontSize: 13,
    catAxisLabelFontSize: 13,
    valGridLine: { color: PALETTE.grid, size: 1 },
    catGridLine: { style: 'none' },
    valAxisLineShow: false,
  });
}

function chartDonut(kit: PptxKit, v: Extract<GraficoVisual, { tipo: 'rosca' }>, r: Region) {
  const total = v.itens.reduce((sum, i) => sum + i.valor, 0) || 1;
  const size = Math.min(r.h, r.w * 0.55);
  const donut: Region = { x: r.x, y: r.y + (r.h - size) / 2, w: size, h: size };
  kit.slide.addChart(
    kit.pptx.ChartType.doughnut,
    [{ name: v.unidade || kit.labels.valueCol, labels: v.itens.map((i) => i.nome), values: v.itens.map((i) => i.valor) }],
    {
      ...box(donut),
      holeSize: 64,
      chartColors: v.itens.map((_, i) => SERIES[i % 5]),
      showLegend: false,
      showPercent: false,
      showValue: false,
      showLabel: false,
      showTitle: false,
      dataBorder: { pt: 3, color: PALETTE.white },
      layout: { x: 0.02, y: 0.02, w: 0.96, h: 0.96 },
    } as unknown as pptxgen.IChartOpts,
  );
  if (v.total) {
    kit.text(v.total.valor, { x: donut.x + size * 0.2, y: donut.y + size / 2 - 40, w: size * 0.6, h: 52 }, { size: 40, color: PALETTE.ink, align: 'center', valign: 'middle' });
    kit.text(v.total.rotulo, { x: donut.x + size * 0.2, y: donut.y + size / 2 + 12, w: size * 0.6, h: 28 }, { size: 15, color: PALETTE.secondary, align: 'center', valign: 'top' });
  }
  // Legenda própria: ponto, nome e parte do todo. Texto editável, sem depender do Office.
  const lx = donut.x + size + 36;
  const lw = r.x + r.w - lx;
  const pitch = Math.min(52, r.h / v.itens.length);
  const top = r.y + r.h / 2 - (pitch * v.itens.length) / 2;
  v.itens.forEach((item, i) => {
    const y = top + i * pitch;
    const pct = `${((item.valor / total) * 100).toLocaleString(kit.locale, { maximumFractionDigits: 1 })}%`;
    ellipse(kit, lx + 6, y + pitch / 2, 12, SERIES[i % 5]);
    kit.text(item.nome, { x: lx + 24, y, w: lw - 24 - 74, h: pitch }, { size: 18, color: PALETTE.ink, valign: 'middle' });
    kit.text(pct, { x: lx + lw - 70, y, w: 70, h: pitch }, { size: 18, color: PALETTE.ink, valign: 'middle', align: 'right', bold: true });
  });
}

function chartBeforeAfter(kit: PptxKit, v: Extract<GraficoVisual, { tipo: 'antes_depois' }>, r: Region) {
  const pillH = 52;
  const top = niceCeil(Math.max(v.antes.valor, v.depois.valor));
  const chart: Region = { x: r.x, y: r.y, w: r.w, h: r.h - pillH - 16 };
  kit.slide.addChart(
    kit.pptx.ChartType.bar,
    [
      {
        name: v.unidade || kit.labels.valueCol,
        labels: [`${kit.labels.before}: ${v.antes.rotulo}`, `${kit.labels.after}: ${v.depois.rotulo}`],
        values: [v.antes.valor, v.depois.valor],
      },
    ],
    {
      ...box(chart),
      barDir: 'col',
      barGapWidthPct: 45,
      chartColors: [PALETTE.soft, PALETTE.primary],
      showLegend: false,
      showValue: true,
      dataLabelPosition: 'outEnd',
      dataLabelFormatCode: numberFormat(v.unidade),
      dataLabelFontFace: FONT,
      dataLabelFontSize: 22,
      dataLabelColor: PALETTE.ink,
      valAxisHidden: true,
      valAxisMinVal: 0,
      valAxisMaxVal: top * 1.1,
      valGridLine: { style: 'none' },
      catGridLine: { style: 'none' },
      catAxisLabelFontSize: 15,
      catAxisLabelColor: PALETTE.ink,
      catAxisLabelFontFace: FONT,
    } as unknown as pptxgen.IChartOpts,
  );
  // A diferença em destaque: ganho em lime, queda em laranja, texto preto.
  const falling = /^\s*[-−–]/.test(v.diferenca);
  const pw = 360;
  kit.slide.addText(
    [run(`${kit.labels.difference}  `, { fontSize: 14 }), run(v.diferenca, { fontSize: 24, bold: true })],
    {
      x: px(r.x + (r.w - pw) / 2),
      y: px(r.y + r.h - pillH),
      w: px(pw),
      h: px(pillH),
      shape: kit.pptx.ShapeType.roundRect,
      rectRadius: px(pillH / 2),
      fill: { color: falling ? PALETTE.orange : PALETTE.lime },
      line: { type: 'none' },
      color: PALETTE.ink,
      fontFace: FONT,
      align: 'center',
      valign: 'middle',
      margin: 0,
    },
  );
}

export function drawGrafico(kit: PptxKit, v: GraficoVisual, r: Region) {
  const foot: Region = { x: r.x, y: r.y + r.h - 44, w: r.w, h: 44 };
  const body: Region = { x: r.x, y: r.y, w: r.w, h: r.h - 60 };
  switch (v.tipo) {
    case 'barras':
      chartBars(kit, v, body);
      break;
    case 'linha':
      chartLine(kit, v, body);
      break;
    case 'rosca':
      chartDonut(kit, v, body);
      break;
    case 'antes_depois':
      chartBeforeAfter(kit, v, body);
      break;
  }
  chartFoot(kit, foot, v);
}

// ---- Indicadores ----
function drawIndicadores(kit: PptxKit, v: IndicadoresVisual, r: Region) {
  const gap = 18;
  const rows = Math.ceil(v.itens.length / 2);
  const cw = (r.w - gap) / 2;
  const area = r.h - 60;
  const ch = Math.min(210, (area - gap * (rows - 1)) / rows);
  const top = r.y + Math.max(0, (area - (ch * rows + gap * (rows - 1))) / 2);
  const featured = Math.max(0, v.itens.findIndex((i) => i.destaque));
  v.itens.forEach((item, i) => {
    const x = r.x + (i % 2) * (cw + gap);
    const y = top + Math.floor(i / 2) * (ch + gap);
    const feat = i === featured;
    const ink = feat ? PALETTE.white : PALETTE.ink;
    roundRect(kit, { x, y, w: cw, h: ch }, feat ? PALETTE.deep : PALETTE.card);
    kit.text(item.valor, { x: x + 24, y: y + 18, w: cw - 48, h: 62 }, { size: 48, color: ink, valign: 'top', lineHeight: 1 });
    kit.text(item.rotulo, { x: x + 24, y: y + 88, w: cw - 48, h: item.nota ? 44 : 70 }, { size: 18, color: ink, valign: 'top', lineHeight: 1.1 });
    if (item.nota) {
      kit.text(item.nota, { x: x + 24, y: y + 134, w: cw - 48, h: ch - 134 - 14 }, { size: 15, color: feat ? 'E9E9EA' : PALETTE.secondary, valign: 'top', lineHeight: 1.1 });
    }
  });
  chartFoot(kit, { x: r.x, y: r.y + r.h - 44, w: r.w, h: 44 }, v);
}

// ---- Comparação ----
function drawComparacao(kit: PptxKit, v: ComparacaoVisual, r: Region) {
  const gap = 18;
  const cw = (r.w - gap) / 2;
  const h = Math.min(r.h - 20, 340);
  const top = r.y + (r.h - h) / 2;
  v.colunas.forEach((col, i) => {
    const x = r.x + i * (cw + gap);
    roundRect(kit, { x, y: top, w: cw, h }, i === 1 ? PALETTE.track : PALETTE.card);
    kit.text(col.titulo, { x: x + 26, y: top + 24, w: cw - 52, h: 70 }, { size: 24, color: PALETTE.ink, valign: 'top', lineHeight: 1.05 });
    const runs: TextRun[] = col.itens.map((item, j) => ({
      text: item,
      options: { bullet: { characterCode: '2022', indent: 18 }, breakLine: j < col.itens.length - 1 },
    }));
    kit.text(runs, { x: x + 26, y: top + 104, w: cw - 52, h: h - 104 - 24 }, { size: 17, color: PALETTE.ink, valign: 'top', lineHeight: 1.15, gap: 10 });
  });
}

// ---- Passos ----
function drawPassos(kit: PptxKit, v: PassosVisual, r: Region) {
  const gap = 16;
  const ch = Math.min(138, (r.h - gap * 2) / 3);
  const top = r.y + (r.h - (ch * 3 + gap * 2)) / 2;
  v.itens.forEach((item, i) => {
    const y = top + i * (ch + gap);
    roundRect(kit, { x: r.x, y, w: r.w, h: ch }, PALETTE.card);
    ellipse(kit, r.x + 54, y + ch / 2, 48, PALETTE.primary);
    kit.text(String(i + 1), { x: r.x + 30, y: y + ch / 2 - 24, w: 48, h: 48 }, { size: 24, color: PALETTE.white, align: 'center', valign: 'middle' });
    kit.text(item.titulo, { x: r.x + 100, y: y + 16, w: r.w - 124, h: 34 }, { size: 24, color: PALETTE.ink, valign: 'top', lineHeight: 1 });
    kit.text(item.texto, { x: r.x + 100, y: y + 54, w: r.w - 124, h: ch - 54 - 12 }, { size: 16, color: PALETTE.secondary, valign: 'top', lineHeight: 1.1 });
  });
}

// ---- Leitura: tabela de sinais ----
function drawLeitura(kit: PptxKit, v: LeituraVisual, r: Region) {
  const L = kit.labels;
  const none = { type: 'none' } as const;
  const rule = { type: 'solid', pt: 1, color: PALETTE.border } as const;
  const head = [L.signal, L.meaning, L.action].map((label) => ({
    text: label,
    options: { bold: true, color: PALETTE.secondary, fontSize: 11, border: [none, none, rule, none], valign: 'bottom' as const },
  }));
  const rows = v.linhas.map((row) =>
    [row.sinal, row.significa, row.acao].map((cell, i) => ({
      text: cell,
      options: { bold: i === 0, color: PALETTE.ink, fontSize: 14, border: [none, none, rule, none], valign: 'top' as const },
    })),
  );
  const rowH = Math.min(112, (r.h - 40) / v.linhas.length);
  kit.slide.addTable([head, ...rows] as pptxgen.TableRow[], {
    ...box({ x: r.x, y: r.y, w: r.w, h: 40 + rowH * v.linhas.length }),
    colW: [r.w * 0.3 * IN, r.w * 0.38 * IN, r.w * 0.32 * IN],
    rowH: [40 * IN, ...v.linhas.map(() => rowH * IN)],
    fontFace: FONT,
    margin: [px(10), px(12), px(10), 0],
  });
}

// ---- Fontes ----
function drawFontes(kit: PptxKit, v: FontesVisual, r: Region) {
  const gap = 14;
  const sw = (r.w - gap * 2) / 3;
  const stats = [
    { value: String(v.fatos), label: kit.labels.verifiedFacts },
    { value: String(v.fontes), label: kit.labels.sources },
    { value: v.periodo, label: kit.labels.period },
  ];
  stats.forEach((s, i) => {
    const x = r.x + i * (sw + gap);
    roundRect(kit, { x, y: r.y, w: sw, h: 104 }, PALETTE.white, 24);
    kit.text(s.value, { x: x + 20, y: r.y + 12, w: sw - 40, h: 54 }, { size: 32, color: PALETTE.ink, valign: 'top', lineHeight: 1 });
    kit.text(s.label, { x: x + 20, y: r.y + 72, w: sw - 40, h: 24 }, { size: 13, color: PALETTE.secondary, valign: 'top' });
  });
  const top = r.y + 104 + 24;
  const avail = r.h - 104 - 24;
  const cols = v.itens.length > 8 ? 2 : 1;
  const per = Math.ceil(v.itens.length / cols);
  const cw = (r.w - (cols - 1) * 24) / cols;
  const pitch = Math.min(52, avail / per);
  v.itens.forEach((item, i) => {
    const x = r.x + Math.floor(i / per) * (cw + 24);
    const y = top + (i % per) * pitch;
    kit.slide.addShape(kit.pptx.ShapeType.line, { x: px(x), y: px(y), w: px(cw), h: 0, line: { color: PALETTE.border, width: 1 } });
    const size = Math.max(9, Math.min(15, pitch * 0.34));
    kit.text([run(item.chamada, { bold: true }), run(`  ${item.titulo}`)], { x, y: y + 6, w: cw, h: pitch - 8 }, { size, color: PALETTE.ink, valign: 'top', lineHeight: 1.05 });
  });
}

export function drawVisual(kit: PptxKit, visual: SlideVisual, r: Region) {
  switch (visual.kind) {
    case 'indicadores':
      return drawIndicadores(kit, visual, r);
    case 'grafico':
      return drawGrafico(kit, visual, r);
    case 'comparacao':
      return drawComparacao(kit, visual, r);
    case 'passos':
      return drawPassos(kit, visual, r);
    case 'leitura':
      return drawLeitura(kit, visual, r);
    case 'fontes':
      return drawFontes(kit, visual, r);
  }
}
