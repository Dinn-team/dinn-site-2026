import type { FeatureContent } from '../../types';

// Territorio (ES). Misma estructura que content/territorio.ts. Pantallas y fragmentos de la grabación en español.
const T = '/territorio/v1';

export const content: FeatureContent = {
  slug: 'territorio',
  meta: {
    title: 'Territorio | Dinn',
    description: 'Ve dónde actuar, farmacia por farmacia. Territorio reúne quiebre, rotación, precio, demanda y competencia en un mapa. Pídelo a Dinn y Dinn mueve el mapa.',
  },
  hero: {
    title: 'Ve dónde actuar, farmacia por farmacia.',
    sub: 'Territorio reúne quiebre, rotación, precio, demanda y competencia en un mapa. Le pides a Dinn en el chat. Dinn mueve el mapa y muestra los números del área.',
    note: 'Stock del día anterior (D-1). Temperatura y Competencia son estimaciones.',
  },
  video: {
    label: 'Ver la presentación de Territorio',
    captions: 'Español',
    chapters: 'Capítulos',
  },
  steps: [
    { title: 'Elige el área', text: 'Empieza por Brasil. Ve al estado, a la ciudad y después al barrio, al Brick o a un radio. Haz clic en el mapa o pídelo a Dinn.' },
    { title: 'Lee las señales', text: 'Naranja es riesgo. Verde lima es oportunidad. Morado es donde solo el competidor está en el estante. Los indicadores van de 0 a 100.' },
    { title: 'Actúa hasta la farmacia', text: 'Ve las prioridades y las farmacias que piden acción. Abre la ficha de la tienda con stock, precio, rotación y ruta.' },
  ],
  dinn: {
    lead: 'Escribe lo que quieres ver. Dinn lleva el mapa al lugar, filtra la cadena y responde con los números del área.',
    prompts: ['Llévame a Campinas.', 'Muestra solo la Rede Aurora en Belo Horizonte.', 'Compara Salvador, Recife, Fortaleza y Natal.'],
    turns: [
      {
        q: '¿Cómo están los indicadores del Produto Alfa en Campinas?',
        a: 'Abrí Campinas. La disponibilidad está por debajo de la región alrededor.',
        card: { title: 'Campinas · Produto Alfa', rows: [['Disponibilidad', '66%'], ['Temperatura', '54 · templada'], ['Competencia', '70 · intensa']] },
      },
      {
        q: '¿Dónde falta el Produto Alfa en Cambuí?',
        a: 'Cuatro farmacias están en quiebre. Las numeré en el mapa, en el orden de la lista.',
        card: { title: 'En quiebre en Cambuí', rows: [['1 · Rede Aurora Cambuí', '12 días'], ['2 · Rede Boreal Centro', '9 días'], ['3 · Farmácia Rua Sete', '6 días']] },
      },
    ],
  },
  doors: {
    title: 'Tres niveles del mismo mapa',
    intro: 'Empiezas en Brasil y bajas hasta la farmacia. En cada nivel, el mapa responde una pregunta.',
    items: [
      {
        title: 'Brasil: dónde mirar primero',
        text: 'La tarjeta Señales separa riesgo, oportunidad y competencia. Cada punto reúne farmacias que piden tu atención.',
        shot: { capture: `${T}/porta-brasil-es.webp`, alt: 'Territorio: mapa de Brasil con las señales de riesgo, oportunidad y competencia.' },
      },
      {
        title: 'La ciudad: cómo está el área',
        text: 'Abre la ciudad y ve los indicadores: Tríada, Temperatura, Disponibilidad, Competencia y los quiebres.',
        shot: { capture: `${T}/porta-cidade-es.webp`, alt: 'Territorio: Campinas abierta, con los indicadores de la ciudad.' },
      },
      {
        title: 'La farmacia: qué hacer allí',
        text: 'La ficha muestra lo que falta, lo que no se mueve y lo que puedes traer de una tienda cercana.',
        shot: { capture: `${T}/porta-farmacia-es.webp`, alt: 'Territorio: ficha de una farmacia con stock, precio y rotación.' },
      },
    ],
  },
  inside: {
    title: 'De la señal a la visita, en cinco pasos',
    sub: 'Desplázate para ver cada paso. Las pantallas son de la presentación de Territorio.',
    stages: [
      {
        tab: 'Señales',
        title: 'Dónde hay riesgo, oportunidad y competencia',
        text: 'El mapa de Brasil muestra los puntos que piden atención. Naranja es quiebre de un producto que la tienda vende. Verde lima es demanda sin estante. Morado es el rival con stock donde tú faltas.',
        shot: { capture: `${T}/etapa-sinais-es.webp`, clip: `${T}/etapa-sinais-es.mp4`, alt: 'Territorio: señales en el mapa de Brasil.' },
      },
      {
        tab: 'Indicadores',
        title: 'La ciudad en notas de 0 a 100',
        text: 'La Temperatura reúne médicos, rotación y búsquedas. La Competencia mide la presencia del rival. La Tríada cruza distribución, demanda y ventas. 50 es igual a la región alrededor.',
        shot: { capture: `${T}/etapa-indicadores-es.webp`, clip: `${T}/etapa-indicadores-es.mp4`, alt: 'Territorio: indicadores de Campinas.' },
      },
      {
        tab: 'Participación',
        title: 'Dónde ganas o pierdes espacio',
        text: 'Compara tu participación de ahora con el período anterior. Ve dónde retrocedes, dónde avanzas y quién crece en el mercado.',
        shot: { capture: `${T}/etapa-participacao-es.webp`, clip: `${T}/etapa-participacao-es.mp4`, alt: 'Territorio: participación por laboratorio.' },
      },
      {
        tab: 'Prioridades',
        title: 'Qué hacer, dónde y por qué',
        text: 'Dinn reúne las evidencias del lugar y arma las prioridades. Las farmacias que piden acción se encienden en el mapa. Copia el resumen o descarga la lista.',
        shot: { capture: `${T}/etapa-prioridades-es.webp`, clip: `${T}/etapa-prioridades-es.mp4`, alt: 'Territorio: prioridades y objetivos en el mapa.' },
      },
      {
        tab: 'Farmacia',
        title: 'Todo de la tienda en una ficha',
        text: 'Ve lo que falta y lo que está al día. Si una tienda hasta 3 km tiene stock que no se mueve, la ficha muestra el traslado. Precio, rotación, horario y ruta están en el mismo lugar.',
        shot: { capture: `${T}/etapa-farmacia-es.webp`, clip: `${T}/etapa-farmacia-es.mp4`, alt: 'Territorio: ficha de la farmacia.' },
      },
    ],
  },
  read: {
    title: 'Cómo leer el resultado',
    intro: 'Cada número dice de dónde viene. Observado se lee en la tienda. Estimado se calcula. Inferido viene de una señal indirecta.',
    rows: [
      { label: 'Riesgo', text: 'Falta un producto que la farmacia vende.', how: 'Punto naranja en el mapa.' },
      { label: 'Oportunidad', text: 'Hay demanda sin estante, o el rival está en quiebre.', how: 'Punto verde lima en el mapa.' },
      { label: 'Competencia (señal)', text: 'Tu producto está en quiebre y el del rival tiene stock.', how: 'Punto morado en el mapa.' },
      { label: 'Temperatura', text: 'Nota de 0 a 100. Reúne atención médica (45%, observado), rotación de las farmacias (35%, estimado) y búsquedas en Google (20%, inferido).', how: 'Fría por debajo de 40. Templada de 40 a 59. Caliente de 60 a 74. Muy caliente desde 75.' },
      { label: 'Competencia (índice)', text: 'Nota de 0 a 100 sobre la presencia y el estante del rival. Exige un mercado registrado con competidor.', how: 'Débil por debajo de 35. Moderada de 35 a 54. Intensa de 55 a 74. Muy intensa desde 75.' },
      { label: 'Tríada', text: 'Distribución, Demanda y Ventas, cada una de 0 a 100. 50 es igual a la región alrededor.', how: 'Una palabra resume la lectura: Abastecer, Ganar, Expandir, Defender, Reponer, Rotar, Baja o Estable.' },
      { label: 'Disponibilidad', text: 'Porcentaje de las farmacias que venden el producto y no están en quiebre.', how: 'Aparece como 66%.' },
      { label: 'Situación de la farmacia', text: 'Al día, quiebre de menos de 7 días, quiebre persistente (7 días o más), stock que no se mueve (30 días) o sin lectura.', how: 'Color del punto y sello en la ficha.' },
    ],
  },
  does: [
    'Muestra riesgo, oportunidad y competencia en Brasil, en el estado y en la ciudad.',
    'Lee un área: ciudad, barrio, Brick o radio.',
    'Da notas de 0 a 100 para Temperatura, Competencia y Tríada.',
    'Compara tu participación con el período anterior.',
    'Indica prioridades y las farmacias que piden acción.',
    'Abre la ficha de la farmacia con stock, precio, rotación y ruta.',
    'Mueve el mapa y responde cuando le pides a Dinn.',
  ],
  doesNot: [
    'No muestra el stock en vivo de todas las tiendas. La base es del día anterior (D-1).',
    'No informa la venta real de la farmacia. Rotación y participación son estimadas.',
    'No reemplaza la visita. Los motivos son pistas para confirmar en campo.',
    'No incluye todas las funciones en todos los planes. Algunas dependen del plan del laboratorio.',
  ],
  use: {
    title: 'Cómo usarlo bien',
    consult: ['Pide a Dinn la ciudad o el barrio.', 'Ve las señales y los indicadores del área.', 'Abre la ficha de la farmacia antes de la visita.'],
    analyze: ['Filtra por producto, mercado o cadena.', 'Compara hasta seis regiones lado a lado.', 'Compara el mapa con 7, 30 o 90 días atrás.'],
    extract: ['Copia el resumen de las prioridades.', 'Descarga la lista de objetivos para el equipo.', 'Guarda la vista que funciona.'],
  },
  related: {
    title: 'Junto con otras funcionalidades',
    intro: 'Territorio reúne en el mapa los datos que las otras funcionalidades muestran en listas.',
    items: [
      { slug: 'localizador', name: 'Localizador de Productos', text: 'Encuentra el producto en las farmacias cerca de una dirección.' },
      { slug: 'oportunidades', name: 'Oportunidades', text: 'Ve en qué región la categoría crece y pierdes espacio.' },
      { slug: 'dinn', name: 'Dinn', text: 'Pide en una frase. Dinn prepara el trabajo y te llama para decidir.' },
    ],
  },
  faq: [
    { question: '¿De dónde vienen los datos del mapa?', answer: 'Stock, rotación y precio vienen de cada punto de venta monitoreado. Las campañas vienen de sitios y correos de las cadenas. Los médicos vienen de datos públicos. La demanda viene del volumen mensual de búsquedas en Google.' },
    { question: '¿El dato es en vivo?', answer: 'No. La base de stock es del día anterior (D-1). Cuando la cadena lo permite, la ficha de la farmacia consulta el stock en el momento.' },
    { question: '¿Qué significa 50 en una nota?', answer: 'Significa igual a la región alrededor. Por encima de 50, el lugar está mejor que su entorno. Por debajo, está peor.' },
    { question: '¿Puedo ver solo una cadena o un producto?', answer: 'Sí. Pídelo a Dinn o usa el filtro. El mapa y los números pasan a mostrar solo esa área.' },
    { question: '¿Necesito un plan específico?', answer: 'Algunas funciones dependen del plan de tu laboratorio, como la participación. Habla con nosotros para ver qué incluye el tuyo.' },
  ],
  cta: {
    title: '¿Qué ciudad quieres ver primero?',
    text: 'Mostramos Territorio con tu mercado y tus farmacias.',
    button: 'Hablar con Dinn',
  },
};
