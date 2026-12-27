/**
 * Curvaturas do seletor. As sugestões são ilustrativas, não um diagnóstico.
 * forma: raio e largura em fração da altura da tela, voltas por mecha, comprimento (encolhimento),
 *        quebra (0 = onda redonda, 1 = zigue-zague) e vao (espaço entre os fios da mecha).
 */
export const FIOS = [
  { id: '1A', tipo: 'Liso',     linha: 'kit-liso',  texto: 'Liso do começo ao fim, bem fininho. Combina com brilho e leveza.',      forma: { raio: .002, voltas: .35, larg: .023, comp: 1.04, quebra: 0,   vao: .05 } },
  { id: '1B', tipo: 'Liso',     linha: 'kit-liso',  texto: 'Liso com corpo e movimento. Combina com brilho e leveza.',              forma: { raio: .005, voltas: .6,  larg: .024, comp: 1.03, quebra: 0,   vao: .06 } },
  { id: '1C', tipo: 'Liso',     linha: 'kit-liso',  texto: 'Liso encorpado, com leve curva nas pontas. Combina com controle do frizz.', forma: { raio: .010, voltas: 1,  larg: .023, comp: 1.02, quebra: 0,   vao: .08 } },
  { id: '2A', tipo: 'Ondulado', linha: 'brilho',    texto: 'Onda bem aberta, quase lisa na raiz. Combina com brilho.',          forma: { raio: .016, voltas: 1.6, larg: .021, comp: 1.00, quebra: 0,   vao: .10 } },
  { id: '2B', tipo: 'Ondulado', linha: 'morango',   texto: 'Onda em S a partir do meio do fio. Combina com creme leve.',       forma: { raio: .025, voltas: 2.4, larg: .020, comp: .97,  quebra: 0,   vao: .16 } },
  { id: '2C', tipo: 'Ondulado', linha: 'definicao', texto: 'Onda marcada desde a raiz. Combina com mais fixação.', forma: { raio: .031, voltas: 3.4, larg: .019, comp: .93,  quebra: 0,   vao: .22 } },
  { id: '3A', tipo: 'Cacheado', linha: 'definicao', texto: 'Cacho largo e solto. Combina com fitagem.',           forma: { raio: .035, voltas: 4.8, larg: .018, comp: .88,  quebra: 0,   vao: .28 } },
  { id: '3B', tipo: 'Cacheado', linha: 'power',     texto: 'Mola definida e cheia. Combina com hidratação.',               forma: { raio: .033, voltas: 6.8, larg: .016, comp: .82,  quebra: .05, vao: .28 } },
  { id: '3C', tipo: 'Cacheado', linha: 'power',     texto: 'Cacho fechado e volumoso. Combina com hidratação.',    forma: { raio: .030, voltas: 9.5, larg: .015, comp: .75,  quebra: .15, vao: .26 } },
  { id: '4A', tipo: 'Crespo',   linha: 'nutricao',  texto: 'Molinha pequena e macia. Combina com nutrição.',                forma: { raio: .026, voltas: 13,  larg: .013, comp: .68,  quebra: .35, vao: .22 } },
  { id: '4B', tipo: 'Crespo',   linha: 'chocolate', texto: 'Fio em Z, com bastante corpo. Combina com creme encorpado.',    forma: { raio: .025, voltas: 17,  larg: .012, comp: .61,  quebra: .75, vao: .16 } },
  { id: '4C', tipo: 'Crespo',   linha: 'nutricao',  texto: 'Curvatura bem fechada. Combina com creme denso.',     forma: { raio: .024, voltas: 22,  larg: .011, comp: .54,  quebra: 1,   vao: .10 } },
];
