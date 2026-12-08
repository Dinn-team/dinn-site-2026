# Design System v2 — base de toda tela do site

> **Fonte da verdade visual desde 29/10/2026.** Substituiu o v1 (Britti Sans), removido do repositório em 12/11/2026.
> A home nova é o modelo. Toda página, hero e seção nova segue este arquivo.
> Referências de origem: `rules/REFERENCES_UI_UX.md` (Harvey e ElevenLabs).
> Código de referência: `src/components/home2/*` e `src/styles/home2.css`.

## 1. Princípios

1. **Menos é mais.** Uma ideia por seção. Título curto, 1 frase de apoio, 1 ação.
2. **Imagem manda, texto apoia.** Mostre o produto. Texto fica curto e cinza.
3. **Uma cor de título.** Todo título usa `--foreground`. Sem destaque roxo, sem itálico, sem duas cores no mesmo título.
4. **Botão sempre com texto branco.** Nunca preto sobre roxo, nunca roxo e preto juntos no mesmo botão.
5. **Texto branco sobre cor.** Fundo com gradiente ou foto leva camada escura (35 a 70 %) e texto branco.
6. **Sem tag de status.** Nada de "Beta", "Novo" ou "Em breve" na interface do site.
7. **Cor só no conteúdo.** A interface é neutra. A cor vem dos gradientes da marca e do botão principal.
8. **Respiro.** Seções com muito espaço; nada encostado.
9. **Texto em STE** (ASD-STE100, ver `CLAUDE.md`).

## 2. Tokens (tema shadcn, preset `b1hriBA3cW`)

Os tokens vivem em `src/styles/global.css`. Use sempre o token, nunca o hex.

| Uso | Token |
|---|---|
| Fundo da página | `--background` |
| Superfície (cards, seções alternadas) | `--muted` |
| Texto e títulos | `--foreground` |
| Texto secundário | `--muted-foreground` |
| Borda | `--border` |
| Marca / botão principal | `--primary` (único roxo; derivados só por `color-mix` com transparência) |
| Texto sobre `--primary` e sobre imagem escura | `#fff` |
| Raio base | `--radius` (0,625 rem); card = 16 px; mídia grande = 12 a 24 px; botão = do tema |

Aliases do DS antigo ainda funcionam (`--bg-page`, `--text-primary`, `--brand`…), mas **não use em código novo**. `--brand` substitui o antigo `--accent` (que colide com o `--accent` do shadcn).

## 3. Tipografia

- **Títulos:** Roboto (`--font-display`), peso 400, tracking negativo.
- **Texto e UI:** Inter (`--font`).
- Não use Britti Sans.

| Elemento | Tamanho |
|---|---|
| H1 do hero | `clamp(36px, 5vw, 76px)`, entrelinha 1,04, **no máximo 3 linhas** |
| H2 de seção | `clamp(30px, 3.4vw, 48px)`, entrelinha 1,1 |
| Subtítulo de seção | 16 px, `--muted-foreground`, até 46 ch |
| Nome de card | 17 a 22 px, peso 500 |
| Texto de apoio / link | 14 a 15 px |

## 4. Layout

- Container `.h2-wrap`: `max-width: 1472px`, lateral `clamp(24px, 4vw, 56px)`.
- Seção `.h2-section`: padding vertical `clamp(72px, 9vw, 120px)`.
- Alterne fundo entre seções: `--background` e `--muted`.
- Toda seção nova começa com `.h2-head` (título + ação) ou `.h2-head.is-stack` (título + subtítulo).
- O design system antigo põe `margin-bottom: 80px` em `<section>`. Dentro de `.h2` a margem é zero. Páginas novas devem usar o wrapper `.h2`.
- Menu e rodapé são globais: **não mude** a estrutura. Só acrescente ou renomeie itens.

## 5. Padrões de seção (copie estes)

| Padrão | Componente | Regras |
|---|---|---|
| **Hero** | `Hero2.tsx` | Título à esquerda, subtítulo e botão à direita. Abaixo, mídia larga com textura e player/imagem. 1 botão primário + 1 link. |
| **Card de cliente / caso** | `Customers2.tsx` | Gradiente de `public/gradients`, camada preta 40 %, logo branca, nome, link "→". 3 visíveis, o resto em carrossel com setas (desktop). |
| **Lista + imagem (fixada)** | `Features2.tsx` | Seção fixada (sticky): a rolagem percorre os itens, 70 vh cada. Nomes curtos à esquerda; o ativo abre 1 frase e "Saiba mais" e mostra uma linha de avanço; a imagem passa como slide horizontal à direita. Clicar num nome rola até ele. Sem tags. |
| **Cards de área** | `Areas2.tsx` | Ilustração isométrica em linha fina (seção 7.1) animada no hover, nome, 1 frase de promessa. Fundo `--muted`. |
| **Showcase com abas** | `Showcase2.tsx` | Título central, até 3 abas em pílula, 5 posições fixas (cards + blocos vazios sutis), tudo visível em uma tela. |
| **Cards de recurso** | `Resources2.tsx` | 4 cards com gradiente e camada escura. Texto branco. |
| **Chat flutuante** | `ChatWidget2.tsx` | Botão à direita; abre no mesmo lugar, maior. Perguntas guiadas com `message-scroller`. Substitui qualquer seção de FAQ. |

Antes de criar um padrão novo, veja se algum acima serve. Se faltar, crie na mesma linguagem e acrescente aqui.

## 6. Componentes base

- **Botão:** `.btn .btn-primary` (fundo `--primary`, texto branco). Link secundário: `.h2-link` (texto `--foreground`, seta).
- **Abas:** pílula com borda `--border`; ativa com fundo `--background` e sombra leve.
- **Chip de mensagem do chat:** pílula/raio 16, borda `--border`.
- **Gradientes:** `public/gradients/g00…g11.avif`. Roxos e escuros: `g00`, `g08`, `g11`. Sempre com camada escura se houver texto.
- **Logo:** `Dinn_logo_v2_Dark` (logo escuro) sobre fundo claro e `Dinn_logo_v2_Light` (logo claro) sobre fundo escuro. Use os PNGs de `public/logo/` (8 KB). Os SVGs novos têm 12 MB cada, com imagem embutida: não use no site. Altura: 28 px no menu, 30 px no rodapé, 26 px sobre mídia. Favicon: `favicon.png` (64 px), `favicon-32.png` e `apple-touch-icon.png`, gerados de `Icon-Dinn-v2.png`.

## 6.1 Gradiente por página

O roxo `g00` é da home e da marca. Cada página interna usa **outro gradiente**, escolhido pela reação que a página deve provocar. Hero e fundo de formulário usam o do quadro. Texto sobre gradiente claro exige camada escura; cartões por cima não.

| Página | Gradiente | Reação |
|---|---|---|
| Home | `g00` roxo | Marca, ambição |
| Contato | `g07` laranja e amarelo | Calor, convite à ação |
| Confiança | `g06` verde-água e lilás | Calma, segurança |
| Plataforma | `g11` azul e violeta | Tecnologia |
| Soluções | `g08` violeta e rosa | Variedade |
| Sobre | `g11` azul e violeta | Seriedade, instituição |
| Clientes | `g09` rosa e laranja | Pessoas, prova |
| Planos | `g09` rosa e laranja | Decisão, valor |
| Recursos | `g03` creme e lilás | Leitura, calma |
| Pesquisas | `g10` amarelo e azul-claro | Curiosidade |

### Índice da página (páginas longas)

Traços fixos na borda direita (`.tr-index`, ver `TrustPage.tsx`): o da seção atual fica maior e em roxo, e o nome aparece ao passar o mouse. Só aparece dentro do corpo da página (IntersectionObserver). Nunca fica perto do menu principal. Use em páginas com 4 ou mais seções. Some abaixo de 1100 px.

### Colunas com fio fino

Itens paralelos (planos, tipos de sinal, modos de pesquisa) ficam em colunas separadas por fio de 1 px, com os rótulos numa coluna só e linhas alinhadas por subgrade (`.tr-sg`, `.pl-grid`). No celular viram cartões, com o rótulo em cada linha.

## 7. Imagens

- Sem imagem final: placeholder neutro ou gradiente da marca. Marque com `data-placeholder`.
- Animação de produto só com o front real do Dinn Manager (dados mock). Se não houver, use print.
- Nunca desenhe elemento que não existe no produto.

## 7.1 Ilustrações em linha (biblioteca própria)

Código: `src/components/illustrations/` (base isométrica em `iso.tsx`, peças em `index.tsx`) e `src/styles/illustrations.css`. Referências: Linear, ElevenLabs.

- Desenho isométrico, linha de **1 px** que não engrossa com a escala (`vector-effect: non-scaling-stroke`).
- Faces na cor do fundo (`--background`), traço em `--foreground`, guias pontilhadas, **um único detalhe** em `--primary`.
- Todas têm a mesma proporção (1,44:1). Cada uma define o seu `vb` (viewBox) com 20 % de folga.
- Movimento só no hover do cartão (`.il-host`): camadas que se abrem, lâminas que abrem em leque, fontes que se aproximam, fluxo que corre. Respeita `prefers-reduced-motion`.
- Peças atuais: Recursos (`resources.tsx`: `IlBlog`, `IlCases`, `IlChangelog`, `IlLayers`), Pesquisas (`IlStack`, `IlPlates`, `IlSources`, `IlFlow`) Planos, em "Além da assinatura" (`IlMcp`, `IlConnect`, `IlSearch`, `IlSteps`), Confiança, em "Três tipos de sinal" (`trust.tsx`: `IlObserved`, `IlEstimated`, `IlInferred`; linha cheia = dado direto, tracejada = estimado ou inferido), Sobre, em "Fale com a Dinn" (`about.tsx`: `IlContact`, `IlSupport`, `IlPrivacy`), e home, em "Para a sua área" (`areas.tsx`: `IlPricing`, `IlTrade`, `IlSupply`, `IlSac`, `IlLaunch`, `IlGovern`). Para criar outra, use `Box`, `Line3` e `Poly3`; desenhe do mais longe (x + y menor) para o mais perto.
- `.il-host.is-hover` força o estado de hover (testes e toque).

## 8. Responsivo

- ≤ 1024 px: hero em 1 coluna; grades em 2 colunas.
- ≤ 640 px: 1 coluna; setas do carrossel somem (rolagem por toque); blocos vazios do showcase somem.
- Chat: largura `min(400px, 100vw − 32px)`, altura `min(620px, 100dvh − 96px)`.
- Respeite `prefers-reduced-motion`.

## 9. Páginas internas (regra para as próximas telas)

Cada página interna passa a seguir este fluxo:

1. **Hero** no padrão da home (título à esquerda, apoio à direita, mídia opcional). Sem hero escuro com cena animada.
2. **Seções** só com os padrões da seção 5.
3. **Remova** ruído: bordas pesadas, sombras fortes, selos, textos longos ao lado de imagem, duas cores em título.
4. **Fechamento:** o chat flutuante já cobre dúvidas. Termine com o rodapé global.
5. Migrar uma página por vez, junto com o texto em STE.

Estado das páginas (atualize ao migrar): Território ✅ (08/12/2026, seção 10.12) · home ✅ · plataforma ✅ · funcionalidades ✅ (9 funcionalidades, 8 páginas, 03/11/2026) · soluções ✅ (+6 áreas ✅, 03/11/2026) · clientes ✅ · recursos (blog, casos, novidades, comparativos) · planos ✅ · confiança ✅ · sobre ✅ · contato ✅ · integrações · cobertura · pesquisas ✅.
Migradas depois: termos, privacidade e cookies, suporte (`LegalPage.astro`: índice lateral ou duas colunas), recursos, novidades, comparativos, casos (galeria) e blog. Suporte refeito do zero a partir de `dinn-manager-app/docs/suporte` (`src/components/support/*`: maquetes do portal em `.pt`, demonstrações animadas em `demos.tsx`, textos em `content.ts`; flag `ZOE_LIVE` a confirmar). Casos de uso (galeria e detalhe) ✅ em 03/11/2026, pelo padrão da seção 10. Ainda no layout antigo: guias (`/recursos/[slug]`) e artigo do blog.

### Maquetes animadas do produto (Suporte)

Para mostrar o produto, não corte um print estático. Use uma demonstração animada que mostra a tela inteira (`src/components/support/demos.tsx`).

- Cada demonstração roda em laço com um script de pausas (`useScript`). Depois do cleanup, a pausa nunca termina, para um laço antigo não mexer na tela.
- Com "reduzir movimento" ligado, mostre só o estado final.
- Cursor: seta clássica de 30 px (`Cursor`). A ponta fica no ponto clicado. O clique é um anel (`demo-ripple`), nunca um `scale` no cursor. Meça o alvo de novo antes de clicar.
- Todo `svg` fixo dentro de pai sem largura precisa de `max-width: none`: o estilo base limita o `svg` a 100% do pai.
- Maquetes do portal (`.pt`) usam a logo escura do site (`/logo/Dinn_logo_v2_Dark.png`, 20 px), porque o fundo é claro. Botão roxo sempre com texto branco, também dentro de regras copiadas de referência.
- Seção com várias etapas: use a seção fixada da home (`h2-pin`, `h2-feat-*`). A rolagem troca a etapa e a imagem.
- Cartões lado a lado usam o mesmo quadro (`aspect-ratio`) para ter a mesma altura.
- Todo botão de entrada leva a `/contato` (`contactUrl(origem)`). A Dinn é B2B enterprise: não linke `app.dinn.ai` nem login.

## 10. Checklist antes de entregar uma tela

- [ ] Título em 1 cor, até 3 linhas (hero).
- [ ] Botões com texto branco.
- [ ] Texto branco só sobre fundo escuro ou camada escura.
- [ ] Nenhuma tag de status.
- [ ] Tokens do tema, sem hex solto.
- [ ] Texto em STE nos 3 idiomas (EN, PT, ES).
- [ ] Desktop, tablet e mobile conferidos.
- [ ] `pnpm build` passa.


## 10. Padrão de atualização de páginas (definido em 03/11/2026)

A identidade visual da marca é a regra de design do site. Este padrão vale para toda página que ainda está na versão antiga ou que usa cor, fonte e grafia fora da identidade. Primeira página migrada por ele: **Casos de uso** (galeria e detalhe).

### 10.1 Paleta da identidade

| Cor | Hex | Token | Uso |
|---|---|---|---|
| Preto da marca | `#08090A` | `--brand-ink` | Fundo escuro de palcos, texto sobre cor clara |
| Roxo Dinn | `#7008E7` | `--primary` | Cor principal. Botão, links ativos, destaque único |
| Verde-limão | `#E4F222` | `--brand-lime` | Apoio: marcas de confirmação, passo ativo, avatar. Texto sobre ele é `--brand-ink` |
| Laranja | `#FD673E` | `--brand-orange` | Apoio: calor, alerta, convite à ação |

- O roxo manda. Verde-limão e laranja entram como apoio, nunca no lugar do roxo no botão principal.
- Roxo oficial único: `#7008E7` (decisão do Renan em 26/11/2026). É o valor do token `--primary`, do Portal e das telas do produto.
- Tons de apoio do roxo: hover `#5B06BD`, lilás `#C9AAF7`, trilha `#F1EBFC`, suave `#E1D0FB`.
- `#5130E9` e `#5625F2` saíram de uso. Não use em peça nova.
- Mantém valendo: título em uma cor só, botão com texto branco, sem tag de status.

### 10.2 Roteiro de uma atualização

1. **Varredura.** Rode `node .claude/skills/design-taste-frontend/scripts/inspect.mjs <url> --out .taste-skill/<pagina>-before` e leia as capturas. Registre as falhas.
2. **Layout v2.** Hero no padrão da home, seções nos padrões da seção 5, wrapper `.h2`, `.h2-head`, `.h2-section`. Troque classes antigas (`sp-*`, `wrap`, `as-*`) por `.h2-*` ou por classes novas do tema `<pagina>2`/`cs3`.
3. **Fonte e grafia.** Roboto nos títulos (peso 400), Inter no resto. Rótulos em caixa normal, sem eyebrow em caixa alta, sem numeração decorativa. Corpo a partir de 16 px.
4. **Cor.** Neutro por padrão. Dê cor com os degradês e com verde-limão ou laranja em pontos pequenos.
5. **Degradês.** Veja 10.3. Cada tipo de conteúdo recebe um degradê. Texto branco só sobre degradê escuro com camada de 30 a 45 %.
6. **Ilustração com movimento no hover.** Use as ilustrações de `src/components/illustrations/` dentro de um `.il-host`. O cartão inteiro dispara a animação. Respeite `prefers-reduced-motion`.
7. **Vínculo.** Toda página de história aponta para a página de clientes (`PATHS.customers`) e vice-versa.
8. **Fechamento.** Reinspecione em `.taste-skill/<pagina>-after`. Alvo: nenhuma falha, exceto "roxo" (é a marca) e "título de 3 linhas" (o DS permite 3).

### 10.3 Biblioteca de degradês

- Originais: `public/gradients/g00…g11.avif` (2400 px, leves).
- Novos da pasta `public/gradients/*-unsplash.avif` são pesados (até 4 MB). **Não use direto.** Use as cópias web de 1920 px em `public/gradients/web/`.

| Arquivo (`web/…`) | Cor | Uso indicado |
|---|---|---|
| `roxo-noite` | roxo e preto | Preço, inteligência. Palco escuro |
| `verde-noite` | verde-escuro e verde-claro | Supply, calma. Palco escuro |
| `laranja-noite` | laranja, vinho e preto | SAC, calor. Palco escuro |
| `azul-noite` | azul e preto | Trade, tecnologia |
| `vinho-noite` | vermelho e preto | Marketing, lançamento |
| `grafite` | cinza-claro e preto | TI, dados, governança |
| `lilas-azul` | lilás e azul | Fundo claro atrás de ilustração |
| `azul-claro` | creme e azul-claro | Fundo claro |
| `pessego`, `laranja-bolha` | laranja e pêssego | Fundo claro quente, fechamento |
| `rosa-fluxo`, `arco`, `rubro` | rosa, multicor, vinho | Reserva. Revise o contraste antes de usar |

Para texto escuro (fechamento, cartão claro) use `g10` (amarelo), `g03` ou `lilas-azul`. Para texto branco use os `*-noite` e `grafite`.

### 10.4 Casos de uso (modelo da migração)

- Galeria e detalhe: `src/components/site/CasesPages.tsx`, estilos em `src/styles/site-cases2.css`.
- O detalhe tem hero com gradiente escuro da área e a ilustração da área em um painel claro, problema com citação em gradiente, palco de rolagem (cena animada) sobre o gradiente, solução com resultados em verde-limão, casos relacionados e fechamento.
- Os casos de cliente ficam anônimos (decisão do Renan, 03/11/2026). Não há página por cliente nem campo de cliente em `src/data/cases.json`. O vínculo é com a página geral `/clientes`.

### 10.5 Clientes (/clientes e /clientes/<slug>)

- Modelo: as páginas de cliente do Clay (resumo, impacto, história, números, mais clientes). Código em `src/components/site/CustomersPages.tsx`, estilos em `src/styles/site-customers.css`, conteúdo em `src/data/customers/<slug>.ts`.
- Para criar a página de um cliente novo: acrescente uma entrada em `customers.ts` (a rota `/clientes/<slug>` nasce sozinha) e confirme o logo em `src/lib/clients.ts` e a cor em `src/lib/client-brand.ts`.
- O carrossel da home (`Customers2.tsx`) leva ao `/clientes/<slug>`. Cliente sem página leva a `/clientes`. Hoje todos os cinco têm página. Na página de um cliente, o mesmo carrossel mostra os demais.
- **Gráficos e telas nos cases (03/11/2026).** Cada bloco de `src/data/customers/<slug>.ts` aceita `viz`: barras, rosca, linha, antes e depois, linha do tempo, ilustração isométrica e tela do produto (`CaseViz.tsx`, `site-case-viz.css`). Use só número que já está no texto do bloco. Se o gráfico cobre a tabela inteira, tire a tabela. As telas (`AppScreens.tsx`) vêm do briefing `dinn-manager-app/docs/site-reproducao`: só Início, Localizar Produto e Mercado, com dados fictícios, dado de ontem (D-1) e a legenda "Dados e nomes ilustrativos". Sem telas Beta e sem as telas de rota, visita e NBA, que estão fora do menu atual.
- Citação só aparece com `approved: true`. Cada trecho que o documento do caso marca como "REVISAR" fica fora até a confirmação do cliente.
- O conteúdo está em português. EN e ES mostram o texto em português; os rótulos da interface já têm tradução (`clients.page.*`).

### 10.6 Soluções (/solucoes e /solucoes/<area>)

- Código: `src/components/site/SolutionsV2.tsx`, estilos em `src/styles/site-solutions2.css`, tema por área em `src/components/site/area-theme.ts` (ilustração, degradê claro, escuro e de fechamento).
- **Página principal:** hero com a tela Início do Dinn (`AppScreen`) sobre `g08`; "Por área" (cartões com ilustração e hover); "Por objetivo" (linhas com fio fino); "Por funcionalidade" (cartões); fechamento.
- **Página de área:** hero só com a tela do Dinn animada sobre o degradê escuro da área (a ilustração isométrica fica nos cartões, não na capa); pergunta e decisões; palco de rolagem com o exemplo passo a passo na mesma tela; limites; casos de uso da área (`CaseCard`); três outras áreas; fechamento em degradê claro da área.
- **Telas animadas (`AppDemos.tsx`, `site-app-demos.css`), revisão de 03/11/2026.** Reproduzem telas reais do briefing `dinn-manager-app/docs/site-reproducao`, só as em produção: Início (hub, Trade, Supply, Marketing), Mercado (Pricing), Localizar Produto (SAC) e Conexões (TI). No topo rodam em laço: o cursor escolhe produto, cidade ou mercado, os números contam e os gráficos se montam. No palco, cada passo do exemplo mostra um estado da tela e um anel no ponto certo. Sem ilustração abstrata, sem resposta do Insights (Beta) e sem ícone de relógio nos botões das telas. Para mudar o roteiro, edite `beats` (laço) e `steps` (palco) do `Def` da tela.
- Título do hero em uma cor só (`plain()` tira o `*destaque*`) e com até 8 palavras (STE). Os seis títulos foram encurtados em PT, EN e ES.
- Para uma área nova: acrescente em `AREA_SLUGS`, no dicionário `solutions.items` (3 idiomas) e em `area-theme.ts`.
- Cuidado: `home2.css` carrega depois das outras folhas. Para sobrescrever `.h2-media`, use `.h2 .classe` (2 classes).

### 10.7 Plataforma e Funcionalidades (/plataforma, /funcionalidades e /funcionalidades/<id>)

- **Território em primeiro (decisão do Renan, 08/12/2026).** É a funcionalidade principal: primeira no menu, no rodapé, na home, na Plataforma e nas listas. São onze funcionalidades: Território, as nove abaixo e o Suporte. Regras do vídeo e das telas dele em 10.12.
- **As nove funcionalidades (decisão do Renan, 03/11/2026):** Ruptura, Giro, Preço, Localizador de Produtos, Mercado, Oportunidades, Distribuição, Dinn e Dinn Conecta. Não liste outras. Dinn junta o antigo Dinn e o Dinn Activities (a página aguarda a spec do Renan). Dinn Conecta junta as integrações (arquivo, API, BI, MCP) e leva a `/produtos/conecta`. A tela do Conecta (home, Plataforma e lista) não é uma tela do Dinn: é o mapa de conexões da página do Conecta, com os sinais em loop (`ConnectionMapDemo` em `offer/ConnectionMap.tsx`).
- Fonte única: `features.items` (página e lista) e `home2.features.items` (home, menu Plataforma e rodapé), nos 3 idiomas, na mesma ordem. `/solucoes` ("Por funcionalidade") usa a mesma lista.
- Código: `src/components/site/PlatformV2.tsx`, `src/components/site/FeaturesV2.tsx`, telas novas em `src/components/site/FeatureDemos.tsx`, estilos em `src/styles/site-features2.css` (prefixos `pf2-`, `ft2-` e `fd-` dentro das telas).
- **Uma tela real por funcionalidade.** `FEATURE_DEMO` liga cada id a uma tela do briefing `dinn-manager-app/docs/site-reproducao`. As telas de Soluções (`AppDemos.tsx`) aceitam outro roteiro pela prop `def`. A mesma tela aparece na home ("Como a Dinn funciona", só no slide ativo), na Plataforma, na lista e na página da funcionalidade.
- **Sem contorno roxo nas telas.** O passo ativo do palco não ganha anel nem borda: o cursor aponta o alvo. O contorno não existe no app.
- **Página de funcionalidade:** hero com a tela em laço sobre o degradê escuro da área principal; "Onde ela atua" (tela no Dinn, times que usam, decisão apoiada); palco com Entrada, Ação, Saída e Decisão; limite da leitura; três outras funcionalidades; fechamento.
- **Lista e Plataforma:** seletor com as nove abas e a tela da escolhida (`FeaturePicker`). A Plataforma tem ainda o ciclo de seis passos (uma tela por passo, `CYCLE_SCREENS`) e dados e integrações.
- Endereços antigos (`disponibilidade`, `estimado`, `historico`, `giro-preco`, `tempo-real`, `insights`, `priorizacao`, `exportacoes`) redirecionam em `astro.config.mjs`. `featurePath()` converte os nomes antigos.
- **Página do Dinn (`/funcionalidades/dinn`, `DinnPage.tsx`, telas em `DinnDemos.tsx`, estilos em `site-dinn.css`).** Base: a spec de negócio "Atividades e Dinn" (30/10/2026) e o plano de Atividades do Renan. Seções: hero com o pedido e o combinado; "Delegue como você pediria a alguém do time" (a frase de exemplo e as três formas de delegar); palco "Como o Dinn trabalha" com seis passos e uma tela por passo; Atividades (o que precisa de você, em andamento, concluído); configurações (conexões, canais, autonomia, atenção); WhatsApp com o mesmo histórico no portal; tabela de autonomia; limites. Textos em `dinn.*` nos 3 idiomas. Não cite fornecedor, infraestrutura nem prazo: a spec deixa essas decisões em aberto.
- Para mudar a lista: altere `FEATURE_SLUGS` (`site-map.ts`), os dois dicionários nos 3 idiomas, `features.page.screens`, `FEATURE_AREAS` e `FEATURE_DEMO`.
- A moldura das telas tem `data-ui`: a skill de front trata o conteúdo como interface real.

### 10.8 Menu, títulos, ícone do Dinn e fotos (03/11/2026)

- **Menu simples, no estilo da ElevenLabs.** Barra de largura inteira (`.header` em `src/styles/global.css`): fundo branco quase opaco, desfoque leve e um fio fino embaixo. Sem pílula flutuante e sem sombra. Os submenus continuam. Botão de idioma em pílula com contorno e CTA roxo com texto branco. O menu tem uma versão de cor só (logo e texto escuros): não detecte a cor do fundo, porque a troca causava o pisca ao carregar. A receita do vidro, usada antes do menu simples, segue na skill `liquid-glass`.
- **Título em uma cor só e alinhado à esquerda.** O destaque `*assim*` dos dicionários não muda mais cor, peso nem estilo (`.em-light` herda tudo, em `global.css`). Não centralize título de seção nem de hero.
- **Ícone do Dinn.** Sempre o `DinnOrb` (`src/components/site/DinnOrb.tsx`): a grade de pontos que pulsa, igual ao Orion e ao Dinn Manager. Não use Sparkles, Brain nem outro ícone da biblioteca para o Dinn.
- **Fotos (casos de uso da home).** Fotos reais do Pexels em `public/showcase/`, com a lista e as fontes em `CREDITS.md`. Toda aba mostra 3 cards cheios: quando a aba tem 2 casos, o terceiro é um card em degradê que leva à lista de casos.
- **Hero da home com vídeo.** A capa é a tela Início do Dinn inteira e parada (`HomeDemo step={0}`) sobre o degradê `g08`, com um play redondo no centro. O clique troca a capa pelo vídeo "Um dia com o Dinn" (`public/video/dinn-institucional-v7-1.mp4`, corte v7.1 de 79 s, 1600 px, 10,5 MB, versão leve do render de 125 MB; o comando do ffmpeg está em `Hero2.tsx`). A capa vem do site, não de um quadro do vídeo: os quadros têm legenda e selos "Beta".
- **Telas da home ("Como a Dinn funciona"): movimento de apresentação (05/11/2026, skill `motion-de-produto`).** A câmera trabalha por planos, não persegue o cursor: abre a tela inteira para situar, vai à região do roteiro (`shot` no `Beat`) em 0,9 s com curva inOut e deriva devagar de 1,00 a 1,035 (`Frame` em `AppDemos.tsx`). O cursor anda em arco e o clique aperta e solta, com pulso no alvo (`data-press`). Números e gráficos usam `outExpo`. Menus, janelas e pinos entram com a mola do DS. A troca entre funcionalidades é um corte em movimento: a janela fica no lugar, a tela velha sobe e desfoca, a nova sobe do desfoque. O laço recomeça com um desfoque, sem salto. No roteiro: `shot` enquadra antes da ação; `cam` (`out` ou `{ at, z }`) enquadra depois. Em "reduzir movimento", tudo fica parado. Detalhes em `docs/motion-de-produto-skill.md`.
- **Padrão das telas animadas (05/11/2026).** Toda página que mostra uma tela do produto usa `ProductScreen` (`src/components/site/ProductScreen.tsx`) com uma tela de `FEATURE_DEMO` ou `AREA_DEMO` (`FeatureDemos.tsx`). Vale para home, Plataforma, funcionalidades, Soluções e Suporte. Regras, números e passo a passo para criar tela nova: `docs/padrao-telas-animadas.md`. São dez funcionalidades: as nove anteriores e o Suporte (`/suporte`).
- **Telas fiéis ao app (04/11/2026).** As nove telas da home, o herói, a Plataforma e Soluções usam `RealKit.tsx`, `RealHomeDemos.tsx`, `RealMapDemos.tsx` e `site-real-app.css`. Base: os prints da plataforma em `referencia-plataforma/` (uma pasta por funcionalidade). Regras: menu lateral aberto com rótulos, barra do topo com "Olá, Ana." e a data D-1, filtros em pílula, cards com borda fina, gráfico de área, selos de nível sem contorno, medidor de % de ruptura, "Consultar agora" e "Reportar". Tamanhos do app em px de CSS (tela de 1280 × 800). Mapas desenhados por nós: ruas e região em `public/app-screens/*.svg` (gere de novo com `node scripts/gen-app-maps.mjs`) e o Brasil em `RealGeo.ts`. Nunca use mapa, logo ou nome real de rede, distribuidor ou produto de cliente: os nomes vêm do modo demonstração do app (Cefalgin, Rede Farmacore, Drogaria Serrana…). Sem selo "Beta", sem cadeado e sem "recursos em teste grátis". As cores dentro da tela são as do app (`#7008E7`), presas em `site-real-app.css`.
- **Time em /sobre.** Seção "Quem faz a Dinn" com Edu, Renan e Vini (cargo e responsabilidades de `dinn-os/people/profiles`). Retrato vertical 4:5: salve em `public/sobre/time/<id>.webp` e preencha `TEAM_PHOTOS` em `AboutPage.tsx`. Sem foto, o cartão mostra as iniciais sobre o degradê.
- **Fotos do Pexels sem pessoa em destaque** nos casos de estoque parado, lançamentos e concorrência (trocadas em 03/11/2026).
- **Cabeçalho do Conecta** segue o padrão das demais páginas: título à esquerda, texto e botões à direita, ilustração `IlConnect` com movimento no hover.
- **Times que usam:** Ruptura, Giro e Preço servem todos os times. A página mostra "Todos os times" com link para `/solucoes`.

## 11. Gráficos (biblioteca de 05/11/2026)

Todo gráfico do site e dos outros projetos da Dinn segue esta seção. A biblioteca visual está em `rules/biblioteca-graficos.html` (abra no navegador, tem hover, tema escuro e 22 gráficos). Os tokens estão em `rules/charts-tokens.css`. Cópia no Dinn OS: `products/dinn-platform/charts-library.html`. Os dados da biblioteca são de exemplo.

### 11.1 Base e regras
1. **Base shadcn.** Séries em `--chart-1` a `--chart-5`. Tooltip e legenda são peças separadas. Grade leve.
2. **Curvas e cantos redondos.** Linha de 2,5 px com ponta redonda. Barra com topo arredondado ou em pílula. Arco com ponta redonda. Hexágono com quina redonda. Cartão de 28 px.
3. **Paleta da marca.** O roxo manda. Lilás e roxo-escuro dão tom ao roxo. Preto dá contraste. Lime marca pico e ganho. Laranja marca ruptura e queda. Saia da paleta só para criar subtom.

### 11.2 Tokens
| Token | Valor | Uso |
|---|---|---|
| `--chart-1` | `#7008e7` | roxo, série principal (igual a `--primary`) |
| `--chart-2` | `#c9aaf7` | lilás, preenchimento |
| `--chart-3` | `#08090a` | preto |
| `--chart-4` | `#e4f222` | lime, pico e ganho |
| `--chart-5` | `#fd673e` | laranja, ruptura e queda |
| `--chart-deep` / `--chart-soft` / `--chart-track` | `#3d0a82` / `#e1d0fb` / `#f1ebfc` | subtons do roxo e fundo de trilha |
| `--chart-2-line` | `#a97ff0` | lilás em linha fina |
| `--chart-5-line` | `#ee5a2f` | laranja em linha fina (3,4:1 no branco) |
| `--tip-*` | branco no claro, `#2b2738` no escuro | tooltip |

No tema escuro, `--chart-3` vira `#f4f3fa` e o roxo sobe para `#9558f7`. Os valores completos estão em `rules/charts-tokens.css`.

### 11.3 Catálogo
| Grupo | Gráficos | Quando usar |
|---|---|---|
| Áreas e linhas | comparador de séries (opções A e B), previsão, áreas empilhadas | evolução no tempo |
| Colunas e barras | coluna com destaque, colunas empilhadas com hachura de previsão, pílulas agrupadas, pirulito, ranking, barra de pílulas e barra segmentada | comparar itens |
| Pizza e radiais | rosca, barras radiais, raios, medidor, anéis de meta | parte do todo e meta |
| Esferas, matrizes e fluxo | esferas, funil em curva, matriz de retenção, mapa de hexágonos | grupos, densidade e fluxo |
| Indicadores | quatro cartões padrão e quatro em destaque | número com variação |

### 11.4 Séries, cor e traço
- **Ordem fixa das séries:** roxo, lilás, preto, lime, laranja. A cor segue a série, nunca o ranking. Mais de cinco séries viram "Outros".
- **Cor e traço identificam o produto:** o roxo é contínuo e o laranja é tracejado. Assim o gráfico não depende só de cor.
- **A média da carteira é pontilhada e fica sempre visível.** Não existe botão para ocultar.
- **Só a série em foco recebe preenchimento** (linhas verticais que somem para baixo). Nunca preencha todas as séries: as áreas se misturam.
- **Comparador, opção A:** dois produtos contra a média, com seletor de cidade ("All cities" e cada cidade). Use quando a pergunta é produto contra produto.
- **Comparador, opção B:** até 3 séries em um gráfico. O traço identifica a cidade: contínuo, tracejado ou traço e ponto. Use para cruzar cidades e produtos. Rótulo com nome e valor na ponta de cada linha.
- **Cabeçalho do comparador:** mostra só o foco, a média e a diferença em pontos percentuais. Acompanha o cursor.

### 11.5 Texto, cor e contraste
- Texto de eixo, rótulo e legenda usa cinza ou preto. Nunca use a cor da série no texto.
- Não escreva número em todo ponto. Rotule a ponta da linha ou o item em destaque.
- Com duas séries ou mais, mostre legenda. Ela é feita de botões com `aria-pressed`.
- Lilás, lime e laranja ficam abaixo de 3:1 no branco. Use em preenchimento, com legenda ou rótulo ao lado. Para linha fina use `--chart-2-line` e `--chart-5-line`.
- Filtro, chip e botão ativo usam roxo (`--primary`) com texto branco. Nunca preto.

### 11.6 Tooltip e interação
- Tooltip com fundo branco no tema claro e escuro no tema escuro. Raio de 14 px, borda fina e sombra suave.
- Linha com guia vertical e pontos nas séries. Barra e esfera destacam o item e baixam o resto para 50%.
- Nos comparadores, cada linha do tooltip mostra a diferença contra a média da carteira.

### 11.7 Movimento
- Linhas se desenham, barras crescem, pontos aparecem. Duração menor que 1,2 s, uma vez só, ao carregar.
- Em "reduzir movimento", tudo fica parado e completo.

### 11.8 Indicadores em destaque
Um cartão em destaque por tela, para o número que a plataforma quer destacar. O fundo vem de `public/gradients` e o conteúdo muda de cor para manter a leitura.

| Cartão | Fundo | Conteúdo |
|---|---|---|
| Roxo | `web/roxo-noite` (parte roxa) | branco, selo lime |
| Lime | `g10` (amarelo; não existe fundo lime na pasta) | preto, selo preto |
| Laranja | `web/pessego` | preto, selo preto |
| Roxo escuro | `web/roxo-noite` (parte escura) | branco, selo lime |

### 11.9 Esferas
Cada esfera usa um fundo de `public/gradients` recortado em quadrado, sem camada 3D: roxo e roxo escuro com `web/roxo-noite`, preto com `web/grafite`, lilás com `web/lilas-azul`, lime com `g10` e laranja com `web/pessego`. Use as cópias web da pasta, nunca os `*-unsplash.avif`. Texto branco nas esferas escuras e preto nas claras.

### 11.10 Acessibilidade
Regra para todo gráfico de séries. A biblioteca já aplica tudo isto nos dois comparadores. Nos outros gráficos, aplique ao portar para o código.
- O gráfico tem `aria-label` com os valores do último ponto.
- Setas do teclado percorrem os dias. `Esc` fecha o tooltip.
- Um botão "Table view" mostra os mesmos dados em tabela.
- Um resumo em texto acima do gráfico diz o que mudou, por exemplo quantos pontos o produto está acima da média.
- Toque e arraste funcionam. O gráfico não impede a rolagem vertical.
- A cor nunca é o único código: use também traço, forma ou rótulo.

### 11.11 Como portar
- No código do site, use `ChartContainer`, `ChartTooltip` e `ChartLegend` do shadcn (Recharts) com os tokens de `rules/charts-tokens.css`. A biblioteca é SVG puro e serve de referência visual. O porte para Recharts ainda não foi feito.
- Os gráficos de `/clientes` migram um por vez para este padrão (lista de estado na seção 9).
- **Estado do porte (05/11/2026).** `src/components/site/ChartKit.tsx` (SVG puro, sem Recharts) implementa linha, barras em pílula, rosca e mini linha, com estilos em `src/styles/site-charts.css` e tokens em `src/styles/charts-tokens.css`. Ligados em `/clientes` e nas páginas de cliente (`CaseViz.tsx`) e no ranking de laboratórios (`LabsRanking.tsx`). Faltam os demais gráficos do site e o porte para `ChartContainer` do shadcn.
- Em outro projeto: copie `rules/charts-tokens.css`, mantenha os nomes dos tokens e siga as seções 11.1 a 11.10.
- **App e site com a mesma paleta (17/11/2026).** O Portal adotou `--chart-1` a `--chart-5` desta seção (`dinn-os/products/dinn-platform/design-system.md`, seção 2.6). A pendência de 05/11/2026 está fechada. Só no Portal: até 10 séries e tooltip em cartão cinza.

### 11.12 Figuras paradas (30/11/2026)

Figura parada é toda figura sem interação: diagrama e gráfico de artigo, de e-mail, de PDF e de card. As seções 11.1 a 11.10 descrevem o gráfico interativo do site. Esta seção é a regra da figura parada, no site e nos outros projetos da Dinn. Os oito modelos aprovados estão em `rules/figuras/` (SVG de 1200 px de largura, abra no navegador). Aprovação do Renan em 30/11/2026, com revisão de direção de arte pelo contrato do Alex.

**Regras**
1. **Toda figura nasce de um modelo aprovado.** Escolha entre M1 e M8. Não invente formato. Formato novo entra aqui antes de entrar em uma peça.
2. **Fundo branco.** Sem bloco preto ou roxo liso atrás da figura. Destaque só com degradê de `public/gradients/web/` (nunca os `*-unsplash.avif`), com camada preta de 35% sob texto branco.
3. **Um roxo só, `#7008E7`.** Séries na ordem fixa: roxo, lilás, preto, lime, laranja. Tom intermediário só por transparência do roxo ou pelos tokens `--chart-deep`, `--chart-soft` e `--chart-track`.
4. **Traço de 2,5 px com ponta redonda.** Fio de separação de 1 px em `#E6E3EF`. Barra, selo e faixa em pílula. Sem borda de 2 px.
5. **A cor nunca vai sozinha.** Traço, forma do marcador ou rótulo acompanham a cor.
6. **Texto preto ou cinza.** Título em Roboto 400 com espaçamento negativo. Texto em Inter 400, 500 ou 600. Texto de apoio e de eixo em `#5C5A6E`. Nunca texto na cor da série. Texto branco só sobre roxo ou sobre degradê escuro.
7. **Número só com rodapé.** A última linha da figura traz período, base de comparação, fonte e se o dado é observado ou estimado. Sem dado com fonte, use um diagrama de conceito (M1 a M5), sem número.
8. **Valor do padrão anterior reprova a peça.** Cor, fonte, logo e espessura fora desta seção barram a figura no teste automático do gerador.
9. **O Alex revisa toda figura antes da publicação.** Cada regra desta lista é um caso de avaliação no contrato dele (`dinn-os/agents/alex-diretor-de-arte.md`).

**Sentido do traço (um só, em gráfico e em diagrama)**
- Contínuo: a série em foco ou o dado confirmado.
- Tracejado: a segunda série ou o dado não confirmado (estimado).
- Pontilhado: a média.
- Em linha fina, o lilás usa `--chart-2-line` (`#A97FF0`) e o laranja usa `--chart-5-line` (`#EE5A2F`).

**Cor de status**
- Vermelho, âmbar, amarelo e verde são cores de status do produto. Elas aparecem só em tela do produto (`ProductScreen` e prints).
- Em figura de conteúdo, o nível usa a paleta da marca: laranja para o mais crítico, depois lilás, `--chart-soft` e `--chart-track`. O rótulo do nível vai escrito em preto.
- Comparação de antes e depois: marca em laranja de linha para o lado de hoje e marca em roxo para o lado com a Dinn. Sem vermelho e verde.

**Modelos**
| Modelo | Arquivo | Quando usar | Limites |
|---|---|---|---|
| M1 Convergência | `m1-convergencia.svg` | Várias fontes entram na Dinn e saem como decisão | Até 3 entradas e 3 saídas. Entrada em lilás de linha com marcador vazado. Saída em roxo com marcador cheio. Centro em esfera (seção 11.9) com o logo v2 em PNG, sem recolorir. Legenda obrigatória |
| M2 Antes e depois | `m2-antes-depois.svg` | Comparar a rotina de hoje com a rotina com a Dinn | 3 itens por lado. O lado de hoje não tem cartão. O lado novo fica sobre `#F6F4FB` |
| M3 Passos | `m3-passos.svg` | Uma sequência no tempo | 3 a 5 passos. Trilha e anéis em lilás de linha. Só o último passo em roxo cheio. Colunas separadas por fio |
| M4 Camadas | `m4-camadas.svg` | Camadas que se somam até a decisão | 3 a 4 faixas em pílula, de `--chart-track` ao roxo. Só a última faixa em roxo cheio, com texto branco |
| M5 Prioridades | `m5-prioridades.svg` | Lista ordenada do que tratar primeiro | 3 a 5 linhas separadas por fio. Número da ordem em preto. Selo de nível na paleta da marca |
| M6 Indicador | `m6-indicador.svg` | Um número com variação | Cartão padrão (branco, fio de 1 px, canto de 28 px) ou cartão em destaque sobre `web/roxo-noite`. Um destaque por peça. Selo de variação em lime com texto preto |
| M7 Ranking | `m7-ranking.svg` | Comparar itens | Até 6 itens. Pílula de 12 px sobre trilha. O tom cai por transparência do roxo. Valor em preto, à direita |
| M8 Linhas | `m8-linhas.svg` | Evolução no tempo | Até 3 séries e a média. Só a série em foco recebe preenchimento, em linhas verticais. Nome e valor na ponta de cada linha. Legenda com o traço |

- M1 a M5 são diagramas de conceito: não levam número. M6 a M8 levam número e seguem a regra 7.
- Nos arquivos de `rules/figuras/`, o texto de M5 e os dados de M6 a M8 são de exemplo.
- Rótulo de até 28 caracteres e detalhe de até 90, como no gerador do Orion (`dinn-admin-app/src/lib/marketing/criacao/diagram.ts`).

**Como o site mostra a figura do artigo**
- O gerador grava a figura no Sanity como SVG. No build, `src/lib/blog-figures.ts` busca o arquivo, limpa e embute o SVG no HTML do artigo (`ArticleBody.tsx`). Em `<img>` o navegador não carrega fonte da web. Embutido, o texto usa Roboto e Inter do site.
- O arquivo declara `font-family` começando por `Roboto` no título e por `Inter` no texto. O CSS do artigo troca pelas fontes do site (`.bp-svg` em `site-v2.css`).
- A limpeza só aceita forma, texto, degradê, recorte, máscara, padrão e imagem em `data:` (PNG, JPEG, WebP ou AVIF). Saem `<script>`, `<style>`, `<foreignObject>`, atributo `on*`, `style` e endereço externo. Os `id` internos ganham prefixo por figura.
- A figura precisa de `viewBox` e de `aria-label` (ou do texto alternativo no Sanity). Arquivo com mais de 400 KB, ou que falhe na busca, aparece como `<img>`, como antes.
- No computador a figura sai da coluna de leitura e ocupa até 960 px. Em tela estreita ela mantém 640 px e rola de lado dentro da própria caixa. A página não rola de lado.
- Cada idioma tem o seu arquivo. O texto da figura não traduz sozinho.

**Pendências**
- Versão estreita dos modelos para celular. Hoje o texto de 12 px do arquivo aparece com cerca de 10 px no computador e 6 px no celular.
- Tema escuro: os modelos têm fundo branco fixo.
- Porte dos modelos para o gerador do Orion e troca das 54 figuras publicadas antes de 26/11/2026.

### 10.9 Páginas de funcionalidade completas (09/11/2026)

As sete funcionalidades com tela (Ruptura, Giro, Preço, Localizador, Mercado, Oportunidades, Distribuição) usam o molde do Suporte, não mais o molde curto de 10.7. O Dinn (`DinnPage`), o Dinn Conecta e o Suporte seguem com página própria.

- **Fonte do texto:** `dinn-manager-app/docs/site-reproducao/funcionalidades/<slug>.md` (A1 a A10). PT em `src/components/features/content/<slug>.ts`, EN em `content/en/<slug>.ts` e ES em `content/es/<slug>.ts` (revisão final e traduções de 09/11/2026). A página nasce em PT (servidor) e carrega EN ou ES só quando o idioma muda (`useLangContent`, `import.meta.glob`). Textos fixos (títulos de seção, índice, rótulos) em `ui.ts`. Os três idiomas têm a mesma estrutura, os mesmos `shot` e o mesmo número de itens. Rótulos da interface do produto seguem `demo-i18n/*.json`. Título e descrição da página (meta) ainda saem só em PT.
- **Código:** `FeatureDeepPage.tsx` (página), `PinStages.tsx` (seção fixada), `shots.tsx` (tela parada), `types.ts`. Estilo em `site-feature-deep.css` (prefixo `fx-`). Rota em `src/pages/funcionalidades/[slug].astro`.
- **Seções, na ordem:** hero com a tela em laço · Como funciona (3 passos e quem usa) · **Onde aparece** (uma tela parada por porta de entrada) · Por dentro (seção fixada, a rolagem troca a etapa e a tela) · Como ler o resultado · O que faz e o que não faz · Como usar bem (Consultar, Analisar, Extrair) · Junto com outras funcionalidades · Dúvidas (também no chat) · fechamento. Índice lateral `.tr-index`.
- **Uma porta é uma tela do produto parada num ponto do roteiro:** `{ screen, phase, to }`. `ShotView` usa `ProductScreen` em modo passo com um `Def` sem `beats`. A câmera enquadra o alvo `to`. Só monta perto da tela do visitante.
- **O Dinn em destaque (09/11/2026):** a seção "Pergunte ao Dinn" vem logo depois de "Como funciona", com a conversa animada `DinnChat.tsx` no estilo da ElevenLabs. As mensagens fluem sobre o degradê da funcionalidade: a pessoa digita a pergunta, a Dinn pensa ("Pensando", "Consultando os dados"), escreve a resposta, mostra um cartão com o resultado, a data do dado e o tipo (Observado ou Estimado) e o botão de próximo passo (só "Abrir na Início" e "Abrir no Localizador", que existem no produto). Cada funcionalidade tem 2 voltas em `dinn.turns` (resposta de 1 frase, cartão com até 3 linhas, sem rodapé, sem aviso "A IA pode errar" e sem data do dado, porque é demonstração) e 3 perguntas de exemplo. Em "reduzir movimento" a conversa aparece inteira. O Dinn só lê dados: não escreva resposta que altere dado, crie pedido ou tarefa, nem que dependa de ferramenta que ela não tem (ela não lê a lista de PDVs do Mercado nem os dados do CD). Não desenhe tela que não existe: porta sem tela do produto não entra.
- **Degradê atrás de cada tela (09/11/2026):** toda tela do produto nas páginas de funcionalidade (herói, portas, etapas da seção fixada e fundo da conversa) fica sobre um degradê escuro, como na home: a janela vaza para a direita e para baixo, com o canto superior esquerdo arredondado. `gradients.ts` (`featureGrad(slug, tipo, i)`) escolhe o degradê: cada tela tem o seu e cada funcionalidade começa num ponto diferente da paleta de 8, então nada repete dentro da página nem entre funcionalidades.
- **Portas em 3 colunas** quando a página tem 3 portas (`.fx-doors.is-3`), em 2 colunas nos outros casos.
- **Regra de conteúdo:** copie do documento. Não parafraseie roteiros nem números de memória. Respeite o "Não pode afirmar" do documento (D-1 não é tempo real, venda estimada, sem promessa de resultado).
- **Telas alteradas por este trabalho (valem também para home, Plataforma e lista):** Início do Giro com Preço, Reposição e Data de corte · painel da loja com VB Sugerido, Preço, Reposição e Data de corte (fase 9, rolagem horizontal) · Preço sem ordenação na Início e com `--` antes de escolher o produto · Localizador com "Restante dos PDV" e ordenação (fases 10 a 12) · Mercado com Participação, Acumulado, Situação e a aba Por rede com coluna fixa (fases 7 e 8) · mercado fictício "Mercado Exemplo A" · Distribuição sem o modo "Proximidade + compra" · ações de Oportunidades "sugeridas pelo Dinn".
- **Pendências:** tradução EN e ES das sete páginas · tela da terceira pergunta de Oportunidades (expansão), de Concorrência e Histórico (sem captura) · ranking por SKU e por rede da Ruptura (sem tela no site) · `/produtos/localizador` ainda é página separada (decidir se a nova a substitui).

### 10.10 Apresentações (18/11/2026)

- **O que é.** Deck de slides gerado de um artigo do blog. Lista em `/apresentacoes`, `/en/presentations`, `/es/presentaciones`. Cada apresentação tem página própria, com o mesmo slug do artigo. Dados no campo `presentation` do `post` no Sanity (`generatedAt` e `slides` com `kind`, `title`, `body`).
- **Código.** `src/components/blog/PresentationsIndex.astro` (lista), `PresentationPage.astro` (página), `PresentationCard.astro` (cartão), `PresentationDeck.tsx` (ilha do carrossel), `src/lib/presentations.ts` (dados e degradês) e `src/styles/site-presentations.css` (prefixo `pr-`). Textos em `presentations.*` e `nav.presentations`, nos 3 idiomas.
- **Lista: cartões que não copiam o blog (18/11/2026).** Três composições que se alternam a cada linha da grade (`cardVariant`): **a** o cartão é a capa (degradê cheio, título grande em branco), **b** cartão claro com título grande e miniatura embaixo, **c** cartão claro com miniatura no topo. Sem foto do artigo: a miniatura é o degradê da apresentação, com a pílula "N slides". Etiquetas = categorias. O cartão leva só à apresentação. O artigo fica na página da apresentação.
- **Blog (18/11/2026).** A grade de artigos do `/blog` (abaixo do destaque) usa os mesmos cartões `pr-card` nas mesmas três composições, com a foto de capa no lugar do degradê (`BlogInteractive.tsx`, classe `is-photo`). O destaque do topo não mudou. Os artigos relacionados dentro do artigo seguem com `bg-card`.
- **Degradê por apresentação.** `DECK_GRADIENTS` (7 degradês escuros de `public/gradients/web/`). Cada apresentação recebe um pela ordem de publicação (a mais antiga primeiro). Apresentação nova entra no fim da fila e não muda a cor das outras. Vizinhos nunca repetem. O mesmo degradê vale para cartão, capa, citação, PDF e PPTX.
- **Página: palco, não artigo (18/11/2026).** Sem hero branco com título de artigo. O palco escuro (`.pr-band`) vem logo abaixo do menu: voltar, meta, título (h1 pequeno), botões **Baixar PDF** (primário) e **Baixar PPTX** (contorno branco) e o carrossel. Abaixo do palco: resumo, botão "Ler o artigo completo", fechamento e "Outras apresentações".
- **Carrossel.** Slides 16:9 grandes. O atual fica no centro e os vizinhos aparecem esmaecidos nas laterais. Clique no vizinho, setas, teclado, deslizar e `#slide-N` trocam o slide. Botão de tela cheia. O texto dos slides usa a unidade `--u` (1 % da largura do slide, `cqw`), então tudo escala junto. Texto longo faz o slide crescer, nunca corta. No celular a unidade cresce e o slide fica mais alto.
- **Texto no HTML.** O texto de todos os slides sai no HTML do build. A ilha só troca o slide visível. Os slides fora do centro ficam no DOM, com `inert` e `aria-hidden`. Sem JavaScript os slides ficam empilhados (`@media (scripting: none)`).
- **Quatro tipos de slide.** Capa e citação: degradê da apresentação com camada de 40 % e 55 % e texto branco. Sumário: degradê claro `g03` com texto escuro e itens com fio fino. Seção: fundo branco, título à esquerda, texto à direita e uma faixa fina do degradê na borda esquerda. Todos têm rodapé com o logo e "n / total". O corpo é Markdown simples (parágrafos, `- ` e `**negrito**`) e vira texto, nunca HTML.
- **Downloads (18/11/2026).** PDF e PPTX saem prontos no build, ao lado das páginas: `/apresentacoes/<slug>.pdf` e `.pptx` (e os mesmos em EN e ES). Código em `src/lib/presentation-{assets,pdf,pptx,download}.ts` e nos arquivos `src/pages/**/[slug].pdf.ts` e `[slug].pptx.ts`. O PDF embute Inter e Roboto. O PPTX tem texto editável em **Arial**, porque Inter e Roboto quase nunca estão instaladas em quem abre. Os degradês viram JPEG já com a camada escura (o PowerPoint não lê AVIF). Dependências: `pptxgenjs`, `pdf-lib`, `@pdf-lib/fontkit`, `@fontsource/inter`, `@fontsource/roboto` e `sharp`. Para mudar o desenho dos arquivos, mude os dois construtores e mantenha o mesmo layout (1280×720) nos dois.
- **Ligação nos dois sentidos.** O artigo mostra o bloco "Veja a apresentação deste artigo" (`.ap-deck`). A apresentação leva ao artigo (botão e link). A lista leva à apresentação.
- **Cuidado: classe `.cc`.** O banner de cookies (`CookieConsent.astro`) usa `.cc` com `position: fixed` e `opacity: 0`. O cartão de fechamento (`ClosingCard`, `ArticlePage.astro`) também usa `.cc` e fica escondido. As páginas de apresentação evitam a classe. Corrigir no banner (escopo `#cookie-consent`) está pendente.
- **Lista vazia.** Sem nenhuma apresentação no idioma, a lista sai com `noindex`. Ela passa a ser indexável sozinha no primeiro build com apresentação.
- **Pendência de conteúdo.** O texto vem do Sanity. Um deck tem letras árabes no meio de "ruído" (slide 3 de `por-que-o-diagnostico-de-ruptura-de-estoque-falha-nas-regioes`) e o título de `reforma-tributaria-e-ruptura-de-estoque-no-canal-farmaceutico` está sem acentos. Corrigir no Studio.

### 10.11 Relatórios e estudos de mercado (24/11/2026)

- **O que é.** As pesquisas da Inteligência de Mercado (Sarah, no Orion) aprovadas por uma pessoa. Lista em `/recursos/estudos-de-mercado`, `/en/resources/market-studies` e `/es/recursos/estudios-de-mercado`. Cada estudo tem página própria, com o mesmo slug nos 3 idiomas. Item "Estudos de mercado" no menu Recursos e no rodapé. O hub `/recursos` tem seis cartões em duas linhas (blog, apresentações, estudos; casos, novidades, comparativos), classe `rh-grid` em `site-resources.css`, ilustrações `IlDeck` e `IlReport` em `illustrations/resources.tsx`.
- **Dados.** `node scripts/estudos-sync.mjs` lê no Firestore (`marketing_pesquisas`, projeto `dinn-ai`) as pesquisas com status `aprovada`, revisor registrado e os 3 PDFs. Grava `src/data/estudos.json` (título, subtítulo, resumo e palavras-chave nos 3 idiomas), os PDFs completos em `public/estudos/arquivos/<token>/` e a amostra em WebP em `public/estudos/<slug>/`. Precisa do `gcloud` logado e do PyMuPDF (`python -m pip install --user pymupdf`), usado por `scripts/estudos-amostra.py`. Nada publica sozinho: publicar é commit e push. Para esconder um estudo, `"hidden": true` no JSON.
- **Amostra.** Até 5 páginas por idioma: capa, resumo no idioma do PDF, sumário e as primeiras páginas da Introdução. Página quase vazia é pulada.
- **Código.** `src/components/studies/StudiesIndex.astro` (lista), `StudyPage.astro` (página), `StudyCard.astro` (cartão), `StudyDownload.tsx` (modal), `src/lib/studies.ts` e `src/styles/site-studies.css` (prefixo `sm-`). Textos em `studies.*` e `nav.studies`, nos 3 idiomas.
- **Lista.** Hero do v2. Logo abaixo, o bloco "Como fazemos cada estudo" (3 itens). Depois a grade com os cartões das apresentações (`pr-card` a, b, c). A miniatura é a capa do PDF como folha sobre o degradê do estudo. O último cartão da grade leva às pesquisas sob medida (`/pesquisas`).
- **Página.** Palco escuro das apresentações (`.pr-band`): voltar, meta, título (h1), subtítulo e o botão **Baixar o estudo completo**. Abaixo, ainda no palco, a faixa da amostra: páginas A4 lado a lado, setas, deslizar, e clique abre a página grande. O último item da faixa diz quantas páginas faltam e leva ao download. Abaixo do palco: resumo em texto (busca e leitura), palavras-chave, nota de escopo com o revisor, fechamento para `/pesquisas` e "Outros estudos".
- **Download.** Todo botão com `data-study-download` abre o mesmo modal (uma ilha por página). Quatro campos: nome, empresa, função (mesma lista do `/contato`) e e-mail corporativo, mais o idioma do arquivo. O botão só fica ativo com os 4 válidos. O envio usa o mesmo formulário do HubSpot do `/contato` (fluxo de atendimento nível 1 da Lia), com `dinn_conteudo_origem = relatorios-estudos-de-mercado:<slug>` e `dinn_contexto_pedido` dizendo qual estudo e idioma. Com o HubSpot aceitando, o PDF baixa no aparelho. Em produção, falha no envio mostra erro e não libera o arquivo.
- **Arquivo completo.** O PDF fica em pasta com token, fora do `robots.txt` (`Disallow: /estudos/arquivos/`). O endereço está no código da página: quem procura acha. É uma barreira de cadastro, não um cofre.

### 10.12 Território: telas reais capturadas e vídeo de capa (08/12/2026)

Exceção à regra "tela redesenhada e animada" (10.7 e `docs/padrao-telas-animadas.md`). O mapa do Território (globo 3D, mancha de calor, prédios) não cabe no RealKit. Aprovada pelo Renan.

- **Fonte única:** a apresentação guiada do portal, gravada da tela real com o mundo de demonstração. Como gravar: `docs/territorio-captura.md`.
- **Vídeo de capa:** `FeatureVideo` (`src/components/features/FeatureVideo.tsx`). A janela do vídeo fica sempre sobre o degradê, como as telas do produto (`sl2-media` + `sl2-screen`): nunca de borda a borda. Prévia muda em laço, play redondo, vídeo com narração, legendas e capítulos no idioma do site. Formato 16:9 também no celular. Usado na página do Território, na home e na /plataforma.
- **Telas das seções:** foto e trecho curto sem som (`CaptureShot` em `features/types.ts`). Nas listas de funcionalidade, `TerritoryDemo` (trecho `tela-*.mp4`: globo com sinais e voo até a farmácia, com a câmera em CSS `tv-cam`).
- **Home:** seção `Territory2` depois da faixa de clientes e antes de "Como a Dinn funciona".
- **Legenda obrigatória:** "Dados e nomes ilustrativos. Mapa: © OpenStreetMap."
- **Não afirmar:** tempo real para todas as lojas, venda real, projeção (está em validação no portal), voz e busca de endereço (dependem de chave em produção).
