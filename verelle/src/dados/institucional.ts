export interface PaginaInstitucional { id: string; titulo: string; intro: string; blocos: [string, string][] }

export const institucional: PaginaInstitucional[] = [
  {
    id: "maison", titulo: "A maison",
    intro: "A VÉRÉLLE é uma casa de perfumes fictícia, criada como estudo de direção de arte, 3D e experiência digital.",
    blocos: [
      ["O V", "A marca é um V de duas hastes: uma cheia, uma em fio. Ele aparece no foil do rótulo e dentro do próprio vidro, onde a base de cada frasco é esculpida em V e o líquido completa o desenho."],
      ["Quatro formas", "Homme é coluna. Femme é disco. Essence é gema. Intense é bloco. Cada coleção tem um molde próprio, e dois perfumes que mudam de líquido, tampa e rótulo: madeira em Cèdre Muet, pérola em Rosée d’Aube, um obelisco em Encens du Soir, metal canelado em Ambre Ardent."],
      ["Uma só luz", "Todas as imagens foram modeladas e iluminadas no mesmo estúdio 3D, com os mesmos frascos que você gira na página de cada perfume."],
    ],
  },
  {
    id: "envio", titulo: "Envio e trocas",
    intro: "Texto demonstrativo. Nenhum pedido é processado neste site.",
    blocos: [
      ["Envio", "Em uma loja real, aqui estariam prazos por região, transportadora e valor do frete."],
      ["Trocas", "E aqui, o prazo de arrependimento de 7 dias previsto no Código de Defesa do Consumidor para compras pela internet."],
    ],
  },
  {
    id: "privacidade", titulo: "Privacidade",
    intro: "O site não envia dados para nenhum servidor.",
    blocos: [
      ["O que fica guardado", "Só a sua sacola, no armazenamento local deste navegador. Esvazie a sacola e ela some."],
      ["Checkout", "O que você digita no checkout demonstrativo não é salvo nem enviado."],
    ],
  },
  {
    id: "contato", titulo: "Contato",
    intro: "Canais demonstrativos de uma marca fictícia.",
    blocos: [
      ["Atendimento", "Em uma loja real, aqui estariam telefone, e-mail e horário de atendimento."],
      ["Ateliês", "A VÉRÉLLE não tem endereço físico. Os frascos existem em 3D."],
    ],
  },
];
