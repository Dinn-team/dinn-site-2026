// Figuras SVG do corpo do artigo, embutidas no HTML no build (servidor).
//
// Por quê: o navegador não baixa fonte da web para um SVG mostrado em <img>.
// O texto da figura caía na fonte do computador do leitor. Com o SVG dentro do
// HTML, o texto usa Roboto e Inter do site (regra em rules/DESIGN_SYSTEM_V2.md,
// seção 11.12).
//
// O SVG vem do nosso Sanity, mas é tratado como dado: só passam os elementos e
// atributos da lista abaixo. Se a busca ou a limpeza falhar, o bloco fica como
// está e o ArticleBody mostra o <img> de sempre.

import { urlFor } from '@/sanity/lib/client';

const MAX_BYTES = 400_000;
const TIMEOUT_MS = 12_000;
const PARALLEL = 6;

/** Elementos aceitos (em minúsculas). Qualquer outro sai, com tudo o que tem dentro. */
const ALLOWED = new Set([
  'svg', 'g', 'defs', 'title', 'desc',
  'rect', 'circle', 'ellipse', 'line', 'path', 'polyline', 'polygon',
  'text', 'tspan', 'image', 'use',
  'lineargradient', 'radialgradient', 'stop', 'clippath', 'mask', 'pattern',
]);

const TOKEN =
  /<!--[\s\S]*?-->|<!\[CDATA\[[\s\S]*?\]\]>|<[!?][^>]*>|<\/([A-Za-z][\w:.-]*)\s*>|<([A-Za-z][\w:.-]*)((?:\s+[^\s=>/]+(?:\s*=\s*(?:"[^"]*"|'[^']*'))?)*)\s*(\/?)>|([^<]+)/g;
const ATTR = /([^\s=>/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'))?/g;
const SAFE_DATA = /^data:image\/(?:png|jpe?g|webp|avif|gif);base64,[A-Za-z0-9+/=\s]+$/;
const LOCAL_REF = /^#[\w:.-]+$/;
const ID_LIST_ATTRS = new Set(['aria-labelledby', 'aria-describedby']);

const escAttr = (v: string) => v.replace(/"/g, '&quot;').replace(/</g, '&lt;');

type Attrs = [name: string, value: string][];

/** Lê os atributos de uma tag, tira o que não pode ficar e põe o prefixo nos `id`. */
function cleanAttrs(raw: string, prefix: string): Attrs {
  const out: Attrs = [];
  for (const m of raw.matchAll(ATTR)) {
    const name = m[1];
    const key = name.toLowerCase();
    let value = m[2] ?? m[3] ?? '';
    if (key.startsWith('on') || key === 'style' || key.startsWith('xmlns')) continue;
    if (/javascript:/i.test(value.replace(/\s+/g, ''))) continue;
    if (key === 'href' || key === 'xlink:href') {
      if (LOCAL_REF.test(value)) value = `#${prefix}${value.slice(1)}`;
      else if (!SAFE_DATA.test(value)) continue;
    } else if (key === 'id') {
      value = prefix + value;
    } else if (ID_LIST_ATTRS.has(key)) {
      value = value.split(/\s+/).filter(Boolean).map((id) => prefix + id).join(' ');
    } else if (value.includes('url(')) {
      value = value.replace(/url\(\s*(['"]?)#([\w:.-]+)\1\s*\)/g, (_all, _q, id) => `url(#${prefix}${id})`);
      if (/url\(\s*['"]?(?!#)/.test(value)) continue; // url() só para dentro da própria figura
    }
    out.push([name, value]);
  }
  return out;
}

const printAttrs = (attrs: Attrs) => attrs.map(([n, v]) => ` ${n}="${escAttr(v)}"`).join('');

/**
 * Limpa um SVG e o prepara para entrar no HTML do artigo.
 * `prefix` deixa os `id` internos únicos: duas figuras na mesma página não colidem.
 * Devolve `null` quando o arquivo não é um SVG bem formado.
 */
export function sanitizeSvg(source: string, prefix: string, alt?: string): string | null {
  let out = '';
  let depth = 0; // elementos aceitos abertos
  let skip = 0; // dentro de um elemento recusado
  let rootSeen = false;
  let rootClosed = false;

  for (const m of source.matchAll(TOKEN)) {
    const [, closeName, openName, rawAttrs, selfClose, text] = m;
    if (text !== undefined) {
      if (!skip && depth > 0) out += text;
      continue;
    }
    if (closeName) {
      if (skip) { skip--; continue; }
      if (depth === 0) return null;
      out += `</${closeName}>`;
      if (--depth === 0) rootClosed = true;
      continue;
    }
    if (!openName) continue; // comentário, CDATA, <?xml ?> e <!DOCTYPE>
    if (rootClosed) return null;
    if (skip) { if (!selfClose) skip++; continue; }
    const el = openName.toLowerCase();
    if (!rootSeen && el !== 'svg') return null;
    if (!ALLOWED.has(el)) { if (!selfClose) skip = 1; continue; }

    let attrs = cleanAttrs(rawAttrs ?? '', prefix);
    if (!rootSeen) {
      rootSeen = true;
      const get = (n: string) => attrs.find(([k]) => k.toLowerCase() === n)?.[1];
      const w = parseFloat(get('width') ?? '');
      const h = parseFloat(get('height') ?? '');
      const viewBox = get('viewbox') ?? (w > 0 && h > 0 ? `0 0 ${w} ${h}` : undefined);
      if (!viewBox) return null;
      const label = get('aria-label') || alt || '';
      const dropped = new Set(['width', 'height', 'viewbox', 'role', 'aria-label', 'class', 'focusable']);
      attrs = [
        ['viewBox', viewBox],
        ['class', 'bp-svg'],
        ['role', 'img'],
        ['aria-label', label],
        ['focusable', 'false'],
        ...attrs.filter(([k]) => !dropped.has(k.toLowerCase())),
      ];
    }
    out += `<${openName}${printAttrs(attrs)}${selfClose ? '/' : ''}>`;
    if (!selfClose) depth++;
    else if (depth === 0) rootClosed = true;
  }
  return rootSeen && rootClosed && depth === 0 && skip === 0 ? out : null;
}

/** `image-<id>-<largura>x<altura>-svg` é como o Sanity nomeia um arquivo SVG. */
function svgAssetId(block: any): string | null {
  if (block?._type !== 'image') return null;
  const ref: unknown = block.asset?._ref ?? block.asset?._id;
  const m = typeof ref === 'string' ? /^image-([A-Za-z0-9]+)-\d+x\d+-svg$/.exec(ref) : null;
  return m ? m[1] : null;
}

const cache = new Map<string, Promise<string | null>>();

async function loadSvg(block: any, id: string): Promise<string | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(urlFor(block).url(), { signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const source = await res.text();
    if (source.length > MAX_BYTES) throw new Error(`arquivo com ${source.length} bytes`);
    const clean = sanitizeSvg(source, `fig-${id.slice(0, 10)}-`, typeof block.alt === 'string' ? block.alt : undefined);
    if (!clean) throw new Error('SVG fora do formato esperado');
    return clean;
  } catch (error) {
    console.warn(`[blog] figura ${id}: fica como <img> (${error instanceof Error ? error.message : error})`);
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Para cada imagem SVG do corpo, grava o SVG limpo em `svgInline`.
 * O ArticleBody embute esse texto no HTML. Sem `svgInline`, ele mostra o <img>.
 */
export async function inlineSvgFigures<T extends { body?: any[] }>(posts: T[]): Promise<T[]> {
  const jobs: { block: any; id: string }[] = [];
  for (const post of posts) {
    for (const block of post.body ?? []) {
      const id = svgAssetId(block);
      if (id) jobs.push({ block, id });
    }
  }
  let next = 0;
  const worker = async () => {
    while (next < jobs.length) {
      const { block, id } = jobs[next++];
      if (!cache.has(id)) cache.set(id, loadSvg(block, id));
      const svg = await cache.get(id)!;
      if (svg) block.svgInline = svg;
    }
  };
  await Promise.all(Array.from({ length: Math.min(PARALLEL, jobs.length) }, worker));
  return posts;
}
