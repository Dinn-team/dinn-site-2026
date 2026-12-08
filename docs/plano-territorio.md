# Plano: Território no site (08/12/2026)

Objetivo: criar a página do Território e fazer dela a funcionalidade principal na home, no menu, no rodapé e em
toda seção que lista funcionalidades. A capa da página usa a apresentação guiada que já existe no portal.

Status (08/12/2026): decisões D1 a D7 aprovadas pelo Renan e implementadas na branch `feat/territorio`.
Pendentes: opção "Território" no campo `dinn_funcionalidades_interesse` do HubSpot (sem ela, o formulário de contato não
recebe o Território). O item do chat do site (`pt.ts`, palavra "territ") foi descartado: o site atual não usa essa lista.

## 1. O que o levantamento encontrou

### 1.1 A feature no portal

- O Território está em produção. Ele está na `main` do `dinn-manager-app` (PRs #280, #281, #284, #286, #287 e #289).
- Rota no portal: `/dashboard/territory`. Componente principal: `components/territorio/TerritorioScreen.tsx`.
- O nome na interface é **"Território"** (singular): menu, e-mails e apresentação.
- A tela tem dois momentos: escolher o recorte (Brasil › estado › cidade › bairro, Brick ou raio) e analisar o recorte.
- Partes da tela: mapa (globo 3D, mapa plano, prédios em 3D, mancha de calor), conversa com o Dinn, barra de contexto
  (onde, o quê, quando), cartão Sinais, cartão Indicadores, Mercado e share, ficha da farmácia, Prioridades.
- Sinais: Risco, Oportunidade, Concorrência e Baixa prioridade.
- Indicadores: Temperatura (0 a 100), Disponibilidade, Concorrência (0 a 100), Tríade (Distribuição, Demanda,
  Vendas), Preço contra a cidade, Campanhas, Giro e Procura.

### 1.2 O "vídeo de onboarding" não é um arquivo de vídeo

Este é o ponto principal do plano.

- No portal não existe `.mp4`, `.webm` nem link de vídeo externo para o Território.
- A apresentação é uma **apresentação guiada na tela real**. O mapa se move por roteiro, com dados de demonstração.
  O Dinn narra na conversa. Doc: `dinn-manager-app/docs/ONBOARDING_VIDEO.md`, variante de 27/11/2026.
- Roteiro: `lib/territorio/onboarding/scenes.ts`. São 13 cenas em 8 capítulos.
- Narração: 13 arquivos MP3 por idioma em `public/territorio/onboarding/{pt,en,es}/`.
- Tempos de cada frase: `lib/territorio/onboarding/narration.{pt,en,es}.json`.
- Duração: PT 3 min 52 s, EN 3 min 44 s, ES 3 min 57 s (soma dos manifestos).
- Consequência: o site não pode "apontar" para o vídeo. Precisamos **gravar** a apresentação em MP4.
  A gravação mostra exatamente o que o usuário vê no portal: mapa, áudio e conversa.

### 1.3 Como a sessão "Templates de e-mail" capturou as telas

Pasta: `dinn-os/emails-lancamento-previa/fonte/territorio-captura/`.

1. `preparar.py` abre uma cópia descartável do portal. Ele cria a página `/captura`, que mostra o
   `TerritorioScreen` real com a fonte de dados `territoryDemoApi` (o mundo de demonstração da apresentação).
2. `cenarios.mjs` define o roteiro de cada tela: cidade, recorte, conversa e nomes fictícios.
3. `capturar.mjs` usa Playwright no Chrome, tela de 1100 × 760 a 2x, tema claro.
   Só saem pedidos para a própria máquina e para o desenho do mapa (`tiles.openfreemap.org`).
4. Resultado: 24 telas reais em `territorio/img/01.jpg` a `24.jpg`, organizadas em 4 grupos de uso.

Vamos usar o mesmo método para o vídeo e para as telas da página.

### 1.4 Onde o site lista funcionalidades hoje

| Lista | Arquivo | Usada em |
|---|---|---|
| `home2.features.items` (10 itens) | `src/i18n/locales/{pt,en,es}.home2.ts:17-33` | Menu, menu do celular, rodapé, home "Como a Dinn funciona" |
| `features.items` (10 itens) | `src/i18n/locales/{pt,en,es}.offer.ts:382-484` | /funcionalidades, /plataforma, cartões da página do Dinn |
| `solutionsHub.features.items` (9 itens) | `pt.offer.ts:63-76` | /solucoes |
| `FEATURE_SLUGS` e `featurePath()` | `src/lib/site-map.ts:44-68` | Rotas /funcionalidades/<slug> |
| Formulário de contato | `src/lib/contact-form.ts:53, 70-78` | Campo "funcionalidade de interesse" |

Mapas por id que também recebem o Território:

- `FEATURE_DEMO` (`FeatureDemos.tsx:15-26`)
- `FEATURE_AREAS` (`FeaturesV2.tsx:33-44`)
- `DA` (`home2/Features2.tsx:24-27`)
- `ORDER` (`features/gradients.ts:7`)
- `ScreenKey` e `SCREENS` (`features/types.ts:6`, `shots.tsx:10`)
- `FEATURE_CONTENT` (`features/content/index.ts:11-19`)

Pontos de atenção:

- O texto "Dez funcionalidades" está em `pt.home2.ts:19`, na meta da /plataforma (`pt.pages.ts:314`), no comentário de
  `site-map.ts:44` e em `home2.css` (cerca da linha 234). EN e ES também mudam.
- A palavra "território" já aparece na **Oportunidades** (texto da home, `features.items`, `content/oportunidades.ts`
  e a tabela "Territórios" da tela em `RealMapDemos.tsx`). Isso pode confundir o visitante.
- O hero da /plataforma usa a tela da Ruptura fixa no código (`PlatformV2.tsx:108`).
- O único `<video>` do site é o hero da home (`Hero2.tsx`). Ele tem a receita do ffmpeg e o padrão prévia + vídeo
  completo. Vamos copiar esse padrão.

## 2. Decisões que preciso de você

Cada decisão tem a minha recomendação. As fases abaixo partem dessas recomendações.

| # | Decisão | Opções | Recomendação | Motivo |
|---|---|---|---|---|
| D1 | Nome e endereço | a) "Território", `/funcionalidades/territorio` · b) "Territórios", `/funcionalidades/territorios` | **a** | O portal, a apresentação e os 24 e-mails usam "Território". Um nome para um conceito. |
| D2 | Capa da página | a) Gravar a apresentação em MP4 · b) Redesenhar como tela animada do site (`ProductScreen`) | **a** | É a tela real com áudio e conversa. Redesenhar o globo 3D e a mancha de calor no `RealKit` perde fidelidade. |
| D3 | Telas das seções | a) Telas reais capturadas (fotos e trechos curtos em laço) · b) Telas redesenhadas no `RealKit` | **a**, com registro de exceção no DS v2 | É o nível dos e-mails. O DS v2 hoje pede tela animada, não print. O trecho em laço mantém o movimento. |
| D4 | Destaque na home | a) Primeiro em "Como a Dinn funciona" + nova seção do Território logo depois do hero · b) Só primeiro na lista · c) Trocar o vídeo do hero | **a** | Dá peso de principal sem trocar o vídeo institucional que acabou de entrar. |
| D5 | Idiomas do vídeo | a) PT, EN e ES · b) Só PT | **a** | A narração já existe nos 3 idiomas. O site troca de idioma no navegador. |
| D6 | Onde ficam os vídeos | a) `public/video/` no repositório · b) Armazenamento externo (Vercel Blob ou GCS) | **a**, se cada arquivo ficar até 25 MB | Segue o padrão do hero. Acima disso, o repositório pesa e vale o externo. |
| D7 | "Território" na Oportunidades | a) Trocar por "região" na Oportunidades e ligar as duas páginas · b) Deixar como está | **a** | Evita dois sentidos para a mesma palavra. |

## 3. Fases

### Fase 1. Gravar a apresentação (no `dinn-manager-app`, cópia descartável)

Nada desta fase entra no repositório do portal.

1. Criar uma cópia descartável da `origin/main` do portal (a `main` local está velha, parada no PR #197).
2. Aplicar os ganchos de `preparar.py` e criar a página `/captura-apresentacao`. Ela mostra o `TerritoryTour` com
   `territoryDemoApi`, começa sem clique e esconde os botões do tocador.
3. Gravar a imagem com Playwright pelo CDP (`Page.startScreencast`), em 1600 × 1000, tema claro.
   O `recordVideo` do Playwright grava com qualidade baixa, por isso não vamos usá-lo.
4. Montar o áudio com ffmpeg a partir dos 13 MP3 e dos tempos do manifesto. Juntar imagem e áudio.
5. Comprimir com a receita do `Hero2.tsx` (H.264, CRF 28, `faststart`, 1600 px). Fazer os 3 idiomas.
6. Gerar a partir dos manifestos:
   - legendas `territorio-{pt,en,es}.vtt` (frase por frase, com `startMs` e `endMs`);
   - capítulos `territorio-capitulos-{pt,en,es}.vtt` (os 8 capítulos).
7. Fazer a prévia muda em laço (15 a 20 s, cerca de 1,5 MB) e a capa em `.jpg`.
   A capa é uma tela limpa capturada, sem a conversa pela metade.
8. Conferir quadro a quadro: sem selo "Beta", sem "Novo", sem cadeado, sem nome real de cliente.

Arquivos de saída no site:

- `public/video/territorio-v1-{pt,en,es}.mp4`
- `public/video/territorio-previa.mp4` e `territorio-previa.jpg`
- `public/video/territorio-{pt,en,es}.vtt` e `territorio-capitulos-{pt,en,es}.vtt`

### Fase 2. Capturar as telas das seções (mesmo método dos e-mails)

1. Reaproveitar `cenarios.mjs` e `capturar.mjs` dos e-mails, no tamanho do site: 1280 × 800 a 2x, tema claro.
2. Gerar fotos (`.webp`) para "Onde aparece" e trechos em laço de 5 a 8 s (`.mp4`, sem som) para "Por dentro".
3. Pasta: `public/territorio/` (fotos) e `public/video/territorio/` (trechos).
4. Toda imagem leva a legenda "Dados e nomes ilustrativos. Mapa: © OpenStreetMap."
5. Não mostrar cidades sem desenho no mapa (ex.: Rio de Janeiro, Vitória). A correção está no PR #225 do portal.

### Fase 3. Página `/funcionalidades/territorio`

Base: o molde do Suporte que as sete funcionalidades já usam (`FeatureDeepPage.tsx`).

1. Ensinar o hero do molde a aceitar vídeo: prévia muda em laço, botão de play redondo, vídeo completo com
   controles, legendas e capítulos. Com "reduzir movimento", só a capa parada.
2. Criar `src/components/features/content/territorio.ts` (PT) e as versões `en/` e `es/`.
   Escrever primeiro em EN e seguir o ASD-STE100.
3. Seções, na ordem do molde:

| Seção | Conteúdo | Fonte |
|---|---|---|
| Hero | Título, apoio, botão para `/contato` e o vídeo | `territory-onboarding.ts` (título e os 3 pontos) |
| Como funciona | 3 passos: escolher o recorte, ler os sinais, agir até a farmácia | `scenes.ts` |
| Pergunte ao Dinn | Conversa animada (`DinnChat`) com 2 voltas e 3 perguntas | Frases de exemplo dos e-mails |
| Onde aparece | Menu do portal, mapa do Brasil com Sinais, conversa | Fotos da fase 2 |
| Por dentro | Seção fixada: Sinais, Indicadores, Mercado e share, Ficha da farmácia, Prioridades | Trechos da fase 2 |
| Como ler o resultado | Sinais, Temperatura, Concorrência, Tríade, situação da farmácia, Observado/Estimado/Inferido | `sinais.ts`, `temperatura.ts`, `triade.ts` |
| O que faz e o que não faz | Limites da leitura | Apresentação, cena "fontes" |
| Como usar bem | Os 4 grupos dos e-mails | `casos-territorio.mjs` |
| Junto com | Dinn, Localizador, Oportunidades | Lista de funcionalidades |
| Dúvidas | Perguntas frequentes | A escrever e revisar com você |

4. Regras de afirmação para o texto:
   - Temperatura e Concorrência são estimativas. Procura vem de buscas no Google (inferido).
   - D-1 não é tempo real. "Estoque agora" vale só para lojas compatíveis.
   - A Projeção está "em validação" no portal. Fica fora da página.
   - Sem promessa de resultado. Sem nome real de rede, laboratório ou produto.
5. Registrar o slug em `FEATURE_SLUGS`, `FEATURE_CONTENT`, `ScreenKey`, `SCREENS`, `ORDER` e `FEATURE_AREAS`.
6. Meta (título e descrição) em PT. EN e ES seguem a regra atual do molde.

### Fase 4. Território como funcionalidade principal no site todo

1. **Listas:** pôr o Território em primeiro lugar em `home2.features.items`, `features.items` e
   `solutionsHub.features.items`, nos 3 idiomas. Isso muda o menu, o menu do celular e o rodapé de uma vez.
2. **Home, "Como a Dinn funciona":** criar `TerritoryClipDemo`, um quadro que toca um trecho em laço dentro da moldura
   das telas. Registrar em `FEATURE_DEMO` e `DA`.
3. **Home, seção nova do Território** logo depois do hero (D4). Padrão da seção 5 do DS v2: título à esquerda,
   apoio à direita, a prévia em laço e o botão para a página.
4. **/plataforma:** trocar a tela fixa da Ruptura no hero pela prévia do Território.
5. **/funcionalidades:** o seletor e os cartões seguem a nova ordem.
6. **Contagem:** "Dez" vira "Onze" em PT, EN e ES (`home2`, meta da /plataforma, comentário de `site-map.ts`,
   `home2.css`).
7. **Oportunidades (D7):** trocar "território" por "região" em `pt.home2.ts:27`, `features.items` e
   `content/oportunidades.ts` (3 idiomas). Pôr o Território em "Junto com".
8. **Formulário de contato:** acrescentar o Território em `FEATURE_VALUES` e no mapa de origem.
9. **Chat do site:** apontar a palavra "territ" (`pt.ts:103`) para a nova página.

### Fase 5. Documentos

1. `rules/DESIGN_SYSTEM_V2.md`:
   - 10.7: onze funcionalidades, Território em primeiro.
   - Seção nova: "Telas reais capturadas e vídeo de capa", com o método da fase 1 e 2 e a exceção da regra do print.
   - Estado das páginas (seção 9).
2. `docs/padrao-telas-animadas.md`: quando usar trecho capturado no lugar de tela redesenhada.
3. `docs/territorio-captura.md`: passo a passo para gravar de novo quando o portal mudar.

### Fase 6. Verificação

1. Skill `design-taste-frontend` antes e depois, com captura de tela.
2. `npx tsc --noEmit -p . --noUnusedLocals` sem erro nos arquivos tocados.
3. `node node_modules/astro/bin/astro.mjs build`.
4. Conferir em 1440, 768 e 375 px. Conferir com "reduzir movimento".
5. Vídeo: toca, pausa, troca legenda e áudio quando muda o idioma, mostra capítulos.
6. Peso da página: a prévia carrega primeiro. O vídeo completo só baixa no play (`preload="none"`).
7. Menu, rodapé e listas com o Território em primeiro nos 3 idiomas.
8. Local primeiro. Depois, branch e PR. A `main` publica na Vercel.

## 4. Riscos

| Risco | Efeito | Como tratar |
|---|---|---|
| Vídeo grande | 3 min 52 s com mapa em movimento pode passar de 25 MB por idioma | Medir depois da fase 1. Se passar, usar D6 b ou 1280 px. |
| Mapa sem desenho em 38 cidades | Tela errada no vídeo ou nas fotos | A apresentação usa Campinas. Evitar as cidades do PR #225. |
| Portal muda a tela | Vídeo e fotos ficam velhos | Guardar o método em `docs/territorio-captura.md` e gravar de novo. |
| Voz sintética sem aviso | O protocolo da voz pede aviso em canal novo (doc do portal, regra 6) | Confirmar com você antes de publicar. |
| Voz e busca de endereço | Dependem de chaves ligadas em produção | Só mostrar na página o que está ligado para todos os clientes. |

## 5. Ordem de execução

1. Você decide D1 a D7.
2. Fase 1 e fase 2 (gravação e capturas). Elas podem rodar em paralelo com a fase 4, que não depende dos arquivos.
3. Fase 3 (página).
4. Fase 4 (resto do site).
5. Fase 5 e fase 6.
