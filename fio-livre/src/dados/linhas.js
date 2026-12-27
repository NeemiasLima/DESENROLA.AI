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
    descricao: 'Creme de pentear de toque leve, para finalizar com o cabelo úmido e deixar os fios macios, sem pesar.',
    textura: 'Leve e aveludada, espalha fácil do meio às pontas.',
    cores: { fundo: '#ff3d9e', forte: '#e4006d', escura: '#8f0045', mecha: ['#e4006d', '#ff7ac2', '#a30052'] },
    aderecos: [['bolha', 'a'], ['mecha-castanha', 'b']],
  },
  {
    id: 'nutricao', nome: 'Nutrição Intensa', palavras: ['Nutrição', 'Intensa'], preco: 39.9, peso: '1 kg',
    frase: 'Cachos mais fortes e saudáveis.',
    descricao: 'Creme de pentear encorpado, para quem gosta de fio com corpo e volume controlado do jeito que quiser.',
    textura: 'Densa e cremosa, envolve a mecha inteira.',
    cores: { fundo: '#ffc21a', forte: '#ffb300', escura: '#7c0b33', mecha: ['#ffb400', '#ffe169', '#d97f00'] },
    aderecos: [['gota', 'a'], ['mecha-castanha', 'b']],
  },
  {
    id: 'brilho', nome: 'Brilho Extremo', palavras: ['Brilho', 'Extremo'], preco: 39.9, peso: '1 kg',
    frase: 'Cabelos radiantes e sem frizz.',
    descricao: 'Creme de pentear de acabamento luminoso, para alinhar a superfície do fio e realçar o movimento.',
    textura: 'Sedosa, com deslize fácil entre os dedos.',
    cores: { fundo: '#5a14b4', forte: '#6a1fc4', escura: '#2c0763', mecha: ['#6f25cc', '#b98aff', '#3f0e8a'] },
    aderecos: [['estrela', 'a'], ['mecha-rosa', 'b']],
  },
  {
    id: 'definicao', nome: 'Definição Total', palavras: ['Definição', 'Total'], preco: 39.9, peso: '1 kg',
    frase: 'Cachos definidos por mais tempo.',
    descricao: 'Creme de pentear com mais fixação, para fitar mecha por mecha e manter o desenho do cacho.',
    textura: 'Firme na mão, segura a fita sem endurecer.',
    cores: { fundo: '#d3102f', forte: '#cf0b2f', escura: '#6d0016', mecha: ['#cf0b2f', '#ff6b77', '#8a0019'] },
    aderecos: [['cerejas', 'a'], ['mecha-amarela', 'b']],
  },
].map(l => ({
  ...l,
  midia: {
    modelo: `assets/modelos/${l.id}.glb`,
    recorte: `assets/img/pote-${l.id}.webp`,
    textura: `assets/img/creme-${l.id}.webp`,
  },
}));

export const linhaPorId = id => LINHAS.find(l => l.id === id);
export const reais = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
