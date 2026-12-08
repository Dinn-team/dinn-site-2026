import type { FeatureContent } from '../types';
import { distribuicao } from './distribuicao';
import { giro } from './giro';
import { localizador } from './localizador';
import { mercado } from './mercado';
import { oportunidades } from './oportunidades';
import { preco } from './preco';
import { ruptura } from './ruptura';
import { territorio } from './territorio';

/** Funcionalidades com página completa (molde do Suporte). O Dinn tem página própria (DinnPage). */
export const FEATURE_CONTENT: Record<string, FeatureContent> = {
  territorio,
  ruptura,
  giro,
  preco,
  localizador,
  mercado,
  oportunidades,
  distribuicao,
};
