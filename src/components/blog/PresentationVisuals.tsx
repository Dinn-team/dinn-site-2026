import { useState, type ReactNode } from 'react';
import { DonutChart, LineChart, PillBars } from '@/components/site/ChartKit';
import {
  formatValue,
  niceCeil,
  visualSummary,
  type ComparacaoVisual,
  type FontesVisual,
  type GraficoVisual,
  type IndicadoresVisual,
  type LeituraVisual,
  type Natureza,
  type PassosVisual,
  type SlideVisual,
} from '@/lib/presentation-visual';

// Desenho dos `visual` dos slides de dado (versão 2). Reaproveita o ChartKit do
// site (barras em pílula, linha, rosca) e as regras da seção 11 do Design System:
// série em foco roxa e contínua, a segunda laranja e tracejada, rótulo só na ponta,
// "Ver tabela", `aria-label`, resumo em texto e teclado.
// Todo texto entra como texto (React escapa): nada aqui vira HTML.

export interface VisualLabels {
  source: string;
  period: string;
  base: string;
  observed: string;
  estimated: string;
  before: string;
  after: string;
  difference: string;
  viewTable: string;
  viewChart: string;
  itemCol: string;
  valueCol: string;
  signal: string;
  meaning: string;
  action: string;
  verifiedFacts: string;
  sources: string;
  sourcesList: string;
  step: string; // "Passo {n}"
  chart: string;
  contactCta: string;
}

const fill = (template: string, n: number) => template.replace('{n}', String(n));

// ---- Rodapé do gráfico: período · base · fonte · natureza ----
function ChartFoot({
  periodo,
  base,
  fonte,
  natureza,
  labels,
}: {
  periodo: string;
  base?: string;
  fonte: string;
  natureza: Natureza;
  labels: VisualLabels;
}) {
  return (
    <p className="pv-foot">
      <span>
        <b>{labels.period}:</b> {periodo}
      </span>
      {base && (
        <span>
          <b>{labels.base}:</b> {base}
        </span>
      )}
      <span>
        <b>{labels.source}:</b> {fonte}
      </span>
      <span className={`pv-nat is-${natureza}`}>{natureza === 'observado' ? labels.observed : labels.estimated}</span>
    </p>
  );
}

// ---- Tabela de dados ("Ver tabela") ----
function DataTable({ head, rows }: { head: string[]; rows: string[][] }) {
  return (
    <div className="ch-table-wrap pv-table">
      <table className="ch-table">
        <thead>
          <tr>
            {head.map((h, i) => (
              <th key={i} scope="col">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              {row.map((cell, j) => (j === 0 ? <th key={j} scope="row">{cell}</th> : <td key={j}>{cell}</td>))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function tableOf(visual: GraficoVisual, labels: VisualLabels, locale: string): { head: string[]; rows: string[][] } {
  const f = (v: number) => formatValue(v, visual.unidade, locale);
  switch (visual.tipo) {
    case 'barras':
    case 'rosca':
      return { head: [labels.itemCol, labels.valueCol], rows: visual.itens.map((i) => [i.nome, f(i.valor)]) };
    case 'linha':
      return {
        head: [labels.period, ...visual.series.map((s) => s.nome)],
        rows: visual.eixo.map((x, i) => [x, ...visual.series.map((s) => f(s.valores[i]))]),
      };
    case 'antes_depois':
      return {
        head: [labels.itemCol, labels.valueCol],
        rows: [
          [visual.antes.rotulo, f(visual.antes.valor)],
          [visual.depois.rotulo, f(visual.depois.valor)],
          [labels.difference, visual.diferenca],
        ],
      };
  }
}

// ---- Antes e depois: duas colunas na mesma escala, a diferença em destaque ----
function BeforeAfter({
  visual,
  locale,
  labels,
}: {
  visual: Extract<GraficoVisual, { tipo: 'antes_depois' }>;
  locale: string;
  labels: VisualLabels;
}) {
  const top = niceCeil(Math.max(visual.antes.valor, visual.depois.valor));
  const falling = /^\s*[-−–]/.test(visual.diferenca);
  const col = (side: { rotulo: string; valor: number }, name: string, tone: 'before' | 'after') => (
    <div className={`pv-ba-col is-${tone}`}>
      <div className="pv-ba-area" style={{ '--h': `${Math.max(2, (side.valor / top) * 100)}%` } as React.CSSProperties}>
        <b className="pv-ba-val">{formatValue(side.valor, visual.unidade, locale)}</b>
        <span className="pv-ba-bar" />
      </div>
      <span className="pv-ba-name">
        <span className="pv-ba-tag">{name}</span> {side.rotulo}
      </span>
    </div>
  );
  return (
    <div className="pv-ba">
      <div className="pv-ba-plot">
        {col(visual.antes, labels.before, 'before')}
        {col(visual.depois, labels.after, 'after')}
      </div>
      <p className={`pv-ba-diff${falling ? ' is-fall' : ''}`}>
        <span>{labels.difference}</span>
        <b>{visual.diferenca}</b>
      </p>
    </div>
  );
}

// ---- Gráfico: barras, linha, rosca ou antes e depois ----
function Chart({ visual, locale, labels }: { visual: GraficoVisual; locale: string; labels: VisualLabels }) {
  const [table, setTable] = useState(false);
  const summary = visualSummary(visual, locale);
  const f = (v: number) => formatValue(v, visual.unidade, locale);

  let plot: ReactNode;
  switch (visual.tipo) {
    case 'barras':
      plot = (
        <PillBars
          locale={locale}
          on
          items={visual.itens.map((i) => ({ label: i.nome, value: i.valor, display: f(i.valor), hot: i.destaque }))}
        />
      );
      break;
    case 'linha':
      plot = (
        <LineChart
          title={labels.chart}
          locale={locale}
          on
          bare
          height={300}
          labels={visual.eixo}
          format={f}
          series={visual.series.map((s) => ({ name: s.nome, values: s.valores }))}
        />
      );
      break;
    case 'rosca':
      plot = (
        <DonutChart
          locale={locale}
          on
          items={visual.itens.map((i) => ({ label: i.nome, value: i.valor }))}
          center={visual.total ? { value: visual.total.valor, label: visual.total.rotulo } : undefined}
        />
      );
      break;
    case 'antes_depois':
      plot = <BeforeAfter visual={visual} locale={locale} labels={labels} />;
      break;
  }

  const data = tableOf(visual, labels, locale);
  return (
    <figure className="pv-fig">
      {table ? (
        <DataTable head={data.head} rows={data.rows} />
      ) : (
        // Foco no teclado para ler o resumo. O gráfico de linha tem as setas dele (dentro).
        <div className="pv-chart" tabIndex={0} role="group" aria-label={`${labels.chart}. ${summary}`}>
          {plot}
        </div>
      )}
      <figcaption className="pv-fig-foot">
        <ChartFoot periodo={visual.periodo} base={visual.base} fonte={visual.fonte} natureza={visual.natureza} labels={labels} />
        <button type="button" className="ch-toggle" aria-pressed={table} onClick={() => setTable((v) => !v)}>
          {table ? labels.viewChart : labels.viewTable}
        </button>
      </figcaption>
    </figure>
  );
}

// ---- Indicadores: até 4 cartões, um em destaque ----
function Indicadores({ visual, labels }: { visual: IndicadoresVisual; labels: VisualLabels }) {
  const featured = visual.itens.findIndex((i) => i.destaque);
  const feat = featured >= 0 ? featured : 0;
  return (
    <div className="pv-fig">
      <ul className="pv-kpis">
        {visual.itens.map((item, i) => (
          <li key={i} className={i === feat ? 'is-feat' : undefined}>
            <b>{item.valor}</b>
            <span className="pv-kpi-label">{item.rotulo}</span>
            {item.nota && <span className="pv-kpi-note">{item.nota}</span>}
          </li>
        ))}
      </ul>
      <ChartFoot periodo={visual.periodo} fonte={visual.fonte} natureza={visual.natureza} labels={labels} />
    </div>
  );
}

// ---- Comparação: duas colunas lado a lado ----
function Comparacao({ visual }: { visual: ComparacaoVisual }) {
  return (
    <div className="pv-cmp">
      {visual.colunas.map((col, i) => (
        <section key={i} className={i === 1 ? 'is-focus' : undefined}>
          <h3>{col.titulo}</h3>
          <ul>
            {col.itens.map((item, j) => (
              <li key={j}>{item}</li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

// ---- Passos: 3 passos numerados ----
function Passos({ visual, labels }: { visual: PassosVisual; labels: VisualLabels }) {
  return (
    <ol className="pv-steps">
      {visual.itens.map((item, i) => (
        <li key={i}>
          <span className="pv-step-n" aria-label={fill(labels.step, i + 1)}>
            {i + 1}
          </span>
          <div>
            <h3>{item.titulo}</h3>
            <p>{item.texto}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

// ---- Leitura: sinal, o que significa, o que fazer ----
function Leitura({ visual, labels }: { visual: LeituraVisual; labels: VisualLabels }) {
  return (
    <table className="pv-read">
      <thead>
        <tr>
          <th scope="col">{labels.signal}</th>
          <th scope="col">{labels.meaning}</th>
          <th scope="col">{labels.action}</th>
        </tr>
      </thead>
      <tbody>
        {visual.linhas.map((row, i) => (
          <tr key={i}>
            <th scope="row">{row.sinal}</th>
            <td data-label={labels.meaning}>{row.significa}</td>
            <td data-label={labels.action}>{row.acao}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

// ---- Fontes: chamadas e títulos, sem link, mais os números da base ----
function Fontes({ visual, labels }: { visual: FontesVisual; labels: VisualLabels }) {
  return (
    <div className="pv-src">
      <dl className="pv-src-stats">
        <div>
          <dd>{visual.fatos}</dd>
          <dt>{labels.verifiedFacts}</dt>
        </div>
        <div>
          <dd>{visual.fontes}</dd>
          <dt>{labels.sources}</dt>
        </div>
        <div>
          <dd>{visual.periodo}</dd>
          <dt>{labels.period}</dt>
        </div>
      </dl>
      <ul className="pv-src-list" aria-label={labels.sourcesList}>
        {visual.itens.map((item, i) => (
          <li key={i}>
            <b>{item.chamada}</b>
            <span>{item.titulo}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SlideVisualView({
  visual,
  locale,
  labels,
}: {
  visual: SlideVisual;
  locale: string;
  labels: VisualLabels;
}) {
  switch (visual.kind) {
    case 'indicadores':
      return <Indicadores visual={visual} labels={labels} />;
    case 'grafico':
      return <Chart visual={visual} locale={locale} labels={labels} />;
    case 'comparacao':
      return <Comparacao visual={visual} />;
    case 'passos':
      return <Passos visual={visual} labels={labels} />;
    case 'leitura':
      return <Leitura visual={visual} labels={labels} />;
    case 'fontes':
      return <Fontes visual={visual} labels={labels} />;
  }
}
