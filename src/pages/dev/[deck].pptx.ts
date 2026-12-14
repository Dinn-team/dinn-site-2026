// Só em desenvolvimento: PPTX do fixture da apresentação versão 2.
import type { APIRoute } from 'astro';
import { buildPresentationPptx } from '@/lib/presentation-pptx';
import { fixturePost, devPaths } from '@/lib/__fixtures__/deck-v2-post';

export const getStaticPaths = devPaths;

export const GET: APIRoute = async ({ site }) => {
  const bytes = await buildPresentationPptx(fixturePost(), 'pt', site ?? new URL('https://www.dinn.ai'));
  return new Response(new Uint8Array(bytes), {
    headers: { 'Content-Type': 'application/vnd.openxmlformats-officedocument.presentationml.presentation' },
  });
};
