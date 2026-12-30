export const NAV = [
  ['inicio', 'Início'], ['engenharia', 'Engenharia'], ['equipamentos', 'Equipamentos'], ['servicos', 'Serviços'], ['projetos', 'Projetos'], ['aurix', 'A AURIX'], ['contato', 'Contato'],
] as const

export const STAGES = [
  { ch: 'terreno', t: 'Terreno', d: 'Topografia, locação e escavação. Antes da primeira viga, o solo é lido centímetro a centímetro.' },
  { ch: 'fundacao', t: 'Fundação', d: 'Armadura em malha dupla, radier concretado em quatro etapas e arranques de pilar no eixo.' },
  { ch: 'estrutura', t: 'Estrutura', d: 'Pilares, vigas, laje. O ciclo se repete e o guindaste sobe junto com o edifício.' },
  { ch: 'equipe', t: 'Equipe', d: 'Na laje em execução: inspeção, fôrma, armação e comando de carga acontecem ao mesmo tempo.' },
  { ch: 'fachada', t: 'Fachada', d: 'Painéis, caixilhos e vidros chegam à posição final, pavimento por pavimento.' },
  { ch: 'entrega', t: 'Entrega', d: 'Treze pavimentos-tipo sobre embasamento, acesos pela primeira vez.' },
] as const

export const FINISH = ['Vedação', 'Forro', 'Pintura', 'Piso', 'Iluminação', 'Mobiliário'] as const

/** Medidas lidas na geometria dos modelos 3D utilizados, não são ficha técnica comercial. */
export const MACHINES = [
  { id: 'loader', name: 'Pá-carregadeira', head: ['Engenharia pesada.', 'Força sob medida.'], note: 'Carrega, ergue e despeja. Os cilindros acompanham os braços em cada grau do movimento.', dims: [['Comprimento', '7,87 m'], ['Largura', '2,98 m'], ['Altura', '3,56 m']] },
  { id: 'excavator', name: 'Escavadeira', head: ['O terreno abre', 'com ela.'], note: 'Lança, braço e caçamba trabalham em cadeia. Sem essa vala, não há fundação.', dims: [['Comprimento', '9,02 m'], ['Largura', '3,25 m'], ['Altura', '5,04 m']] },
  { id: 'crane', name: 'Guindaste de torre', head: ['Alcance sobre', 'todo o canteiro.'], note: 'O carro corre pela lança, o cabo desce e a carga chega ao eixo do pilar.', dims: [['Lança', '51,4 m'], ['Altura', '49,8 m'], ['Base', '6,4 m']] },
] as const

export const SERVICES = [
  { k: 'Industrial', t: 'Construção industrial', d: 'Galpões, plantas produtivas e centros logísticos desenhados a partir do fluxo: ponte rolante, docas, piso de alta carga e ampliação prevista em projeto.' },
  { k: 'Metálica', t: 'Estruturas metálicas', d: 'Do perfil laminado à ligação parafusada. As peças são detalhadas em modelo, fabricadas fora do canteiro e montadas em sequência.' },
  { k: 'Comercial', t: 'Edifícios comerciais', d: 'Torres e sedes corporativas em que estrutura, fachada e interior são coordenados como um só sistema.' },
  { k: 'Projeto', t: 'Projeto e execução', d: 'Concepção, compatibilização, planejamento e obra sob a mesma coordenação técnica.' },
  { k: 'Infraestrutura', t: 'Infraestrutura', d: 'Viadutos, acessos e obras de arte especiais, com vãos, cargas e etapas de concretagem definidos antes da primeira fôrma.' },
] as const

export const PROJECTS = [
  { k: 'Industrial', t: 'Galpões geminados com ponte rolante', d: 'Iluminação zenital e circulação de carga separada da circulação de pessoas.', meta: [['Uso', 'Produção e estoque'], ['Cobertura', 'Luz natural']] },
  { k: 'Corporativo', t: 'Torre de escritórios sobre embasamento', d: 'O mesmo edifício construído no início desta página, visto pronto e aceso.', meta: [['Pavimentos-tipo', '13'], ['Módulo da fachada', '1,48 m']] },
  { k: 'Estruturas', t: 'Edifício em plena execução', d: 'A fachada sobe por baixo enquanto a estrutura avança por cima.', meta: [['Frentes de obra', 'Simultâneas'], ['Guindaste', 'Ancorado na cobertura']] },
  { k: 'Infra', t: 'Viaduto sobre o vale do rio', d: 'Tabuleiro em seção variável apoiado em pilares duplos.', meta: [['Vãos', '7 de 46 m'], ['Altura do tabuleiro', '27 m']] },
] as const

/** Afirmações verificáveis no próprio site: nada de promessa genérica. */
export const PILLARS = [
  { t: 'Precisão', d: 'Eixos, módulos e cotas saem da geometria do edifício. O número que aparece na tela é medido no modelo.' },
  { t: 'Tecnologia', d: 'A fachada tem 1.443 peças, e cada uma encontra o próprio lugar enquanto a página rola.' },
  { t: 'Execução', d: 'Escavadeira, guindaste e carregadeira se movem pelos próprios pinos e cilindros, como no canteiro.' },
] as const

export const REGION = ['Porto Real', 'Resende', 'Itatiaia', 'Volta Redonda', 'Sul Fluminense']

/** Quem fez o site. Mesmos dados públicos usados no rodapé do Pulso Sports. */
export const PUBLIKKAR = {
  nome: 'Agência Publikkar',
  site: 'https://agenciapublikkar.com.br/',
  whatsapp: { rotulo: '(24) 98804-5722', url: `https://wa.me/5524988045722?text=${encodeURIComponent('Olá! Vi o site da AURIX e quero conversar sobre um site para a minha empresa.')}` },
  instagram: 'https://www.instagram.com/agencia.publikkar/',
} as const
