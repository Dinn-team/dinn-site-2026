// Textos da home nova (referências: Harvey e ElevenLabs). Regras STE no CLAUDE.md.
export const home2Pt = {
  home2: {
    hero: {
      title: "Transforme sinais em *ação comercial*.",
      sub: "A Dinn mostra onde agir primeiro no canal farma. Cada sinal tem fonte, data e limites claros.",
      cta: "Solicitar demo",
      cta2: "Conheça a plataforma",
      play: "Assistir ao vídeo da Dinn",
      soon: "Vídeo em breve"
    },
    territory: {
      title: "Território: veja onde agir",
      sub: "Um mapa com ruptura, giro, preço, demanda e concorrência. Peça ao Dinn e ele move o mapa.",
      link: "Conhecer o Território",
      play: "Assistir à apresentação do Território",
      captions: "Português",
      chapters: "Capítulos",
      caption: "Dados e nomes ilustrativos. Mapa: © OpenStreetMap."
    },
    customers: {
      title: "Clientes",
      story: "História de cliente",
      cta: "Ver clientes"
    },
    features: {
      title: "Como a Dinn funciona",
      sub: "Onze funcionalidades. Uma visão do canal.",
      more: "Saiba mais",
      items: [
        { id: "territorio", name: "Território", text: "Veja no mapa onde agir, farmácia por farmácia. Peça ao Dinn e ele move o mapa." },
        { id: "ruptura", name: "Ruptura", text: "Veja onde falta produto e quais lojas verificar primeiro." },
        { id: "giro", name: "Giro", text: "Veja o giro por loja e onde o estoque não se mexe." },
        { id: "preco", name: "Preço", text: "Veja o preço observado em cada loja." },
        { id: "localizador", name: "Localizador de Produtos", text: "Encontre as lojas que têm o seu produto. Dado diário ou ao vivo." },
        { id: "mercado", name: "Mercado", text: "Compare o seu laboratório com os concorrentes nas mesmas lojas." },
        { id: "oportunidades", name: "Oportunidades", text: "Veja em que região a categoria cresce e você perde espaço." },
        { id: "distribuicao", name: "Distribuição", text: "Cruze o estoque do distribuidor com a disponibilidade nas lojas." },
        { id: "dinn", name: "Dinn", text: "Delegue acompanhamentos. O Dinn prepara o trabalho e chama você quando precisa decidir." },
        { id: "conecta", name: "Dinn Conecta", text: "Leve os dados da Dinn ao seu BI, à sua IA e às suas integrações." },
        { id: "suporte", name: "Suporte", text: "Peça ajuda dentro da plataforma. A Zoe responde e a equipe Dinn assume quando precisa." }
      ]
    },
    areas: {
      title: "Para a sua área",
      sub: "Veja os problemas que a Dinn resolve.",
      open: "Abrir",
      promises: {
        "inteligencia-pricing": "Veja preço e giro antes do concorrente.",
        "trade-kam-campo": "Saiba em qual loja agir primeiro.",
        "supply-distribuicao": "Ache a falta entre o CD e a loja.",
        "sac-customer-experience": "Diga ao cliente onde achar o remédio.",
        "marketing-lancamentos": "Acompanhe o lançamento loja a loja.",
        "ti-dados-governanca": "Dados com fonte, data e limites claros."
      }
    },
    showcase: {
      title: "Casos de uso para cada time",
      open: "Ver o caso",
      tabs: [
        { id: "demanda", name: "Demanda", ids: ["demanda", "concorrencia", "lancamento"] },
        { id: "distribuicao", name: "Distribuição", ids: ["distribuicao", "parado"] },
        { id: "vendas", name: "Vendas", ids: ["campo", "sac"] }
      ]
    },
    labs: {
      "title": "O que os dados revelam sobre o mercado do seu laboratório?",
      "lead": "Encontre seu laboratório abaixo e descubra como a Dinn pode ajudar seu time a enxergar oportunidades no canal farma.",
      "contact": "Não encontrou seu laboratório? Fale com a gente.",
      "all": "Ver todos",
      "client": "Ver o caso",
      "page": {
        "metaTitle": "Laboratórios que a Dinn pode atender | Dinn",
        "metaDescription": "Ranking dos maiores laboratórios farmacêuticos do mundo, por receita, e dos laboratórios com medicamento ativo no Brasil. A Dinn pode atender todos eles.",
        "title": "A Dinn pode atender todos os laboratórios da lista.",
        "lead": "Os maiores do mundo e todos os que têm medicamento ativo no Brasil. Para qualquer um deles, a Dinn pode mostrar onde o produto falta, gira e custa mais nas farmácias.",
        "cta": "Falar com a Dinn",
        "statGlobal": "laboratórios no ranking global",
        "statBrasil": "laboratórios com medicamento ativo no Brasil",
        "statClients": "clientes da Dinn",
        "tabGlobal": "Global, por receita",
        "tabBrasil": "Brasil, por registros",
        "tabClients": "Clientes atuais",
        "clientsSub": "Os laboratórios que usam o Dinn, com o caso de cada um.",
        "search": "Buscar laboratório",
        "colLab": "Laboratório",
        "colRevenue": "Receita, 2016 a 2025",
        "colRegs": "Medicamentos ativos",
        "colRevenueVal": "Receita",
        "colRegsVal": "Registros",
        "clientTag": "Cliente Dinn",
        "globalSub": "Receita total do ano fiscal, em US$ bilhões. O gráfico mostra a receita de 2016 a 2025. Os valores vêm convertidos para US$ pela fonte.",
        "brasilSub": "Todos os laboratórios com pelo menos um medicamento com registro ativo na Anvisa, ordenados pelo número de registros. Cada empresa conta uma vez, pelo CNPJ base.",
        "revenue": "US$ {v} bi",
        "regs": "{v} registros",
        "more": "Ver mais",
        "noResult": "Nenhum laboratório encontrado.",
        "act": "Conhecer a Dinn para o meu time",
        "disclaimer": "Marcas e logos pertencem aos seus titulares. A lista mostra laboratórios que a Dinn pode atender. Ela não indica parceria, exceto onde há um caso de cliente. Sem logo livre, o laboratório aparece com a sigla.",
        "sources": "Receita: Wikipedia (lista de maiores empresas biomédicas) e ChemAnalyst (Top 100 Pharma 2026), com o ano fiscal de cada linha. Brasil: dados abertos da Anvisa (medicamentos, arquivo de 13/10/2026), registros com situação ativa, agrupados pela raiz do CNPJ.",
        "credits": "Créditos dos logos",
        "legalShort": "Marcas e logos pertencem aos seus titulares.",
        "legalLink": "Ver aviso legal e créditos",
        "legalTitle": "Aviso legal e créditos",
        "close": "Fechar",
        "finalTitle": "O seu laboratório está na lista?",
        "finalSub": "Fale com a Dinn e veja ruptura, giro, preço e mercado do seu portfólio.",
        "finalButton": "Falar com a Dinn"
      }
    },
    resources: {
      title: "Recursos",
      items: [
        { id: "blog", name: "Blog", text: "Artigos sobre ruptura e sell-out." },
        { id: "cases", name: "Casos", text: "Situações reais, uma a uma." },
        { id: "changelog", name: "Novidades", text: "Atualizações do produto, todo dia." },
        { id: "compare", name: "Comparativos", text: "A Dinn ao lado de outras opções." }
      ]
    },
    faq: {
      title: "Dúvidas?",
      hello: "Olá! Escolha uma pergunta e eu respondo.",
      menu: "Escolha uma pergunta",
      back: "Voltar ao menu",
      ask: "Falar com o time",
      label: "FAQ Dinn",
      open: "Abrir chat",
      close: "Fechar chat"
    }
  }
};
