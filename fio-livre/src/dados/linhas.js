/**
 * Dados das linhas e camada de mídia de cada produto.
 * Para trocar um ativo, basta apontar para outro arquivo aqui:
 *   midia.modelo   GLB/GLTF com os nós "corpo", "tampa", "rotulo" e "creme" (tampa e creme são opcionais)
 *   midia.recorte  imagem com fundo transparente, usada antes do 3D carregar ou sem WebGL
 *   midia.textura  recorte do creme
 */
export const LINHAS = [
  {
    id: 'power', nome: 'Hidratação Power', palavras: ['Hidratação', 'Power'], preco: 39.9, peso: '1 kg',
    frase: 'Cachos definidos o dia todo.',
    descricao: 'Creme de pentear leve, que deixa os fios macios sem pesar.',
    textura: 'Leve e aveludada.',
    cores: { fundo: '#ff3d9e', forte: '#e4006d', escura: '#8f0045', titulo: '#8f0045', mecha: ['#e4006d', '#ff7ac2', '#a30052'] },
    aderecos: [['bolha', 'a'], ['mecha-castanha', 'b']],
  },
  {
    id: 'nutricao', nome: 'Nutrição Intensa', palavras: ['Nutrição', 'Intensa'], preco: 39.9, peso: '1 kg',
    frase: 'Cachos mais fortes e saudáveis.',
    descricao: 'Creme de pentear encorpado, para fios com mais corpo.',
    textura: 'Densa e cremosa.',
    cores: { fundo: '#ffc21a', forte: '#ffb300', escura: '#7c0b33', titulo: '#7c0b33', texto: '#2a0718', mecha: ['#ffb400', '#ffe169', '#d97f00'] },
    aderecos: [['gota', 'a'], ['mecha-castanha', 'b']],
  },
  {
    id: 'brilho', nome: 'Brilho Extremo', palavras: ['Brilho', 'Extremo'], preco: 39.9, peso: '1 kg',
    frase: 'Cabelos radiantes e sem frizz.',
    descricao: 'Creme de pentear de acabamento luminoso.',
    textura: 'Sedosa, desliza fácil.',
    cores: { fundo: '#5a14b4', forte: '#6a1fc4', escura: '#2c0763', titulo: '#ffcf24', mecha: ['#6f25cc', '#b98aff', '#3f0e8a'] },
    aderecos: [['estrela', 'a'], ['mecha-rosa', 'b']],
  },
  {
    id: 'definicao', nome: 'Definição Total', palavras: ['Definição', 'Total'], preco: 39.9, peso: '1 kg',
    frase: 'Cachos definidos por mais tempo.',
    descricao: 'Creme de pentear com mais fixação, para fitar os cachos.',
    textura: 'Firme, sem endurecer.',
    cores: { fundo: '#d3102f', forte: '#cf0b2f', escura: '#6d0016', titulo: '#ffcf24', mecha: ['#cf0b2f', '#ff6b77', '#8a0019'] },
    aderecos: [['cerejas', 'a'], ['mecha-amarela', 'b']],
  },
  {
    id: 'chocolate', nome: 'Banho de Chocolate', palavras: ['Banho de', 'Chocolate'], preco: 39.9, peso: '1 kg',
    frase: 'Cachos macios e cheios de brilho.',
    descricao: 'Creme de pentear encorpado, inspirado em chocolate derretido.',
    textura: 'Cremosa e envolvente.',
    cores: { fundo: '#a5623c', forte: '#5b2a17', escura: '#3b180c', titulo: '#ffcf24', mecha: ['#5b2a17', '#b8764a', '#2a1008'] },
    aderecos: [['chocolate', 'a'], ['mecha-amarela', 'b']],
  },
  {
    id: 'morango', nome: 'Beijo de Morango', palavras: ['Beijo de', 'Morango'], preco: 39.9, peso: '1 kg',
    frase: 'Cachos leves e soltinhos.',
    descricao: 'Creme de pentear leve, inspirado em morango com leite.',
    textura: 'Leve como chantili.',
    cores: { fundo: '#ffb0c2', forte: '#ff8fab', escura: '#8a0528', titulo: '#8a0528', letras: '#d3072f', texto: '#5a0620', mecha: ['#ff7f9f', '#ffd9e1', '#d93a62'] },
    aderecos: [['morango', 'a'], ['mecha-castanha', 'b']],
  },
].map(l => ({
  ...l,
  midia: {
    modelo: `assets/modelos/${l.id}.glb`,
    recorte: `assets/img/pote-${l.id}.webp`,
    textura: `assets/img/creme-${l.id}.webp`,
  },
}));

/** Posição da cena do seletor: abertura, uma cena por linha e, em seguida, o seletor. */
export const CENA_FIO = LINHAS.length + 1;
export const linhaPorId = id => LINHAS.find(l => l.id === id);
export const reais = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
