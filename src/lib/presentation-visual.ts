// Dados visuais dos slides de uma apresentação (versão 2 do campo `presentation`).
//
// O gerador (Orion) manda o campo `visual` de cada slide como uma STRING com JSON.
// Contrato: dinn-admin-app/docs/marketing-apresentacao-pesquisa.md, seção
// "Contrato do campo presentation (versão 2)".
//
// Este arquivo não importa nada do site (nem Sanity, nem dicionários). Assim o
// teste unitário roda sozinho com `node --test`, e o navegador pode importar os
// tipos sem levar o servidor junto.
//
// Regra de ouro: `parseVisual` NUNCA lança erro. JSON inválido, tipo desconhecido,
// campo faltando, número que não é finito ou lista fora do tamanho devolvem
// `null`. Quem desenha mostra só o `body` do slide, que sempre se lê sozinho.
// Todo texto daqui é texto puro: nenhum campo vira HTML.

export type Natureza = 'observado' | 'estimado';

export interface Meta {
  periodo: string;
  base: string;
  fonte: string;
  natureza: Natureza;
}

export interface IndicadoresVisual {
  kind: 'indicadores';
  itens: { valor: string; rotulo: string; nota?: string; destaque?: boolean }[];
  periodo: string;
  fonte: string;
  natureza: Natureza;
}

export type GraficoVisual =
  | (Meta & { kind: 'grafico'; tipo: 'barras'; unidade: string; itens: { nome: string; valor: number; destaque?: boolean }[] })
  | (Meta & {
      kind: 'grafico';
      tipo: 'linha';
      unidade: string;
      eixo: string[];
      series: { nome: string; valores: number[]; tracejada?: boolean }[];
    })
  | (Meta & {
      kind: 'grafico';
      tipo: 'rosca';
      unidade: string;
      itens: { nome: string; valor: number }[];
      total?: { valor: string; rotulo: string };
    })
  | (Meta & {
      kind: 'grafico';
      tipo: 'antes_depois';
      unidade: string;
      antes: { rotulo: string; valor: number };
      depois: { rotulo: string; valor: number };
      diferenca: string;
    });

export interface ComparacaoVisual {
  kind: 'comparacao';
  colunas: [{ titulo: string; itens: string[] }, { titulo: string; itens: string[] }];
}

export interface PassosVisual {
  kind: 'passos';
  itens: { titulo: string; texto: string }[];
}

export interface LeituraVisual {
  kind: 'leitura';
  linhas: { sinal: string; significa: string; acao: string }[];
}

export interface FontesVisual {
  kind: 'fontes';
  itens: { chamada: string; titulo: string }[];
  fatos: number;
  fontes: number;
  periodo: string;
}

export type SlideVisual =
  | IndicadoresVisual
  | GraficoVisual
  | ComparacaoVisual
  | PassosVisual
  | LeituraVisual
  | FontesVisual;

/** Tipos de slide que podem trazer `visual`. */
export const VISUAL_KINDS = ['indicadores', 'grafico', 'comparacao', 'passos', 'leitura', 'fontes'] as const;
export type VisualKind = (typeof VISUAL_KINDS)[number];

export function isVisualKind(kind: string): kind is VisualKind {
  return (VISUAL_KINDS as readonly string[]).includes(kind);
}

/** O contrato diz "até 6 kB". Aceitamos um pouco mais para não perder acento contado a dobro. */
export const MAX_VISUAL_CHARS = 8192;
/** Nenhum texto de visual passa disso: texto maior quebraria o slide. */
const MAX_TEXT = 400;

type Clean = (text: string) => string;
type Obj = Record<string, unknown>;

const isObj = (value: unknown): value is Obj =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const identity: Clean = (text) => text;

function text(value: unknown, clean: Clean): string | null {
  if (typeof value !== 'string') return null;
  const out = clean(value.trim()).trim();
  return out.length > 0 && out.length <= MAX_TEXT ? out : null;
}

function optText(value: unknown, clean: Clean): string | undefined | null {
  if (value === undefined || value === null || value === '') return undefined;
  return text(value, clean);
}

/** Unidade pode ficar vazia (`""`), mas precisa ser texto curto. */
function unit(value: unknown, clean: Clean): string | null {
  if (value === undefined || value === null) return '';
  if (typeof value !== 'string') return null;
  const out = clean(value.trim()).trim();
  return out.length <= 24 ? out : null;
}

/** Número finito e não negativo (valores de gráfico). */
function amount(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : null;
}

/** Inteiro finito e não negativo (contagens). */
function count(value: unknown): number | null {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 ? value : null;
}

function list(value: unknown, min: number, max: number): unknown[] | null {
  return Array.isArray(value) && value.length >= min && value.length <= max ? value : null;
}

function natureza(value: unknown): Natureza | null {
  return value === 'observado' || value === 'estimado' ? value : null;
}

/** Todos os itens da lista precisam passar. Um item ruim derruba o visual inteiro. */
function mapAll<T>(items: unknown[], fn: (item: unknown) => T | null): T[] | null {
  const out: T[] = [];
  for (const item of items) {
    const parsed = fn(item);
    if (parsed === null) return null;
    out.push(parsed);
  }
  return out;
}

function meta(raw: Obj, clean: Clean): Meta | null {
  const periodo = text(raw.periodo, clean);
  const base = text(raw.base, clean);
  const fonte = text(raw.fonte, clean);
  const nat = natureza(raw.natureza);
  return periodo && base && fonte && nat ? { periodo, base, fonte, natureza: nat } : null;
}

function indicadores(raw: Obj, clean: Clean): IndicadoresVisual | null {
  const periodo = text(raw.periodo, clean);
  const fonte = text(raw.fonte, clean);
  const nat = natureza(raw.natureza);
  const rows = list(raw.itens, 2, 4);
  if (!periodo || !fonte || !nat || !rows) return null;
  let featured = false;
  const itens = mapAll(rows, (row) => {
    if (!isObj(row)) return null;
    const valor = text(row.valor, clean);
    const rotulo = text(row.rotulo, clean);
    const nota = optText(row.nota, clean);
    if (!valor || !rotulo || nota === null) return null;
    // Só um cartão fica em destaque (Design System, 11.8).
    const destaque = row.destaque === true && !featured;
    if (destaque) featured = true;
    return { valor, rotulo, ...(nota ? { nota } : {}), ...(destaque ? { destaque: true } : {}) };
  });
  return itens ? { kind: 'indicadores', itens, periodo, fonte, natureza: nat } : null;
}

function grafico(raw: Obj, clean: Clean): GraficoVisual | null {
  const m = meta(raw, clean);
  const un = unit(raw.unidade, clean);
  if (!m || un === null) return null;

  switch (raw.tipo) {
    case 'barras': {
      const rows = list(raw.itens, 2, 6);
      if (!rows) return null;
      const itens = mapAll(rows, (row) => {
        if (!isObj(row)) return null;
        const nome = text(row.nome, clean);
        const valor = amount(row.valor);
        if (!nome || valor === null) return null;
        return { nome, valor, ...(row.destaque === true ? { destaque: true } : {}) };
      });
      return itens ? { ...m, kind: 'grafico', tipo: 'barras', unidade: un, itens } : null;
    }
    case 'linha': {
      const axis = list(raw.eixo, 2, 60);
      const rows = list(raw.series, 1, 3);
      if (!axis || !rows) return null;
      const eixo = mapAll(axis, (label) => text(label, clean));
      if (!eixo) return null;
      const series = mapAll(rows, (row) => {
        if (!isObj(row)) return null;
        const nome = text(row.nome, clean);
        const values = list(row.valores, eixo.length, eixo.length);
        if (!nome || !values) return null;
        const valores = mapAll(values, amount);
        if (!valores) return null;
        return { nome, valores, ...(row.tracejada === true ? { tracejada: true } : {}) };
      });
      return series ? { ...m, kind: 'grafico', tipo: 'linha', unidade: un, eixo, series } : null;
    }
    case 'rosca': {
      const rows = list(raw.itens, 2, 5);
      if (!rows) return null;
      const itens = mapAll(rows, (row) => {
        if (!isObj(row)) return null;
        const nome = text(row.nome, clean);
        const valor = amount(row.valor);
        return nome && valor !== null ? { nome, valor } : null;
      });
      // Uma rosca sem nenhuma fatia positiva não tem o que mostrar.
      if (!itens || !(itens.reduce((sum, item) => sum + item.valor, 0) > 0)) return null;
      let total: { valor: string; rotulo: string } | undefined;
      if (raw.total !== undefined && raw.total !== null) {
        if (!isObj(raw.total)) return null;
        const valor = text(raw.total.valor, clean);
        const rotulo = text(raw.total.rotulo, clean);
        if (!valor || !rotulo) return null;
        total = { valor, rotulo };
      }
      return { ...m, kind: 'grafico', tipo: 'rosca', unidade: un, itens, ...(total ? { total } : {}) };
    }
    case 'antes_depois': {
      const side = (value: unknown) => {
        if (!isObj(value)) return null;
        const rotulo = text(value.rotulo, clean);
        const valor = amount(value.valor);
        return rotulo && valor !== null ? { rotulo, valor } : null;
      };
      const antes = side(raw.antes);
      const depois = side(raw.depois);
      const diferenca = text(raw.diferenca, clean);
      if (!antes || !depois || !diferenca) return null;
      return { ...m, kind: 'grafico', tipo: 'antes_depois', unidade: un, antes, depois, diferenca };
    }
    default:
      return null;
  }
}

function comparacao(raw: Obj, clean: Clean): ComparacaoVisual | null {
  const cols = list(raw.colunas, 2, 2);
  if (!cols) return null;
  const parsed = mapAll(cols, (col) => {
    if (!isObj(col)) return null;
    const titulo = text(col.titulo, clean);
    const rows = list(col.itens, 2, 4);
    if (!titulo || !rows) return null;
    const itens = mapAll(rows, (row) => text(row, clean));
    return itens ? { titulo, itens } : null;
  });
  return parsed ? { kind: 'comparacao', colunas: [parsed[0], parsed[1]] } : null;
}

function passos(raw: Obj, clean: Clean): PassosVisual | null {
  const rows = list(raw.itens, 3, 3);
  if (!rows) return null;
  const itens = mapAll(rows, (row) => {
    if (!isObj(row)) return null;
    const titulo = text(row.titulo, clean);
    const texto = text(row.texto, clean);
    return titulo && texto ? { titulo, texto } : null;
  });
  return itens ? { kind: 'passos', itens } : null;
}

function leitura(raw: Obj, clean: Clean): LeituraVisual | null {
  const rows = list(raw.linhas, 3, 4);
  if (!rows) return null;
  const linhas = mapAll(rows, (row) => {
    if (!isObj(row)) return null;
    const sinal = text(row.sinal, clean);
    const significa = text(row.significa, clean);
    const acao = text(row.acao, clean);
    return sinal && significa && acao ? { sinal, significa, acao } : null;
  });
  return linhas ? { kind: 'leitura', linhas } : null;
}

function fontes(raw: Obj, clean: Clean): FontesVisual | null {
  const rows = list(raw.itens, 1, 24);
  const fatos = count(raw.fatos);
  const fontesCount = count(raw.fontes);
  const periodo = text(raw.periodo, clean);
  if (!rows || fatos === null || fontesCount === null || !periodo) return null;
  const itens = mapAll(rows, (row) => {
    if (!isObj(row)) return null;
    const chamada = text(row.chamada, clean);
    const titulo = text(row.titulo, clean);
    return chamada && titulo ? { chamada, titulo } : null;
  });
  return itens ? { kind: 'fontes', itens, fatos, fontes: fontesCount, periodo } : null;
}

/**
 * Lê o `visual` de um slide. `raw` é a string JSON do Sanity (ou, por tolerância,
 * o objeto já lido). Devolve dados tipados ou `null`. Nunca lança erro.
 * `clean` limpa cada texto (o site passa `cleanPostText`).
 */
export function parseVisual(kind: string, raw: unknown, clean: Clean = identity): SlideVisual | null {
  try {
    if (!isVisualKind(kind)) return null;
    let data: unknown = raw;
    if (typeof raw === 'string') {
      if (raw.length === 0 || raw.length > MAX_VISUAL_CHARS) return null;
      data = JSON.parse(raw);
    }
    if (!isObj(data)) return null;
    switch (kind) {
      case 'indicadores':
        return indicadores(data, clean);
      case 'grafico':
        return grafico(data, clean);
      case 'comparacao':
        return comparacao(data, clean);
      case 'passos':
        return passos(data, clean);
      case 'leitura':
        return leitura(data, clean);
      case 'fontes':
        return fontes(data, clean);
    }
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// Formatação (a mesma na tela, no PDF e no PPTX)
// ---------------------------------------------------------------------------

/** Número com a unidade do contrato: `12%`, `12 p.p.`, `R$ 12 bi`, `12 mil`. */
export function formatValue(value: number, unidade: string, locale = 'pt-BR'): string {
  const n = value.toLocaleString(locale, { maximumFractionDigits: 2 });
  const u = unidade.trim();
  if (!u) return n;
  if (u === '%') return `${n}%`;
  const money = /^R\$\s*(.*)$/.exec(u);
  if (money) return `R$ ${n}${money[1] ? ` ${money[1]}` : ''}`;
  return `${n} ${u}`;
}

/** Escala comum de um gráfico: o teto arredondado para cima em passos "redondos". */
export function niceCeil(max: number): number {
  if (!(max > 0)) return 1;
  const exp = Math.pow(10, Math.floor(Math.log10(max)));
  const f = max / exp;
  const step = f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10;
  return step * exp;
}

/** Texto curto do gráfico, para `aria-label` e para leitor de tela. */
export function visualSummary(visual: GraficoVisual, locale = 'pt-BR'): string {
  const f = (v: number) => formatValue(v, visual.unidade, locale);
  switch (visual.tipo) {
    case 'barras':
    case 'rosca':
      return visual.itens.map((item) => `${item.nome}: ${f(item.valor)}`).join('. ');
    case 'linha':
      return visual.series
        .map((s) => `${s.nome}: ${visual.eixo[0]} ${f(s.valores[0])}, ${visual.eixo[visual.eixo.length - 1]} ${f(s.valores[s.valores.length - 1])}`)
        .join('. ');
    case 'antes_depois':
      return `${visual.antes.rotulo}: ${f(visual.antes.valor)}. ${visual.depois.rotulo}: ${f(visual.depois.valor)}. ${visual.diferenca}`;
  }
}
