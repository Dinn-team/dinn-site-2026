import type { FeatureContent } from '../types';

// Território. Fonte: dinn-manager-app (components/territorio, lib/territorio, a apresentação guiada em
// locales/pt/pages/territory-onboarding.ts) e as 24 histórias de e-mail aprovadas em 08/12/2026
// (dinn-os/emails-lancamento-previa/fonte/casos-territorio.mjs).
// Regras: a base de estoque é do dia anterior (D-1). Temperatura, Concorrência, giro e participação são estimados.
// A procura vem do volume de buscas no Google (inferido). Os motivos são pistas: confirme em campo.
// Fora da página: a projeção (em validação no portal), a voz e a busca de endereço (dependem de chave em produção).
// Telas: gravadas da tela real com o mundo de demonstração (docs/territorio-captura.md).
const T = '/territorio/v1';

export const territorio: FeatureContent = {
  slug: 'territorio',
  meta: {
    title: 'Território | Dinn',
    description: 'Veja onde agir, farmácia por farmácia. O Território junta ruptura, giro, preço, demanda e concorrência num mapa. Peça ao Dinn e ele move o mapa.',
  },
  hero: {
    title: 'Veja onde agir, farmácia por farmácia.',
    sub: 'O Território junta ruptura, giro, preço, demanda e concorrência num mapa. Você pede ao Dinn na conversa. O Dinn move o mapa e mostra os números do recorte.',
    note: 'Estoque do dia anterior (D-1). Temperatura e Concorrência são estimativas.',
  },
  video: {
    label: 'Assistir à apresentação do Território',
    captions: 'Português',
    chapters: 'Capítulos',
  },
  steps: [
    { title: 'Escolha o recorte', text: 'Comece pelo Brasil. Vá ao estado, à cidade e depois ao bairro, ao Brick ou a um raio. Você clica no mapa ou pede ao Dinn.' },
    { title: 'Leia os sinais', text: 'Laranja é risco. Verde-limão é oportunidade. Roxo é onde só o concorrente está na prateleira. Os indicadores vão de 0 a 100.' },
    { title: 'Aja até a farmácia', text: 'Veja as prioridades e as farmácias que pedem ação. Abra a ficha da loja com estoque, preço, giro e rota.' },
  ],
  dinn: {
    lead: 'Escreva o que você quer ver. O Dinn leva o mapa até o lugar, filtra a rede e responde com os números do recorte.',
    prompts: ['Me leve para Campinas.', 'Mostre só a Rede Aurora em Belo Horizonte.', 'Compare Salvador, Recife, Fortaleza e Natal.'],
    turns: [
      {
        q: 'Como estão os indicadores do Produto Alfa em Campinas?',
        a: 'Abri Campinas. A disponibilidade está abaixo da região em volta.',
        card: { title: 'Campinas · Produto Alfa', rows: [['Disponibilidade', '66%'], ['Temperatura', '54 · morna'], ['Concorrência', '70 · acirrada']] },
      },
      {
        q: 'Onde falta o Produto Alfa no Cambuí?',
        a: 'Quatro farmácias estão em falta. Numerei no mapa, na ordem da lista.',
        card: { title: 'Em falta no Cambuí', rows: [['1 · Rede Aurora Cambuí', '12 dias'], ['2 · Rede Boreal Centro', '9 dias'], ['3 · Farmácia Rua Sete', '6 dias']] },
      },
    ],
  },
  doors: {
    title: 'Três níveis do mesmo mapa',
    intro: 'Você começa no Brasil e desce até a farmácia. Em cada nível, o mapa responde uma pergunta.',
    items: [
      {
        title: 'O Brasil: onde olhar primeiro',
        text: 'O cartão Sinais separa risco, oportunidade e concorrência. Cada ponto reúne farmácias que pedem a sua atenção.',
        shot: { capture: `${T}/porta-brasil-pt.webp`, alt: 'Território: mapa do Brasil com os sinais de risco, oportunidade e concorrência.' },
      },
      {
        title: 'A cidade: como está o recorte',
        text: 'Abra a cidade e veja os indicadores: Tríade, Temperatura, Disponibilidade, Concorrência e as faltas.',
        shot: { capture: `${T}/porta-cidade-pt.webp`, alt: 'Território: Campinas aberta, com os indicadores da cidade.' },
      },
      {
        title: 'A farmácia: o que fazer lá',
        text: 'A ficha mostra o que falta, o que está parado e o que dá para remanejar de perto.',
        shot: { capture: `${T}/porta-farmacia-pt.webp`, alt: 'Território: ficha de uma farmácia com estoque, preço e giro.' },
      },
    ],
  },
  inside: {
    title: 'Do sinal à visita, em cinco passos',
    sub: 'Role para ver cada etapa. As telas são da apresentação do Território.',
    stages: [
      {
        tab: 'Sinais',
        title: 'Onde há risco, oportunidade e concorrência',
        text: 'O mapa do Brasil mostra os pontos que pedem atenção. Laranja é falta de um produto que a loja trabalha. Verde-limão é procura sem prateleira. Roxo é o rival disponível onde você falta.',
        shot: { capture: `${T}/etapa-sinais-pt.webp`, clip: `${T}/etapa-sinais-pt.mp4`, alt: 'Território: sinais no mapa do Brasil.' },
      },
      {
        title: 'A cidade em notas de 0 a 100',
        tab: 'Indicadores',
        text: 'A Temperatura junta médicos, giro e buscas. A Concorrência mede a presença do rival. A Tríade cruza distribuição, demanda e vendas. 50 é igual à região em volta.',
        shot: { capture: `${T}/etapa-indicadores-pt.webp`, clip: `${T}/etapa-indicadores-pt.mp4`, alt: 'Território: indicadores de Campinas.' },
      },
      {
        tab: 'Participação',
        title: 'Onde você ganha ou perde espaço',
        text: 'Compare a sua participação de agora com o período anterior. Veja onde você recua, onde avança e quem cresce no mercado.',
        shot: { capture: `${T}/etapa-participacao-pt.webp`, clip: `${T}/etapa-participacao-pt.mp4`, alt: 'Território: participação por laboratório.' },
      },
      {
        tab: 'Prioridades',
        title: 'O que fazer, onde e por quê',
        text: 'O Dinn junta as evidências do lugar e monta as prioridades. As farmácias que pedem ação acendem no mapa. Copie o resumo ou baixe a lista.',
        shot: { capture: `${T}/etapa-prioridades-pt.webp`, clip: `${T}/etapa-prioridades-pt.mp4`, alt: 'Território: prioridades e alvos no mapa.' },
      },
      {
        tab: 'Farmácia',
        title: 'Tudo da loja numa ficha',
        text: 'Veja o que falta e o que está em dia. Se há produto parado até 3 km, a ficha aponta o remanejamento. Preço, giro, horário e rota ficam no mesmo lugar.',
        shot: { capture: `${T}/etapa-farmacia-pt.webp`, clip: `${T}/etapa-farmacia-pt.mp4`, alt: 'Território: ficha da farmácia.' },
      },
    ],
  },
  read: {
    title: 'Como ler o resultado',
    intro: 'Cada número diz de onde vem. Observado é lido na loja. Estimado é calculado. Inferido vem de um sinal indireto.',
    rows: [
      { label: 'Risco', text: 'Falta um produto que a farmácia trabalha.', how: 'Ponto laranja no mapa.' },
      { label: 'Oportunidade', text: 'Há procura sem prateleira, ou o rival está em falta.', how: 'Ponto verde-limão no mapa.' },
      { label: 'Concorrência (sinal)', text: 'O seu produto está em falta e o do rival está disponível.', how: 'Ponto roxo no mapa.' },
      { label: 'Temperatura', text: 'Nota de 0 a 100. Junta atendimento médico (45%, observado), giro das farmácias (35%, estimado) e procura no Google (20%, inferido).', how: 'Fria abaixo de 40. Morna de 40 a 59. Quente de 60 a 74. Muito quente de 75 em diante.' },
      { label: 'Concorrência (índice)', text: 'Nota de 0 a 100 sobre a presença e a prateleira do rival. Exige um mercado cadastrado com concorrente.', how: 'Fraca abaixo de 35. Moderada de 35 a 54. Acirrada de 55 a 74. Muito acirrada de 75 em diante.' },
      { label: 'Tríade', text: 'Distribuição, Demanda e Vendas, cada uma de 0 a 100. 50 é igual à região em volta.', how: 'Uma palavra resume a leitura: Abastecer, Ganhar, Expandir, Defender, Repor, Girar, Baixa ou Estável.' },
      { label: 'Disponibilidade', text: 'Percentual das farmácias que trabalham o produto e não estão em falta.', how: 'Aparece como 66%.' },
      { label: 'Situação da farmácia', text: 'Em dia, falta há menos de 7 dias, falta persistente (7 dias ou mais), estoque parado (30 dias) ou sem leitura.', how: 'Cor do ponto e selo na ficha.' },
    ],
  },
  does: [
    'Mostra risco, oportunidade e concorrência no Brasil, no estado e na cidade.',
    'Lê um recorte: cidade, bairro, Brick ou raio.',
    'Dá notas de 0 a 100 para Temperatura, Concorrência e Tríade.',
    'Compara a sua participação com o período anterior.',
    'Aponta prioridades e as farmácias que pedem ação.',
    'Abre a ficha da farmácia com estoque, preço, giro e rota.',
    'Move o mapa e responde quando você pede ao Dinn.',
  ],
  doesNot: [
    'Não mostra o estoque em tempo real de todas as lojas. A base é do dia anterior (D-1).',
    'Não informa a venda real da farmácia. Giro e participação são estimados.',
    'Não substitui a visita. Os motivos são pistas para confirmar em campo.',
    'Não libera todas as funções em todos os planos. Algumas dependem do plano do laboratório.',
  ],
  use: {
    title: 'Como usar bem',
    consult: ['Peça a cidade ou o bairro ao Dinn.', 'Veja os sinais e os indicadores do recorte.', 'Abra a ficha da farmácia antes da visita.'],
    analyze: ['Filtre por produto, mercado ou rede.', 'Compare até seis regiões lado a lado.', 'Compare o mapa com 7, 30 ou 90 dias atrás.'],
    extract: ['Copie o resumo das prioridades.', 'Baixe a lista de alvos para o time.', 'Salve a visualização que funciona.'],
  },
  related: {
    title: 'Junto com outras funcionalidades',
    intro: 'O Território junta no mapa os dados que as outras funcionalidades mostram em lista.',
    items: [
      { slug: 'localizador', name: 'Localizador de Produtos', text: 'Ache o produto nas farmácias perto de um endereço.' },
      { slug: 'oportunidades', name: 'Oportunidades', text: 'Veja em que região a categoria cresce e você perde espaço.' },
      { slug: 'dinn', name: 'Dinn', text: 'Peça em uma frase. O Dinn prepara o trabalho e chama você para decidir.' },
    ],
  },
  faq: [
    { question: 'De onde vêm os dados do mapa?', answer: 'Estoque, giro e preço vêm de cada ponto de venda monitorado. Campanhas vêm de sites e e-mails das redes. Os médicos vêm de dados públicos. A procura vem do volume mensal de buscas no Google.' },
    { question: 'O dado é em tempo real?', answer: 'Não. A base de estoque é do dia anterior (D-1). Quando a rede permite, a ficha da farmácia consulta o estoque na hora.' },
    { question: 'O que quer dizer 50 numa nota?', answer: 'Quer dizer igual à região em volta. Acima de 50, o lugar está melhor que a vizinhança. Abaixo, está pior.' },
    { question: 'Posso ver só uma rede ou só um produto?', answer: 'Sim. Peça ao Dinn ou use o filtro. O mapa e os números passam a mostrar só esse recorte.' },
    { question: 'Preciso de um plano específico?', answer: 'Algumas funções dependem do plano do seu laboratório, como a participação. Fale com a gente para ver o que entra no seu.' },
  ],
  cta: {
    title: 'Qual cidade você quer ver primeiro?',
    text: 'Mostramos o Território com o seu mercado e as suas farmácias.',
    button: 'Falar com a Dinn',
  },
};
