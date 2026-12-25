import type { Jogo, Time } from "./tipos";

/** Clubes, competições, horários e placares FICTÍCIOS, só para demonstração. */
const t = (nome: string, sigla: string, cor: string, marca: Time["marca"]): Time => ({ nome, sigla, cor, marca });

const serrano = t("Serra Azul", "SAZ", "#1f3f8f", "chevron");
const cais = t("Estrela do Cais", "EDC", "#8f1d24", "sol");
const norte = t("Vila Norte", "VNO", "#1d5c3a", "metades");
const litoral = t("União Litoral", "ULI", "#1b6a80", "onda");
const ferro = t("Ferroviários do Sul", "FES", "#5a2a18", "listras");
const capital = t("Capital Unidos", "CAP", "#4b2a72", "faixa");
const falcoes = t("Falcões da Ilha", "FAL", "#8a4b12", "chevron");
const titas = t("Titãs do Planalto", "TIT", "#33414f", "faixa");
const mare = t("Maré Alta", "MAR", "#14566b", "onda");
const aurora = t("Aurora Vôlei", "AUR", "#8c2450", "sol");
const pedra = t("Pedra Branca", "PBR", "#4a4a4a", "metades");
const cobre = t("Vale do Cobre", "VDC", "#7a3b1c", "listras");

export const jogos: Jogo[] = [
  { id: "d0-1", emDias: 0, hora: "11:00", duracaoMin: 115, modalidade: "Futebol", competicao: "Copa Pulso", casa: serrano, fora: cais, local: "Estádio da Colina", nota: "O Serra Azul defende a invencibilidade em casa na fase de grupos.", placar: [2, 1] },
  { id: "d0-2", emDias: 0, hora: "14:30", duracaoMin: 130, modalidade: "Vôlei", competicao: "Liga da Rede", casa: aurora, fora: pedra, local: "Ginásio do Porto", nota: "Encontro das duas melhores recepções da primeira fase.", placar: [3, 1] },
  { id: "d0-3", emDias: 0, hora: "16:00", duracaoMin: 115, modalidade: "Futebol", competicao: "Copa Pulso", casa: norte, fora: litoral, local: "Arena Vila Norte", nota: "Quem vencer assume a ponta do grupo.", placar: [0, 0] },
  { id: "d0-4", emDias: 0, hora: "19:00", duracaoMin: 130, modalidade: "Basquete", competicao: "Circuito Garrafão", casa: falcoes, fora: titas, local: "Ginásio da Ilha", nota: "Transmissão no Pulso Ao Vivo, com narração de Otávio Brandt.", placar: [88, 81] },
  { id: "d0-5", emDias: 0, hora: "21:30", duracaoMin: 115, modalidade: "Futebol", competicao: "Liga do Interior", casa: capital, fora: ferro, local: "Estádio Central", nota: "Clássico das duas torcidas mais antigas da liga.", placar: [1, 1] },
  { id: "d1-1", emDias: 1, hora: "16:00", duracaoMin: 115, modalidade: "Futebol", competicao: "Liga do Interior", casa: litoral, fora: serrano, local: "Estádio da Barra", nota: "Os dois times jogam com linha alta. Bom jogo para a Prancheta.", placar: [2, 2] },
  { id: "d1-2", emDias: 1, hora: "18:30", duracaoMin: 130, modalidade: "Vôlei", competicao: "Liga da Rede", casa: mare, fora: aurora, local: "Ginásio Maré Alta", nota: "O Aurora joga a segunda partida em dois dias.", placar: [2, 3] },
  { id: "d1-3", emDias: 1, hora: "20:00", duracaoMin: 130, modalidade: "Basquete", competicao: "Circuito Garrafão", casa: cobre, fora: falcoes, local: "Ginásio do Vale", nota: "Reencontro das finalistas do ano anterior.", placar: [79, 84] },
  { id: "d2-1", emDias: 2, hora: "19:30", duracaoMin: 115, modalidade: "Futebol", competicao: "Copa Pulso", casa: cais, fora: norte, local: "Estádio do Cais", nota: "Última chance de classificação para o Estrela.", placar: [1, 0] },
  { id: "d2-2", emDias: 2, hora: "21:30", duracaoMin: 115, modalidade: "Futebol", competicao: "Copa Pulso", casa: ferro, fora: capital, local: "Estádio dos Trilhos", nota: "Jogo de volta do clássico.", placar: [0, 2] },
  { id: "d3-1", emDias: 3, hora: "20:00", duracaoMin: 130, modalidade: "Basquete", competicao: "Circuito Garrafão", casa: titas, fora: cobre, local: "Arena Planalto", nota: "Duelo dos dois ataques mais rápidos do circuito.", placar: [91, 90] },
  { id: "d4-1", emDias: 4, hora: "19:00", duracaoMin: 130, modalidade: "Vôlei", competicao: "Liga da Rede", casa: pedra, fora: mare, local: "Ginásio Pedra Branca", nota: "Jogo que fecha a primeira fase.", placar: [3, 0] },
  { id: "d4-2", emDias: 4, hora: "21:00", duracaoMin: 115, modalidade: "Futebol", competicao: "Liga do Interior", casa: serrano, fora: capital, local: "Estádio da Colina", nota: "Os dois líderes frente a frente.", placar: [1, 1] },
  { id: "d5-1", emDias: 5, hora: "17:00", duracaoMin: 115, modalidade: "Futebol", competicao: "Liga do Interior", casa: norte, fora: ferro, local: "Arena Vila Norte", nota: "Portões abertos para escolinhas da região.", placar: [3, 1] },
  { id: "d6-1", emDias: 6, hora: "16:00", duracaoMin: 115, modalidade: "Futebol", competicao: "Copa Pulso", casa: litoral, fora: cais, local: "Estádio da Barra", nota: "Rodada que define os classificados.", placar: [2, 0] },
  { id: "d6-2", emDias: 6, hora: "19:00", duracaoMin: 130, modalidade: "Basquete", competicao: "Circuito Garrafão", casa: falcoes, fora: cobre, local: "Ginásio da Ilha", nota: "Ingressos e transmissão na mesma noite.", placar: [77, 70] },
];
