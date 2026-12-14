// Testes de parseVisual e das funções de formatação. Rodam com `pnpm test`
// (node --test, sem framework novo). O Node lê o .ts direto.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseVisual, formatValue, niceCeil, MAX_VISUAL_CHARS } from '../presentation-visual.ts';

const meta = { periodo: 'jan a out de 2026', base: 'mesmo período de 2025', fonte: 'ANVISA, 2026', natureza: 'observado' };
const json = (value) => JSON.stringify(value);

test('JSON inválido, vazio, grande demais ou de outro tipo devolve null', () => {
  assert.equal(parseVisual('grafico', '{nao é json'), null);
  assert.equal(parseVisual('grafico', ''), null);
  assert.equal(parseVisual('grafico', 'null'), null);
  assert.equal(parseVisual('grafico', '[1,2]'), null);
  assert.equal(parseVisual('grafico', '"texto"'), null);
  assert.equal(parseVisual('grafico', undefined), null);
  assert.equal(parseVisual('grafico', 42), null);
  assert.equal(parseVisual('grafico', ' '.repeat(MAX_VISUAL_CHARS + 1) + '{}'), null);
});

test('tipo de slide sem visual ou desconhecido devolve null', () => {
  assert.equal(parseVisual('capa', '{}'), null);
  assert.equal(parseVisual('fechamento', '{}'), null);
  assert.equal(parseVisual('qualquer', '{}'), null);
});

test('gráfico com tipo desconhecido ou sem tipo devolve null', () => {
  assert.equal(parseVisual('grafico', json({ ...meta, tipo: 'radar', unidade: '%', itens: [] })), null);
  assert.equal(parseVisual('grafico', json({ ...meta, unidade: '%', itens: [] })), null);
});

test('gráfico sem período, base, fonte ou natureza válida devolve null', () => {
  const base = { ...meta, tipo: 'barras', unidade: '%', itens: [{ nome: 'A', valor: 2 }, { nome: 'B', valor: 1 }] };
  assert.ok(parseVisual('grafico', json(base)));
  for (const key of ['periodo', 'base', 'fonte', 'natureza']) {
    const copy = { ...base };
    delete copy[key];
    assert.equal(parseVisual('grafico', json(copy)), null, `sem ${key}`);
  }
  assert.equal(parseVisual('grafico', json({ ...base, natureza: 'ilustrativo' })), null);
});

test('barras: de 2 a 6 itens, número finito e não negativo', () => {
  const make = (itens) => parseVisual('grafico', json({ ...meta, tipo: 'barras', unidade: '', itens }));
  const item = (i, valor = i + 1) => ({ nome: `Item ${i}`, valor });
  assert.equal(make([item(0)]), null, '1 item é curto demais');
  assert.ok(make([item(0), item(1)]));
  assert.ok(make([0, 1, 2, 3, 4, 5].map((i) => item(i))));
  assert.equal(make([0, 1, 2, 3, 4, 5, 6].map((i) => item(i))), null, '7 itens é demais');
  assert.equal(make([item(0), item(1, -3)]), null, 'negativo');
  assert.equal(make([item(0), { nome: 'B', valor: '3' }]), null, 'número em texto');
  assert.equal(make([item(0), { nome: '', valor: 3 }]), null, 'nome vazio');
});

test('NaN e Infinity (que o JSON vira null) derrubam o gráfico', () => {
  // JSON.stringify(NaN) escreve null. Um objeto recebido já lido também precisa passar pela regra.
  const withNaN = { ...meta, tipo: 'barras', unidade: '%', itens: [{ nome: 'A', valor: Number.NaN }, { nome: 'B', valor: 1 }] };
  assert.equal(parseVisual('grafico', json(withNaN)), null);
  assert.equal(parseVisual('grafico', withNaN), null);
  assert.equal(parseVisual('grafico', { ...withNaN, itens: [{ nome: 'A', valor: Infinity }, { nome: 'B', valor: 1 }] }), null);
  assert.equal(
    parseVisual('grafico', '{"periodo":"p","base":"b","fonte":"f","natureza":"observado","tipo":"barras","unidade":"%","itens":[{"nome":"A","valor":1e999},{"nome":"B","valor":1}]}'),
    null,
    '1e999 vira Infinity',
  );
});

test('linha: eixo e séries do mesmo tamanho, de 1 a 3 séries', () => {
  const make = (eixo, series) => parseVisual('grafico', json({ ...meta, tipo: 'linha', unidade: '%', eixo, series }));
  const ok = make(['a', 'b', 'c'], [{ nome: 'Foco', valores: [1, 2, 3] }, { nome: 'Outra', valores: [3, 2, 1], tracejada: true }]);
  assert.ok(ok);
  assert.equal(ok.series[1].tracejada, true);
  assert.equal(make(['a'], [{ nome: 'Foco', valores: [1] }]), null, 'eixo com 1 ponto');
  assert.equal(make(['a', 'b'], []), null, 'sem série');
  assert.equal(make(['a', 'b'], [{ nome: 'F', valores: [1, 2, 3] }]), null, 'valores a mais');
  assert.equal(make(['a', 'b', 'c'], [{ nome: 'F', valores: [1, 2] }]), null, 'valores a menos');
  assert.equal(make(['a', 'b'], [1, 2, 3, 4].map((i) => ({ nome: `S${i}`, valores: [1, 2] }))), null, '4 séries');
  assert.equal(make(['a', 'b'], [{ nome: 'F', valores: [1, null] }]), null, 'null no meio');
});

test('rosca: de 2 a 5 fatias, soma positiva, total opcional válido', () => {
  const make = (itens, extra = {}) => parseVisual('grafico', json({ ...meta, tipo: 'rosca', unidade: '%', itens, ...extra }));
  const slice = (i, valor = 10) => ({ nome: `F${i}`, valor });
  assert.ok(make([slice(0), slice(1)]));
  assert.ok(make([0, 1, 2, 3, 4].map((i) => slice(i)), { total: { valor: '48%', rotulo: 'no total' } }));
  assert.equal(make([slice(0)]), null);
  assert.equal(make([0, 1, 2, 3, 4, 5].map((i) => slice(i))), null);
  assert.equal(make([slice(0, 0), slice(1, 0)]), null, 'soma zero');
  assert.equal(make([slice(0), slice(1)], { total: { valor: '48%' } }), null, 'total sem rótulo');
});

test('antes_depois: dois lados e a diferença como texto', () => {
  const full = { ...meta, tipo: 'antes_depois', unidade: '%', antes: { rotulo: '2025', valor: 10 }, depois: { rotulo: '2026', valor: 12 }, diferenca: '+2 p.p.' };
  const parsed = parseVisual('grafico', json(full));
  assert.equal(parsed.diferenca, '+2 p.p.');
  assert.equal(parseVisual('grafico', json({ ...full, diferenca: 2 })), null);
  assert.equal(parseVisual('grafico', json({ ...full, antes: { rotulo: '2025' } })), null);
  assert.equal(parseVisual('grafico', json({ ...full, depois: null })), null);
});

test('indicadores: de 2 a 4 itens e só um em destaque', () => {
  const make = (itens) => parseVisual('indicadores', json({ itens, periodo: 'out de 2026', fonte: 'ANVISA, 2026', natureza: 'estimado' }));
  const item = (i, extra = {}) => ({ valor: `${i}%`, rotulo: `Rótulo ${i}`, ...extra });
  assert.equal(make([item(1)]), null);
  assert.equal(make([1, 2, 3, 4, 5].map((i) => item(i))), null);
  const two = make([item(1, { destaque: true }), item(2, { destaque: true, nota: 'nota' })]);
  assert.equal(two.itens.filter((it) => it.destaque).length, 1, 'só o primeiro destaque vale');
  assert.equal(two.itens[1].nota, 'nota');
  assert.equal(make([item(1), { valor: 10, rotulo: 'x' }]), null, 'valor precisa ser texto');
  assert.equal(make([item(1), item(2, { nota: 5 })]), null, 'nota precisa ser texto');
});

test('comparação: duas colunas com 2 a 4 itens', () => {
  const col = (n) => ({ titulo: 'Título', itens: Array.from({ length: n }, (_, i) => `Item ${i}`) });
  const make = (colunas) => parseVisual('comparacao', json({ colunas }));
  assert.ok(make([col(2), col(4)]));
  assert.equal(make([col(1), col(3)]), null);
  assert.equal(make([col(2), col(5)]), null);
  assert.equal(make([col(2)]), null);
  assert.equal(make([col(2), col(2), col(2)]), null);
  assert.equal(make([col(2), { titulo: '', itens: ['a', 'b'] }]), null);
});

test('passos: exatamente 3', () => {
  const step = (i) => ({ titulo: `Passo ${i}`, texto: `Texto ${i}` });
  const make = (itens) => parseVisual('passos', json({ itens }));
  assert.ok(make([1, 2, 3].map(step)));
  assert.equal(make([1, 2].map(step)), null);
  assert.equal(make([1, 2, 3, 4].map(step)), null);
});

test('leitura: de 3 a 4 linhas com sinal, significado e ação', () => {
  const row = (i) => ({ sinal: `Sinal ${i}`, significa: 'Significa', acao: 'Aja' });
  const make = (linhas) => parseVisual('leitura', json({ linhas }));
  assert.equal(make([1, 2].map(row)), null);
  assert.ok(make([1, 2, 3].map(row)));
  assert.ok(make([1, 2, 3, 4].map(row)));
  assert.equal(make([1, 2, 3, 4, 5].map(row)), null);
  assert.equal(make([row(1), row(2), { sinal: 'x', significa: 'y' }]), null);
});

test('fontes: chamadas, contagens inteiras e período', () => {
  const full = { itens: [{ chamada: 'ANVISA, 2026', titulo: 'Boletim' }], fatos: 12, fontes: 4, periodo: '2026' };
  assert.ok(parseVisual('fontes', json(full)));
  assert.equal(parseVisual('fontes', json({ ...full, itens: [] })), null);
  assert.equal(parseVisual('fontes', json({ ...full, fatos: 1.5 })), null);
  assert.equal(parseVisual('fontes', json({ ...full, fontes: -1 })), null);
  assert.equal(parseVisual('fontes', json({ ...full, periodo: '' })), null);
});

test('texto vem como texto: marcação fica intacta e sem efeito', () => {
  const parsed = parseVisual('passos', json({ itens: [1, 2, 3].map((i) => ({ titulo: `<b>${i}</b>`, texto: '<script>x</script>' })) }));
  assert.equal(parsed.itens[0].titulo, '<b>1</b>');
});

test('texto muito longo derruba o visual e `clean` é aplicado a cada texto', () => {
  const step = (texto) => ({ titulo: 'T', texto });
  assert.equal(parseVisual('passos', json({ itens: [step('a'.repeat(401)), step('b'), step('c')] })), null);
  const cleaned = parseVisual('passos', json({ itens: [step('Pulse'), step('b'), step('c')] }), (t) => t.toUpperCase());
  assert.equal(cleaned.itens[0].texto, 'PULSE');
});

test('formatValue junta número e unidade', () => {
  assert.equal(formatValue(12, '%'), '12%');
  assert.equal(formatValue(12.5, '%'), '12,5%');
  assert.equal(formatValue(2.1, 'p.p.'), '2,1 p.p.');
  assert.equal(formatValue(19, 'dias'), '19 dias');
  assert.equal(formatValue(7, ''), '7');
  assert.equal(formatValue(1.2, 'R$ bi'), 'R$ 1,2 bi');
  assert.equal(formatValue(1234.5, 'mil', 'en-US'), '1,234.5 mil');
});

test('niceCeil arredonda o teto da escala', () => {
  assert.equal(niceCeil(0), 1);
  assert.equal(niceCeil(4.1), 5);
  assert.equal(niceCeil(91.6), 100);
  assert.equal(niceCeil(12), 20);
  assert.equal(niceCeil(100), 100);
});

test('o fixture inteiro passa: todo slide de dado tem visual válido', () => {
  const deck = JSON.parse(readFileSync(new URL('../__fixtures__/deck-v2.json', import.meta.url), 'utf8'));
  const withVisual = deck.slides.filter((slide) => slide.visual);
  assert.ok(withVisual.length >= 9);
  for (const slide of withVisual) {
    assert.ok(parseVisual(slide.kind, slide.visual), `slide ${slide._key} (${slide.kind})`);
  }
});
