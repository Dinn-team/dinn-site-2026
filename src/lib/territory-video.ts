// Vídeo do Território: a apresentação guiada do portal (dinn-manager-app, components/territorio/onboarding),
// gravada da tela real com o mundo de demonstração e a narração do Dinn em cada idioma.
// Como gravar de novo: docs/territorio-captura.md. Troque o número da versão (v1, v2…) a cada gravação nova,
// para o navegador e a CDN não servirem o arquivo antigo do cache.

export type TerritoryVideo = {
  /** Vídeo completo, com narração. Só baixa no play. */
  src: string;
  /** Prévia sem som, em laço (antes do play). */
  preview: string;
  poster: string;
  /** A tela do Território nas listas de funcionalidades: o globo com os sinais e o voo até a farmácia. */
  screen: string;
  screenPoster: string;
  /** Legendas frase a frase, tiradas da narração. */
  captions: string;
  /** Os capítulos da apresentação. */
  chapters: string;
  srclang: string;
};

const LANGS = ['pt', 'en', 'es'] as const;
type Lang = (typeof LANGS)[number];

export function territoryVideo(lang: string): TerritoryVideo {
  const l: Lang = (LANGS as readonly string[]).includes(lang) ? (lang as Lang) : 'pt';
  return {
    src: `/video/territorio-v1-${l}.mp4`,
    preview: `/video/territorio-v1-previa-${l}.mp4`,
    poster: `/video/territorio-v1-previa-${l}.jpg`,
    screen: `/territorio/v1/tela-${l}.mp4`,
    screenPoster: `/territorio/v1/tela-${l}.webp`,
    captions: `/video/territorio-v1-${l}.vtt`,
    chapters: `/video/territorio-v1-capitulos-${l}.vtt`,
    srclang: l === 'pt' ? 'pt-BR' : l,
  };
}
