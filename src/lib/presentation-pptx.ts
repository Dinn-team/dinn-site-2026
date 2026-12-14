// PPTX de uma apresentação: um slide 16:9 por slide do artigo, com texto
// editável. Gerado no build por /apresentacoes/<slug>.pptx.
//
// Fonte: Arial. O PowerPoint só mostra bem as fontes instaladas no computador de
// quem abre. Inter e Roboto (as fontes do site) quase nunca estão lá, e a troca
// automática desmancha o encaixe do texto. O PDF embute as fontes da marca.

import pptxgen from 'pptxgenjs';
import type { DeckSlide, PresentationPost } from '@/lib/presentations';
import { articlePath, type Lang } from '@/i18n/routes';
import { presentationLabels } from '@/lib/presentations';
import { contactUrl } from '@/lib/links';
import { HTML_LANG } from '@/i18n/routes';
import { drawVisual, PALETTE, type PptxKit } from '@/lib/presentation-pptx-visuals';
import {
  backgroundJpeg,
  COLOR,
  LOGO_RATIO,
  logoPng,
  PAD,
  quoteParagraphs,
  SLIDE,
  slideParagraphs,
  stripJpeg,
  type Para,
} from '@/lib/presentation-assets';

const FONT = 'Arial';
const IN = 1 / 96; // pixel lógico (1280×720) para polegada (13,333 × 7,5)
const PT = 0.75; // pixel para ponto de fonte

const asData = (type: 'jpeg' | 'png', buffer: Buffer) => `image/${type};base64,${buffer.toString('base64')}`;

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

type TextRun = { text: string; options: pptxgen.TextPropsOptions };

/** Parágrafos para o PowerPoint: cada trecho com seu negrito, uma quebra por parágrafo. */
function runs(paras: Para[], color: string): TextRun[] {
  const out: TextRun[] = [];
  paras.forEach((para, pi) => {
    para.runs.forEach((run, ri) => {
      const last = ri === para.runs.length - 1;
      out.push({
        text: run.text,
        options: {
          bold: Boolean(run.strong),
          color,
          breakLine: last && pi < paras.length - 1,
          ...(para.bullet && ri === 0 ? { bullet: { characterCode: '2022', indent: 18 } } : {}),
        },
      });
    });
  });
  return out;
}

export async function buildPresentationPptx(post: PresentationPost, lang: Lang, site: URL): Promise<Buffer> {
  const pptx = new pptxgen();
  pptx.layout = 'LAYOUT_WIDE'; // 13,333 × 7,5 pol., 16:9
  pptx.title = post.title;
  pptx.subject = post.excerpt || post.title;
  pptx.author = post.authorProfile?.name || post.author || 'Dinn';
  pptx.company = 'Dinn';

  const articleUrl = new URL(articlePath(lang, post.slug.current), site).href;
  const contactHref = new URL(contactUrl(`apresentacao-${post.slug.current}`), site).href;
  const total = post.slides.length;

  const [logoLight, logoDark] = await Promise.all([logoPng('light'), logoPng('dark')]);

  function text(
    slide: pptxgen.Slide,
    content: TextRun[] | string,
    box: Box,
    o: {
      size: number;
      color: string;
      valign?: 'top' | 'middle' | 'bottom';
      lineHeight?: number;
      gap?: number;
      align?: 'left' | 'right' | 'center';
      link?: string;
      bold?: boolean;
    },
  ) {
    slide.addText(content, {
      x: box.x * IN,
      y: box.y * IN,
      w: box.w * IN,
      h: box.h * IN,
      fontFace: FONT,
      fontSize: Math.round(o.size * PT),
      color: o.color,
      valign: o.valign ?? 'top',
      align: o.align ?? 'left',
      margin: 0,
      lineSpacingMultiple: o.lineHeight ?? 1.15,
      paraSpaceAfter: o.gap ? Math.round(o.gap * PT) : 0,
      fit: 'shrink',
      ...(o.bold ? { bold: true } : {}),
      ...(o.link ? { hyperlink: { url: o.link } } : {}),
    });
  }

  function footer(slide: pptxgen.Slide, index: number, tone: 'light' | 'dark', right?: { text: string; url: string }) {
    const h = 26;
    const w = h * LOGO_RATIO;
    const top = SLIDE.h - 48 - h;
    slide.addImage({
      data: asData('png', tone === 'light' ? logoLight : logoDark),
      x: PAD * IN,
      y: top * IN,
      w: w * IN,
      h: h * IN,
    });
    text(
      slide,
      right?.text ?? `${index + 1} / ${total}`,
      { x: SLIDE.w - PAD - 560, y: top, w: 560, h },
      {
        size: 15,
        color: tone === 'light' ? 'C9C9CB' : COLOR.muted,
        valign: 'middle',
        align: 'right',
        link: right?.url,
      },
    );
  }

  /** Slide de texto com a faixa do degradê na borda (seção, e dado sem visual). */
  async function plainSlide(slide: pptxgen.Slide, _deckSlide: DeckSlide, title: TextRun[], paras: Para[], index: number) {
    slide.background = { color: COLOR.white };
    slide.addImage({ data: asData('jpeg', await stripJpeg(post.gradient)), x: 0, y: 0, w: 14 * IN, h: SLIDE.h * IN });
    text(slide, title, { x: PAD, y: 170, w: 420, h: 300 }, { size: 50, color: COLOR.text, lineHeight: 1.0 });
    text(slide, runs(paras, COLOR.body), { x: 560, y: 176, w: 648, h: 430 }, { size: 24, color: COLOR.body, lineHeight: 1.25, gap: 12 });
    footer(slide, index, 'dark');
  }

  async function addSlide(deckSlide: DeckSlide, index: number) {
    const slide = pptx.addSlide();
    const paras = slideParagraphs(deckSlide.blocks);
    const title: TextRun[] = [{ text: deckSlide.title, options: {} }];

    switch (deckSlide.kind) {
      case 'capa':
        slide.background = { data: asData('jpeg', await backgroundJpeg(post.gradient, 0.4)) };
        text(slide, title, { x: PAD, y: 110, w: 1000, h: 350 }, { size: 62, color: COLOR.white, valign: 'bottom', lineHeight: 1.0 });
        text(slide, runs(paras, COLOR.whiteSoft), { x: PAD, y: 488, w: 760, h: 110 }, { size: 24, color: COLOR.whiteSoft, lineHeight: 1.2, gap: 10 });
        footer(slide, index, 'light', { text: presentationLabels(lang).fullArticle, url: articleUrl });
        break;
      case 'sumario':
        slide.background = { data: asData('jpeg', await backgroundJpeg('g03')) };
        text(slide, title, { x: PAD, y: 150, w: 400, h: 200 }, { size: 46, color: COLOR.text, lineHeight: 1.0 });
        text(slide, runs(paras, COLOR.text), { x: 520, y: 150, w: 688, h: 450 }, { size: 20, color: COLOR.text, lineHeight: 1.2, gap: 14 });
        footer(slide, index, 'dark');
        break;
      case 'citacao':
        slide.background = { data: asData('jpeg', await backgroundJpeg(post.gradient, 0.55)) };
        text(slide, title, { x: 100, y: 120, w: 1080, h: 40 }, { size: 20, color: COLOR.whiteSoft });
        text(slide, runs(quoteParagraphs(deckSlide.blocks), COLOR.white), { x: 100, y: 180, w: 1080, h: 430 }, { size: 44, color: COLOR.white, lineHeight: 1.1, gap: 14 });
        footer(slide, index, 'light');
        break;
      case 'fechamento': {
        slide.background = { data: asData('jpeg', await backgroundJpeg(post.gradient, 0.4)) };
        text(slide, title, { x: PAD, y: 100, w: 900, h: 290 }, { size: 58, color: COLOR.white, valign: 'bottom', lineHeight: 1.0 });
        text(slide, runs(paras, COLOR.white), { x: PAD, y: 410, w: 760, h: 100 }, { size: 24, color: COLOR.white, lineHeight: 1.2, gap: 10 });
        // Um botão roxo com texto branco, que leva ao formulário de contato.
        const label = presentationLabels(lang).visual.contactCta;
        slide.addText(label, {
          x: PAD * IN,
          y: 530 * IN,
          w: 300 * IN,
          h: 58 * IN,
          shape: pptx.ShapeType.roundRect,
          rectRadius: 29 * IN,
          fill: { color: PALETTE.primary },
          line: { type: 'none' },
          color: COLOR.white,
          fontFace: FONT,
          fontSize: Math.round(20 * PT),
          bold: true,
          align: 'center',
          valign: 'middle',
          margin: 0,
          hyperlink: { url: contactHref },
        });
        footer(slide, index, 'light');
        break;
      }
      case 'conclusao':
        slide.background = { color: PALETTE.card };
        slide.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 14 * IN, h: SLIDE.h * IN, fill: { color: PALETTE.primary }, line: { type: 'none' } });
        text(slide, title, { x: PAD, y: 170, w: 420, h: 300 }, { size: 50, color: COLOR.text, lineHeight: 1.0 });
        text(slide, runs(paras, COLOR.text), { x: 560, y: 176, w: 648, h: 430 }, { size: 25, color: COLOR.text, lineHeight: 1.25, gap: 16 });
        footer(slide, index, 'dark');
        break;
      case 'indicadores':
      case 'grafico':
      case 'comparacao':
      case 'passos':
      case 'leitura':
      case 'fontes': {
        if (!deckSlide.visual) {
          await plainSlide(slide, deckSlide, title, paras, index);
          break;
        }
        // Slide de dado: título e texto à esquerda, o visual à direita, fundo claro.
        slide.background = { color: deckSlide.kind === 'fontes' ? PALETTE.card : COLOR.white };
        const wide = deckSlide.kind === 'leitura' || deckSlide.kind === 'comparacao';
        const leftW = wide ? 380 : 470;
        const rightX = PAD + leftW + 52;
        text(slide, title, { x: PAD, y: 96, w: leftW, h: 200 }, { size: 38, color: COLOR.text, valign: 'bottom', lineHeight: 1.0 });
        text(slide, runs(paras, COLOR.body), { x: PAD, y: 316, w: leftW, h: 290 }, { size: 20, color: COLOR.body, lineHeight: 1.2, gap: 10 });
        const kit: PptxKit = { pptx, slide, text: (content, b, o) => text(slide, content, b, o), labels: presentationLabels(lang).visual, locale: HTML_LANG[lang] };
        drawVisual(kit, deckSlide.visual, { x: rightX, y: 100, w: SLIDE.w - PAD - rightX, h: 500 });
        footer(slide, index, 'dark');
        break;
      }
      default:
        await plainSlide(slide, deckSlide, title, paras, index);
    }
  }

  for (let i = 0; i < post.slides.length; i++) await addSlide(post.slides[i], i);

  return (await pptx.write({ outputType: 'nodebuffer' })) as Buffer;
}
