export type ColecaoId = "homme" | "femme" | "essence" | "intense";
export type FamiliaId = "floral" | "amadeirado" | "citrico" | "fresco" | "oriental" | "ambar";
export type PerfumeId =
  | "minuit-dacier" | "cedre-muet" | "pivoine-de-nuit" | "rosee-daube"
  | "violette-obscure" | "encens-du-soir" | "or-memoire" | "ambre-ardent";
export type Volume = 50 | 100;

export interface Colecao {
  id: ColecaoId;
  nome: string;
  descricao: string;
  historia: string[];
  notas: string[];
  cor: string;
  /** lado livre da imagem, onde o texto entra */
  lado: "esq" | "dir";
  alt: string;
}

export const colecoes: Colecao[] = [
  {
    id: "homme", nome: "Homme", lado: "esq", cor: "#0d1830",
    descricao: "Metal frio, pedra molhada, cedro. Uma presença que chega antes e fala pouco.",
    historia: [
      "Homme nasceu de uma imagem: aço à meia-noite, ainda gelado do lado de fora.",
      "O frasco é uma coluna fechada. A tampa tem a mesma largura do corpo, e só um filete de ouro diz onde ele abre.",
    ],
    notas: ["Bergamota gelada", "Cardamomo", "Cedro", "Vetiver"],
    alt: "Frasco Minuit d’Acier, preto com filete dourado, sobre laje de pedra molhada sob luz azul",
  },
  {
    id: "femme", nome: "Femme", lado: "dir", cor: "#3a0a1c",
    descricao: "Peônia aberta à noite, rosa úmida, pele quente. Delicada de longe, inteira de perto.",
    historia: [
      "Femme começa quando o jardim apaga. As flores continuam lá, e o perfume delas fica mais denso.",
      "O frasco é um disco de vidro espesso, com uma esfera de ouro no topo. De lado, ele vira um risco de luz.",
    ],
    notas: ["Peônia", "Rosa damascena", "Pera", "Almíscar branco"],
    alt: "Frasco redondo Pivoine de Nuit, em vidro vinho com tampa esférica dourada, entre peônias",
  },
  {
    id: "essence", nome: "Essence", lado: "esq", cor: "#1d0838",
    descricao: "Violeta, incenso, ametista. Para quem prefere ser descoberto aos poucos.",
    historia: [
      "Essence é o acorde que a maison guardava para si: violeta seca sobre fumaça de resina.",
      "O frasco é lapidado como pedra. Cada faceta devolve o líquido em um tom diferente de roxo.",
    ],
    notas: ["Folha de violeta", "Íris", "Incenso", "Patchouli"],
    alt: "Frasco lapidado Violette Obscure, roxo profundo, diante de uma drusa de cristais de ametista",
  },
  {
    id: "intense", nome: "Intense", lado: "dir", cor: "#3a1705",
    descricao: "Âmbar, baunilha escura, açafrão. O que fica no casaco no dia seguinte.",
    historia: [
      "Intense é construída ao contrário: primeiro o fundo, depois o resto. Por isso ela demora a ir embora.",
      "O frasco é um bloco de vidro maciço. O líquido termina em V, esculpido na base.",
    ],
    notas: ["Açafrão", "Ládano", "Baunilha", "Âmbar"],
    alt: "Frasco Or Mémoire, de líquido dourado, ao lado de blocos de âmbar iluminados por trás",
  },
];

export interface Familia {
  id: FamiliaId;
  nome: string;
  descricao: string;
  momento: string;
  alt: string;
}

export const familias: Familia[] = [
  { id: "floral", nome: "Floral", descricao: "Pétalas em camadas, do verde do talo ao mel do miolo. É a família mais antiga da perfumaria e a que mais muda na pele.", momento: "Pede noite morna e tecido leve.", alt: "Peônia rosada aberta em close sobre fundo preto" },
  { id: "amadeirado", nome: "Amadeirado", descricao: "Cedro, sândalo e vetiver. Madeiras secas que sustentam a composição e envelhecem bem ao longo do dia.", momento: "Pede lã, couro, manhã fria.", alt: "Corte transversal de um tronco com anéis de crescimento sob luz rasante" },
  { id: "citrico", nome: "Cítrico", descricao: "Bergamota, laranja amarga, casca espremida na hora. Abre o perfume com luz e some primeiro, de propósito.", momento: "Pede sol, linho, pressa boa.", alt: "Rodelas de laranja translúcidas iluminadas por trás, com gotas em suspensão" },
  { id: "fresco", nome: "Fresco", descricao: "Ar depois da chuva, menta, pedra molhada. Notas aquáticas que dão espaço para as outras respirarem.", momento: "Pede camisa branca e janela aberta.", alt: "Gota caindo sobre água escura e abrindo anéis na superfície" },
  { id: "oriental", nome: "Oriental", descricao: "Anis, canela, resina e fumaça. Especiarias que chegam quentes e assentam lentamente.", momento: "Pede jantar longo e luz baixa.", alt: "Anis-estrelado, canela e resina sobre pedra escura" },
  { id: "ambar", nome: "Âmbar", descricao: "Ládano, baunilha e benjoim em um acorde doce e mineral. É o que mais demora a sair.", momento: "Pede inverno e pouca distância.", alt: "Blocos de âmbar translúcido acesos por dentro sobre superfície espelhada" },
];

export interface Perfume {
  id: PerfumeId;
  nome: string;
  colecao: ColecaoId;
  familia: FamiliaId;
  resumo: string;
  saida: string[];
  corpo: string[];
  fundo: string[];
  precos: Record<Volume, number>;
  /** cor do palco: centro e borda */
  palco: [string, string];
  alt: string;
}

export const perfumes: Perfume[] = [
  { id: "or-memoire", nome: "Or Mémoire", colecao: "intense", familia: "ambar", resumo: "Ouro líquido, açafrão e uma baunilha sem açúcar. O perfume que deu origem à maison.",
    saida: ["Açafrão", "Tangerina"], corpo: ["Ládano", "Rosa seca"], fundo: ["Âmbar", "Baunilha"], precos: { 50: 690, 100: 1080 }, palco: ["#8a4a12", "#120802"], alt: "Frasco Or Mémoire, líquido dourado e tampa de ouro" },
  { id: "pivoine-de-nuit", nome: "Pivoine de Nuit", colecao: "femme", familia: "floral", resumo: "Peônia colhida depois que o jardim apaga, com um fundo de almíscar limpo.",
    saida: ["Pera", "Pimenta-rosa"], corpo: ["Peônia", "Rosa damascena"], fundo: ["Almíscar branco", "Cashmere"], precos: { 50: 640, 100: 990 }, palco: ["#7a1636", "#12030a"], alt: "Frasco redondo Pivoine de Nuit, vidro vinho entre peônias" },
  { id: "minuit-dacier", nome: "Minuit d’Acier", colecao: "homme", familia: "fresco", resumo: "Bergamota gelada e pedra molhada, com um vetiver que aparece só no fim da noite.",
    saida: ["Bergamota gelada", "Menta"], corpo: ["Gerânio", "Notas minerais"], fundo: ["Vetiver", "Musgo"], precos: { 50: 620, 100: 960 }, palco: ["#1b3568", "#03060e"], alt: "Frasco Minuit d’Acier, coluna preta com filete dourado, sobre pedra molhada" },
  { id: "violette-obscure", nome: "Violette Obscure", colecao: "essence", familia: "floral", resumo: "Violeta em pó, íris e uma folha verde quase metálica. Fria no começo, íntima depois.",
    saida: ["Folha de violeta", "Cassis"], corpo: ["Violeta", "Íris"], fundo: ["Patchouli", "Camurça"], precos: { 50: 720, 100: 1140 }, palco: ["#4a1a8c", "#0a0314"], alt: "Frasco lapidado Violette Obscure, roxo, entre pétalas violeta" },
  { id: "ambre-ardent", nome: "Ambre Ardent", colecao: "intense", familia: "oriental", resumo: "Canela, resina quente e tabaco. Um perfume de brasa, não de chama.",
    saida: ["Canela", "Laranja amarga"], corpo: ["Resina de benjoim", "Cravo"], fundo: ["Tabaco", "Âmbar escuro"], precos: { 50: 690, 100: 1080 }, palco: ["#8c2f0a", "#140502"], alt: "Frasco Ambre Ardent, líquido âmbar-avermelhado e tampa preta, com resinas" },
  { id: "rosee-daube", nome: "Rosée d’Aube", colecao: "femme", familia: "citrico", resumo: "Laranja recém-cortada sobre flor branca. A primeira hora do dia, antes do barulho.",
    saida: ["Laranja", "Bergamota"], corpo: ["Flor de laranjeira", "Jasmim"], fundo: ["Almíscar", "Cedro claro"], precos: { 50: 590, 100: 920 }, palco: ["#b0604f", "#2a0f0c"], alt: "Frasco redondo Rosée d’Aube, vidro rosé, sobre seda com rodelas de laranja" },
  { id: "cedre-muet", nome: "Cèdre Muet", colecao: "homme", familia: "amadeirado", resumo: "Cedro seco, papel antigo e um traço de couro. Fala baixo e fica o dia inteiro.",
    saida: ["Cardamomo", "Cipreste"], corpo: ["Cedro", "Couro"], fundo: ["Sândalo", "Vetiver"], precos: { 50: 640, 100: 980 }, palco: ["#5c3216", "#0c0603"], alt: "Frasco Cèdre Muet, vidro castanho e tampa dourada, sobre corte de madeira" },
  { id: "encens-du-soir", nome: "Encens du Soir", colecao: "essence", familia: "oriental", resumo: "Incenso, anis e ameixa escura. A fumaça vem primeiro, a doçura demora.",
    saida: ["Anis-estrelado", "Ameixa"], corpo: ["Incenso", "Rosa negra"], fundo: ["Oud", "Mirra"], precos: { 50: 760, 100: 1190 }, palco: ["#4b1a52", "#09030c"], alt: "Frasco lapidado Encens du Soir, ameixa escuro e tampa preta, com fumaça" },
];

export const perfume = (id: string) => perfumes.find((p) => p.id === id);
export const colecao = (id: string) => colecoes.find((c) => c.id === id)!;
export const familia = (id: string) => familias.find((f) => f.id === id)!;

export const reais = (v: number) =>
  v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: 0 });
