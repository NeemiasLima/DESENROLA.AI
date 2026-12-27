/**
 * Dados das linhas e camada de mídia de cada produto.
 * Para trocar um ativo, basta apontar para outro arquivo aqui:
 *   midia.rotulo   arte do rótulo, aplicada ao pote comum (assets/modelos/pote.glb) junto com cores.pote e cores.tampa
 *   midia.modelo   opcional: GLB/GLTF exclusivo do produto, já pintado, com os nós "corpo", "tampa", "rotulo" e "creme"
 *   midia.recorte  imagem com fundo transparente, usada antes do 3D carregar ou sem WebGL
 *   midia.textura  recorte do creme
 *   foto: true     há fotos da modelo com o pote: assets/img/modelo-<id>.webp e modelo-<id>-celular.webp
 */
export const LINHAS = [
  {
    id: 'power', foto: true, nome: 'Hidratação Power', palavras: ['Hidratação', 'Power'], preco: 39.9, peso: '1 kg',
    frase: 'Cachos definidos o dia todo.',
    descricao: 'Creme de pentear leve, que deixa os fios macios sem pesar.',
    textura: 'Leve e aveludada.',
    cores: { pote: '#e4006d', tampa: '#f0107d', palco: '#c9a2ff', fundo: '#ff3d9e', forte: '#e4006d', escura: '#8f0045', titulo: '#8f0045', mecha: ['#e4006d', '#ff7ac2', '#a30052'] },
    aderecos: [['bolha', 'a'], ['mecha-castanha', 'b']],
  },
  {
    id: 'nutricao', foto: true, nome: 'Nutrição Intensa', palavras: ['Nutrição', 'Intensa'], preco: 39.9, peso: '1 kg',
    frase: 'Cachos mais fortes e saudáveis.',
    descricao: 'Creme de pentear encorpado, para fios com mais corpo.',
    textura: 'Densa e cremosa.',
    cores: { pote: '#ffb800', tampa: '#ffb300', palco: '#8a35e6', fundo: '#ffc21a', forte: '#ffb300', escura: '#7c0b33', titulo: '#7c0b33', texto: '#2a0718', mecha: ['#ffb400', '#ffe169', '#d97f00'] },
    aderecos: [['gota', 'a'], ['mecha-castanha', 'b']],
  },
  {
    id: 'brilho', foto: true, nome: 'Brilho Extremo', palavras: ['Brilho', 'Extremo'], preco: 39.9, peso: '1 kg',
    frase: 'Cabelos radiantes e sem frizz.',
    descricao: 'Creme de pentear de acabamento luminoso.',
    textura: 'Sedosa, desliza fácil.',
    cores: { pote: '#6a1fc4', tampa: '#7427d2', palco: '#ffb3dc', fundo: '#5a14b4', forte: '#6a1fc4', escura: '#2c0763', titulo: '#ffcf24', mecha: ['#6f25cc', '#b98aff', '#3f0e8a'] },
    aderecos: [['estrela', 'a'], ['mecha-rosa', 'b']],
  },
  {
    id: 'definicao', foto: true, nome: 'Definição Total', palavras: ['Definição', 'Total'], preco: 39.9, peso: '1 kg',
    frase: 'Cachos definidos por mais tempo.',
    descricao: 'Creme de pentear com mais fixação, para fitar os cachos.',
    textura: 'Firme, sem endurecer.',
    cores: { pote: '#cf0b2f', tampa: '#d80e34', palco: '#ffd9a0', fundo: '#d3102f', forte: '#cf0b2f', escura: '#6d0016', titulo: '#ffcf24', mecha: ['#cf0b2f', '#ff6b77', '#8a0019'] },
    aderecos: [['cerejas', 'a'], ['mecha-amarela', 'b']],
  },
  {
    id: 'chocolate', novo: true, foto: true, nome: 'Banho de Chocolate', palavras: ['Banho de', 'Chocolate'], preco: 39.9, peso: '1 kg',
    frase: 'Cachos macios e cheios de brilho.',
    descricao: 'Creme de pentear encorpado, inspirado em chocolate derretido.',
    textura: 'Cremosa e envolvente.',
    cores: { pote: '#5b2a17', tampa: '#66301b', palco: '#ffbfd0', fundo: '#a5623c', forte: '#5b2a17', escura: '#3b180c', titulo: '#ffcf24', mecha: ['#5b2a17', '#b8764a', '#2a1008'] },
    aderecos: [['chocolate', 'a'], ['mecha-amarela', 'b']],
  },
  {
    id: 'morango', novo: true, foto: true, nome: 'Beijo de Morango', palavras: ['Beijo de', 'Morango'], preco: 39.9, peso: '1 kg',
    frase: 'Cachos leves e soltinhos.',
    descricao: 'Creme de pentear leve, inspirado em morango com leite.',
    textura: 'Leve como chantili.',
    cores: { pote: '#ff8fab', tampa: '#ff86a5', palco: '#c4062f', fundo: '#ffb0c2', forte: '#ff8fab', escura: '#8a0528', titulo: '#8a0528', letras: '#d3072f', texto: '#5a0620', mecha: ['#ff7f9f', '#ffd9e1', '#d93a62'] },
    aderecos: [['morango', 'a'], ['mecha-castanha', 'b']],
  },
  {
    id: 'coco', novo: true, foto: true, nome: 'Brisa de Coco', palavras: ['Brisa de', 'Coco'], preco: 39.9, peso: '1 kg',
    frase: 'Cachos leves, com movimento.',
    descricao: 'Creme de pentear bem leve, inspirado em água e leite de coco.',
    textura: 'Fresca e levinha.',
    cores: { pote: '#fdf6ea', tampa: '#fffaf2', palco: '#4cc7e3', fundo: '#8fdff0', forte: '#22b3d6', escura: '#0b6f8c', titulo: '#063b4a', texto: '#06303d', mecha: ['#38c3e2', '#e2f9ff', '#0f86a6'] },
    aderecos: [['coco', 'a'], ['mecha-castanha', 'b']],
  },
  {
    id: 'abacate', novo: true, foto: true, nome: 'Toque de Abacate', palavras: ['Toque de', 'Abacate'], preco: 39.9, peso: '1 kg',
    frase: 'Cachos nutridos e encorpados.',
    descricao: 'Creme de pentear encorpado, inspirado em abacate batido.',
    textura: 'Amanteigada.',
    cores: { pote: '#579824', tampa: '#5fa329', palco: '#f3e27a', fundo: '#b4d94a', forte: '#4f8f22', escura: '#28520f', titulo: '#6b3a1e', letras: '#2f6414', mecha: ['#5c9f28', '#d4ec7e', '#2f6414'] },
    aderecos: [['abacate', 'a'], ['mecha-amarela', 'b']],
  },
].map(l => ({
  ...l,
  midia: {
    modelo: null,
    rotulo: `assets/img/rotulo-${l.id}.webp`,
    recorte: `assets/img/pote-${l.id}.webp`,
    textura: `assets/img/creme-${l.id}.webp`,
  },
}));

/** Kits: dois potes pelo preço de `preco`; `itens` são ids de LINHAS. */
export const KITS = [
  { id: 'kit-liso', nome: 'Kit Liso Solto', itens: ['brilho', 'morango'], preco: 69.9, peso: '2 potes de 1 kg', frase: 'Brilho Extremo + Beijo de Morango.', descricao: 'Brilho para alinhar e leveza para soltar o fio liso.',
    cores: { fundo: '#c79bff', palco: '#ffe08a', forte: '#b57bf2', escura: '#4a0f98', texto: '#2a0718' }, mecha: 'mecha-roxa', textura: 'Um pote de cada.' },
  { id: 'kit-doce', nome: 'Kit Doce', itens: ['chocolate', 'morango'], preco: 69.9, peso: '2 potes de 1 kg', frase: 'Banho de Chocolate + Beijo de Morango.', descricao: 'Os dois lançamentos juntos.',
    cores: { fundo: '#ffd9a0', palco: '#ffe9c9', forte: '#ffb45c', escura: '#5b2a17', texto: '#2a0718' }, mecha: 'mecha-castanha', textura: 'Um pote de cada.' },
].map(k => ({ ...k, de: k.itens.reduce((t, i) => t + LINHAS.find(l => l.id === i).preco, 0), midia: { recorte: `assets/img/${k.id}.webp`, textura: `assets/img/creme-${k.itens[1]}.webp` } }));

export const PRODUTOS = [...LINHAS, ...KITS];
export const produtoPorId = id => PRODUTOS.find(p => p.id === id);
/** Linhas que compõem um produto: a própria linha ou os potes do kit. */
export const potesDe = p => (p.itens ? p.itens.map(linhaPorId) : [p]);
export const precoHTML = (p, q = 1) => (p.de ? `<s>${reais(p.de * q)}</s> ` : '') + reais(p.preco * q);

/** Posição da cena do seletor: abertura, uma cena por linha e, em seguida, o seletor. */
export const CENA_FIO = LINHAS.length + 1;
export const linhaPorId = id => LINHAS.find(l => l.id === id);
export const reais = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
