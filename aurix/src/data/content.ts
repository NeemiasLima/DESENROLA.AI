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
  { id: 'loader', name: 'Pá-carregadeira', head: ['Heavy engineering.', 'Heavy performance.'], note: 'Carrega, ergue e despeja. Braços e caçamba movidos por cilindros que acompanham cada grau do movimento.', dims: [['Comprimento', '7,87 m'], ['Largura', '2,98 m'], ['Altura', '3,56 m']] },
  { id: 'excavator', name: 'Escavadeira', head: ['Força que transforma', 'projetos.'], note: 'Lança, braço e caçamba trabalham em cadeia. É ela quem abre o terreno para tudo o que vem depois.', dims: [['Comprimento', '9,02 m'], ['Largura', '3,25 m'], ['Altura', '5,04 m']] },
  { id: 'crane', name: 'Guindaste de torre', head: ['Alcance sobre', 'todo o canteiro.'], note: 'O carro corre pela lança, o cabo desce, a carga chega no eixo. Nenhum pavimento sobe sem ele.', dims: [['Lança', '51,4 m'], ['Altura', '49,8 m'], ['Base', '6,4 m']] },
] as const

export const SERVICES = [
  { n: '01', t: 'Construção industrial', d: 'Galpões, plantas produtivas e centros logísticos pensados a partir do fluxo: ponte rolante, docas, pisos de alta carga e expansão prevista em projeto.' },
  { n: '02', t: 'Estruturas metálicas', d: 'Do perfil laminado à ligação parafusada. Peças detalhadas em modelo, fabricadas fora do canteiro e montadas em sequência.' },
  { n: '03', t: 'Edifícios comerciais', d: 'Torres e sedes corporativas em que estrutura, fachada e interior são coordenados como um só sistema.' },
  { n: '04', t: 'Projetos e execução de engenharia', d: 'Concepção, compatibilização, planejamento e obra sob a mesma coordenação técnica.' },
  { n: '05', t: 'Infraestrutura', d: 'Viadutos, acessos e obras de arte especiais que conectam cidades, indústrias e pessoas.' },
] as const

export const PROJECTS = [
  { k: 'Industrial', t: 'Complexos industriais e instalações produtivas.', d: 'Dois galpões geminados com ponte rolante, iluminação zenital e circulação de carga separada da circulação de pessoas.', meta: ['Vão livre com ponte rolante', 'Luz natural pela cobertura'] },
  { k: 'Business', t: 'Edifícios comerciais e corporativos.', d: 'Torre de escritórios sobre embasamento comercial aberto à praça. É o mesmo edifício construído no início desta página.', meta: ['13 pavimentos-tipo', 'Módulo de fachada de 1,48 m'] },
  { k: 'Structures', t: 'Estruturas metálicas e soluções construtivas.', d: 'Edifício em plena execução: fachada subindo por baixo enquanto a estrutura avança por cima.', meta: ['Frentes de obra simultâneas', 'Guindaste ancorado na cobertura'] },
  { k: 'Infra', t: 'Projetos de infraestrutura.', d: 'Viaduto em seção variável sobre o vale do rio, com vãos de 46 metros e pilares duplos.', meta: ['Sete vãos de 46 m', 'Tabuleiro a 27 m do solo'] },
] as const

export const PILLARS = [
  { t: 'Precisão', d: 'Cada etapa começa com planejamento e atenção aos detalhes.' },
  { t: 'Tecnologia', d: 'Ferramentas e soluções modernas para uma engenharia mais inteligente.' },
  { t: 'Execução', d: 'Transformar projetos em experiências concretas e duradouras.' },
] as const

export const REGION = ['Porto Real', 'Resende', 'Itatiaia', 'Volta Redonda', 'Sul Fluminense']
