// Apresentação de teste (versão 2) montada do fixture, sem Sanity.
// Só as páginas de src/pages/dev e o script de verificação importam isto.
// Os dados são inventados, só para ver o desenho. Não entram no build de produção.

import deck from './deck-v2.json';
import { deckSlides, DECK_GRADIENTS, type PresentationData, type PresentationPost } from '@/lib/presentations';

export const FIXTURE_SLUG = 'apresentacao-v2';

export function fixturePost(): PresentationPost {
  const presentation = deck as PresentationData;
  return {
    _id: 'fixture-deck-v2',
    title: 'Ruptura nas farmácias: o que os dados mostram em 2026',
    slug: { current: FIXTURE_SLUG },
    excerpt: 'Fixture de teste do desenho dos slides de dado. Não é conteúdo publicado.',
    author: 'Dinn',
    publishedAt: '2026-12-14T12:00:00.000Z',
    categories: [],
    language: 'pt',
    translationKey: 'fixture-deck-v2',
    presentation,
    slides: deckSlides(presentation),
    gradient: DECK_GRADIENTS[0],
  };
}

/** Rotas de desenvolvimento: só existem com `astro dev`. Em produção a lista é vazia. */
export function devPaths() {
  return import.meta.env.DEV ? [{ params: { deck: FIXTURE_SLUG } }] : [];
}
