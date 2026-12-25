import type { Grade } from "./tipos";

/** Grade fictícia. Cobre as 24 horas para sempre haver um programa no ar. */
export const grade: Grade = {
  semana: [
    { inicio: "00:00", fim: "06:30", nome: "Madrugada Pulso", descricao: "Reprises dos programas do dia.", tipo: "Reprise" },
    { inicio: "06:30", fim: "09:00", nome: "Primeiro Pulso", descricao: "Noticiário da manhã.", apresentador: "dandara", tipo: "Ao vivo" },
    { inicio: "09:00", fim: "11:00", nome: "Paddock", descricao: "Fórmula 1 e automobilismo.", apresentador: "yumi", tipo: "Gravado" },
    { inicio: "11:00", fim: "13:00", nome: "Fora do Eixo", descricao: "Vôlei, surfe, tênis e esportes olímpicos.", apresentador: "lia", tipo: "Ao vivo" },
    { inicio: "13:00", fim: "15:00", nome: "Prancheta", descricao: "Análise tática da rodada.", apresentador: "caio", tipo: "Ao vivo" },
    { inicio: "15:00", fim: "18:00", nome: "Arquibancada", descricao: "Debate com participação do público.", apresentador: "otavio", tipo: "Ao vivo" },
    { inicio: "18:00", fim: "19:00", nome: "Boletim Pulso", descricao: "Resumo do dia.", apresentador: "lia", tipo: "Ao vivo" },
    { inicio: "19:00", fim: "22:00", nome: "Pulso Ao Vivo", descricao: "Transmissões e pré-jogo.", apresentador: "otavio", tipo: "Ao vivo" },
    { inicio: "22:00", fim: "24:00", nome: "Último Apito", descricao: "Mesa-redonda pós-jogo.", apresentador: "raul", tipo: "Ao vivo" },
  ],
  fimDeSemana: [
    { inicio: "00:00", fim: "08:00", nome: "Madrugada Pulso", descricao: "Reprises da semana.", tipo: "Reprise" },
    { inicio: "08:00", fim: "10:00", nome: "Fora do Eixo", descricao: "Edição de fim de semana.", apresentador: "lia", tipo: "Gravado" },
    { inicio: "10:00", fim: "12:00", nome: "Paddock", descricao: "Treinos e corridas do fim de semana.", apresentador: "yumi", tipo: "Ao vivo" },
    { inicio: "12:00", fim: "14:00", nome: "Caderno de Campo", descricao: "Documentário semanal com Raul Montenegro.", apresentador: "raul", tipo: "Especial" },
    { inicio: "14:00", fim: "19:00", nome: "Pulso Ao Vivo", descricao: "Transmissões da tarde.", apresentador: "otavio", tipo: "Ao vivo" },
    { inicio: "19:00", fim: "21:00", nome: "Prancheta", descricao: "Análise tática da rodada.", apresentador: "caio", tipo: "Ao vivo" },
    { inicio: "21:00", fim: "24:00", nome: "Último Apito", descricao: "Mesa-redonda da rodada.", apresentador: "dandara", tipo: "Ao vivo" },
  ],
};
