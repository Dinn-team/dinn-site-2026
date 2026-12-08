import type { FeatureContent } from '../../types';

// Territory (EN). Same structure as content/territorio.ts. Screens and clips from the English recording.
const T = '/territorio/v1';

export const content: FeatureContent = {
  slug: 'territorio',
  meta: {
    title: 'Territory | Dinn',
    description: 'See where to act, pharmacy by pharmacy. Territory puts stock-out, sell-through, price, demand and competition on one map. Ask Dinn and Dinn moves the map.',
  },
  hero: {
    title: 'See where to act, pharmacy by pharmacy.',
    sub: 'Territory puts stock-out, sell-through, price, demand and competition on one map. You ask Dinn in the chat. Dinn moves the map and shows the numbers of the area.',
    note: 'Stock from the previous day (D-1). Temperature and Competition are estimates.',
  },
  video: {
    label: 'Watch the Territory presentation',
    captions: 'English',
    chapters: 'Chapters',
  },
  steps: [
    { title: 'Choose the area', text: 'Start with Brazil. Go to the state, the city and then the neighborhood, the Brick or a radius. Click the map or ask Dinn.' },
    { title: 'Read the signals', text: 'Orange is risk. Lime is opportunity. Purple is where only the competitor is on the shelf. The indicators go from 0 to 100.' },
    { title: 'Act down to the pharmacy', text: 'See the priorities and the pharmacies that need action. Open the store sheet with stock, price, sell-through and route.' },
  ],
  dinn: {
    lead: 'Write what you want to see. Dinn takes the map to the place, filters the chain and answers with the numbers of the area.',
    prompts: ['Take me to Campinas.', 'Show only Rede Aurora in Belo Horizonte.', 'Compare Salvador, Recife, Fortaleza and Natal.'],
    turns: [
      {
        q: 'How are the indicators of Produto Alfa in Campinas?',
        a: 'I opened Campinas. Availability is below the surrounding region.',
        card: { title: 'Campinas · Produto Alfa', rows: [['Availability', '66%'], ['Temperature', '54 · warm'], ['Competition', '70 · strong']] },
      },
      {
        q: 'Where is Produto Alfa out of stock in Cambuí?',
        a: 'Four pharmacies are out of stock. I numbered them on the map, in the order of the list.',
        card: { title: 'Out of stock in Cambuí', rows: [['1 · Rede Aurora Cambuí', '12 days'], ['2 · Rede Boreal Centro', '9 days'], ['3 · Farmácia Rua Sete', '6 days']] },
      },
    ],
  },
  doors: {
    title: 'Three levels of the same map',
    intro: 'You start with Brazil and go down to the pharmacy. At each level, the map answers one question.',
    items: [
      {
        title: 'Brazil: where to look first',
        text: 'The Signals card separates risk, opportunity and competition. Each dot groups pharmacies that need your attention.',
        shot: { capture: `${T}/porta-brasil-en.webp`, alt: 'Territory: map of Brazil with risk, opportunity and competition signals.' },
      },
      {
        title: 'The city: how the area is doing',
        text: 'Open the city and see the indicators: Triad, Temperature, Availability, Competition and stock-outs.',
        shot: { capture: `${T}/porta-cidade-en.webp`, alt: 'Territory: Campinas open, with the city indicators.' },
      },
      {
        title: 'The pharmacy: what to do there',
        text: 'The sheet shows what is missing, what does not move and what you can move from a store nearby.',
        shot: { capture: `${T}/porta-farmacia-en.webp`, alt: 'Territory: pharmacy sheet with stock, price and sell-through.' },
      },
    ],
  },
  inside: {
    title: 'From signal to visit, in five steps',
    sub: 'Scroll to see each step. The screens come from the Territory presentation.',
    stages: [
      {
        tab: 'Signals',
        title: 'Where there is risk, opportunity and competition',
        text: 'The map of Brazil shows the dots that need attention. Orange is a stock-out of a product the store sells. Lime is demand with no shelf. Purple is the rival in stock where you are out.',
        shot: { capture: `${T}/etapa-sinais-en.webp`, clip: `${T}/etapa-sinais-en.mp4`, alt: 'Territory: signals on the map of Brazil.' },
      },
      {
        tab: 'Indicators',
        title: 'The city in scores from 0 to 100',
        text: 'Temperature combines doctors, sell-through and searches. Competition measures the rival presence. The Triad crosses distribution, demand and sales. 50 is equal to the surrounding region.',
        shot: { capture: `${T}/etapa-indicadores-en.webp`, clip: `${T}/etapa-indicadores-en.mp4`, alt: 'Territory: indicators of Campinas.' },
      },
      {
        tab: 'Share',
        title: 'Where you gain or lose ground',
        text: 'Compare your share now with the previous period. See where you lose ground, where you gain and who grows in the market.',
        shot: { capture: `${T}/etapa-participacao-en.webp`, clip: `${T}/etapa-participacao-en.mp4`, alt: 'Territory: share by laboratory.' },
      },
      {
        tab: 'Priorities',
        title: 'What to do, where and why',
        text: 'Dinn collects the evidence of the place and builds the priorities. The pharmacies that need action light up on the map. Copy the summary or download the list.',
        shot: { capture: `${T}/etapa-prioridades-en.webp`, clip: `${T}/etapa-prioridades-en.mp4`, alt: 'Territory: priorities and targets on the map.' },
      },
      {
        tab: 'Pharmacy',
        title: 'Everything about the store on one sheet',
        text: 'See what is missing and what is in stock. If a store up to 3 km away has stock that does not move, the sheet shows the transfer. Price, sell-through, hours and route are in the same place.',
        shot: { capture: `${T}/etapa-farmacia-en.webp`, clip: `${T}/etapa-farmacia-en.mp4`, alt: 'Territory: pharmacy sheet.' },
      },
    ],
  },
  read: {
    title: 'How to read the result',
    intro: 'Each number tells its source. Observed is read in the store. Estimated is calculated. Inferred comes from an indirect signal.',
    rows: [
      { label: 'Risk', text: 'A product the pharmacy sells is out of stock.', how: 'Orange dot on the map.' },
      { label: 'Opportunity', text: 'There is demand with no shelf, or the rival is out of stock.', how: 'Lime dot on the map.' },
      { label: 'Competition (signal)', text: 'Your product is out of stock and the rival product is in stock.', how: 'Purple dot on the map.' },
      { label: 'Temperature', text: 'Score from 0 to 100. It combines medical care (45%, observed), pharmacy sell-through (35%, estimated) and Google searches (20%, inferred).', how: 'Cold below 40. Warm from 40 to 59. Hot from 60 to 74. Very hot from 75 up.' },
      { label: 'Competition (index)', text: 'Score from 0 to 100 for the rival presence and shelf. It needs a market set up with a competitor.', how: 'Weak below 35. Moderate from 35 to 54. Strong from 55 to 74. Very strong from 75 up.' },
      { label: 'Triad', text: 'Distribution, Demand and Sales, each from 0 to 100. 50 is equal to the surrounding region.', how: 'One word sums up the reading: Supply, Win, Expand, Defend, Restock, Move, Low or Stable.' },
      { label: 'Availability', text: 'Percentage of the pharmacies that sell the product and are not out of stock.', how: 'Shows as 66%.' },
      { label: 'Pharmacy status', text: 'In stock, out of stock for less than 7 days, persistent stock-out (7 days or more), stock that does not move (30 days) or no reading.', how: 'Dot color and tag on the sheet.' },
    ],
  },
  does: [
    'Shows risk, opportunity and competition for Brazil, the state and the city.',
    'Reads an area: city, neighborhood, Brick or radius.',
    'Gives scores from 0 to 100 for Temperature, Competition and Triad.',
    'Compares your share with the previous period.',
    'Shows priorities and the pharmacies that need action.',
    'Opens the pharmacy sheet with stock, price, sell-through and route.',
    'Moves the map and answers when you ask Dinn.',
  ],
  doesNot: [
    'It does not show live stock for all stores. The data is from the previous day (D-1).',
    'It does not show the real sales of the pharmacy. Sell-through and share are estimates.',
    'It does not replace the visit. The reasons are clues to confirm in the field.',
    'It does not include all functions in all plans. Some depend on the plan of the laboratory.',
  ],
  use: {
    title: 'How to use it well',
    consult: ['Ask Dinn for the city or the neighborhood.', 'See the signals and the indicators of the area.', 'Open the pharmacy sheet before the visit.'],
    analyze: ['Filter by product, market or chain.', 'Compare up to six regions side by side.', 'Compare the map with 7, 30 or 90 days ago.'],
    extract: ['Copy the summary of the priorities.', 'Download the target list for the team.', 'Save the view that works.'],
  },
  related: {
    title: 'With other features',
    intro: 'Territory puts on the map the data that the other features show in lists.',
    items: [
      { slug: 'localizador', name: 'Product Locator', text: 'Find the product in the pharmacies near an address.' },
      { slug: 'oportunidades', name: 'Opportunities', text: 'See in which region the category grows and you lose space.' },
      { slug: 'dinn', name: 'Dinn', text: 'Ask in one sentence. Dinn prepares the work and calls you to decide.' },
    ],
  },
  faq: [
    { question: 'Where does the map data come from?', answer: 'Stock, sell-through and price come from each monitored point of sale. Campaigns come from chain websites and emails. Doctors come from public data. Demand comes from the monthly volume of Google searches.' },
    { question: 'Is the data live?', answer: 'No. The stock data is from the previous day (D-1). When the chain allows it, the pharmacy sheet checks the stock at that moment.' },
    { question: 'What does 50 mean in a score?', answer: 'It means equal to the surrounding region. Above 50, the place is better than its neighborhood. Below 50, it is worse.' },
    { question: 'Can I see only one chain or one product?', answer: 'Yes. Ask Dinn or use the filter. The map and the numbers then show only that area.' },
    { question: 'Do I need a specific plan?', answer: 'Some functions depend on the plan of your laboratory, such as share. Talk to us to see what your plan includes.' },
  ],
  cta: {
    title: 'Which city do you want to see first?',
    text: 'We show Territory with your market and your pharmacies.',
    button: 'Talk to Dinn',
  },
};
