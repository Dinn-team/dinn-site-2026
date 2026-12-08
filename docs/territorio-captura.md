# Como gravar de novo o vídeo do Território

O site usa a **apresentação guiada do portal** como vídeo. O portal não tem esse vídeo em arquivo: ele roda na tela.
Grave de novo quando a tela ou o roteiro do Território mudar no `dinn-manager-app`.

## O que sai

| Arquivo | Uso |
|---|---|
| `public/video/territorio-v1-{pt,en,es}.mp4` | Vídeo completo com narração |
| `public/video/territorio-v1-{pt,en,es}.vtt` | Legendas |
| `public/video/territorio-v1-capitulos-{pt,en,es}.vtt` | Capítulos |
| `public/video/territorio-v1-previa-{pt,en,es}.mp4` e `.jpg` | Prévia muda em laço e capa |
| `public/territorio/v1/*` | Telas das seções e trechos curtos |

A cada gravação nova, troque `v1` por `v2` nos nomes e em `src/lib/territory-video.ts` e no conteúdo
(`src/components/features/content/**/territorio.ts`). Assim o navegador não serve o arquivo antigo.

## Passo a passo

1. Crie uma cópia descartável do portal a partir da `origin/main`:

   ```bash
   git -C C:/Dev/Dinn/dinn-manager-app worktree add --detach C:/Dev/Dinn/wt-captura-territorio origin/main
   ```

2. Ligue as dependências com uma junção (não copie a pasta). Use um worktree que já tenha `node_modules` instalado.
3. Copie `scripts/territorio-video/pagina-captura.tsx.txt` para `app/captura-apresentacao/page.tsx` na cópia.
4. Crie `.env.local` na cópia com `NEXT_PUBLIC_API_URL=http://localhost:3999`,
   `NEXT_PUBLIC_SUPPORT_API_URL=http://localhost:3999/orion` e `NEXT_PUBLIC_TERRITORY_DINN=backend`.
5. Suba a cópia na porta 3111: `node node_modules/next/dist/bin/next dev -p 3111`.
6. Em uma pasta de trabalho fora do repositório, instale `playwright-core` e copie os três scripts de
   `scripts/territorio-video/`.
7. Para cada idioma (`pt`, `en`, `es`):

   ```bash
   node gravar.mjs pt
   node montar.mjs pt C:/Dev/Dinn/wt-captura-territorio/public/territorio/onboarding/pt C:/Dev/Dinn/dinn-site-2026/public/video/territorio-v1-pt.mp4
   node cortar.mjs pt
   ```

8. Remova a cópia do portal quando terminar. Nada dela entra no repositório do portal.

## Cuidados

- A gravação leva cerca de 5 minutos por idioma. Não rode build nem compressão junto: os quadros caem.
- O Chrome grava sem janela, com a placa de vídeo (`--use-angle=d3d11`). Com janela visível, fechar a janela
  interrompe a gravação.
- Só dados de demonstração. Nenhum pedido sai da máquina, a não ser o desenho do mapa (`openfreemap.org`).
- Confira o vídeo quadro a quadro antes de publicar:

  ```bash
  ffmpeg -i public/video/territorio-v1-pt.mp4 -vf "fps=1/11,scale=640:-2,tile=4x6" -frames:v 1 folha.jpg
  ```
