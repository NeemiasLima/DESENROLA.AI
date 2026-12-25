import type { Grade } from "./tipos";

/** Grade fictícia. Cobre as 24 horas para sempre haver um programa no ar. */
export const grade: Grade = {
  semana: [
    { inicio: "00:00", fim: "06:30", nome: "Madrugada Pulso", descricao: "Os programas do dia, de novo, para quem trabalha enquanto a cidade dorme.", tipo: "Reprise" },
    { inicio: "06:30", fim: "09:00", nome: "Primeiro Pulso", descricao: "O que aconteceu ontem, o que importa hoje e a pergunta que ninguém fez.", apresentador: "dandara", tipo: "Ao vivo" },
    { inicio: "09:00", fim: "11:00", nome: "Paddock", descricao: "Automobilismo por dentro: estratégia, engenharia e a semana das equipes.", apresentador: "yumi", tipo: "Gravado" },
    { inicio: "11:00", fim: "13:00", nome: "Fora do Eixo", descricao: "Vôlei, surfe, atletismo e tudo o que não cabe em noventa minutos.", apresentador: "lia", tipo: "Ao vivo" },
    { inicio: "13:00", fim: "15:00", nome: "Prancheta", descricao: "Três lances, uma lousa e a explicação que faltou na transmissão.", apresentador: "caio", tipo: "Ao vivo" },
    { inicio: "15:00", fim: "18:00", nome: "Arquibancada", descricao: "Debate com a audiência no comando da pauta.", apresentador: "otavio", tipo: "Ao vivo" },
    { inicio: "18:00", fim: "19:00", nome: "Boletim Pulso", descricao: "O esporte do dia em sessenta minutos, direto da redação.", apresentador: "lia", tipo: "Ao vivo" },
    { inicio: "19:00", fim: "22:00", nome: "Pulso Ao Vivo", descricao: "A faixa das transmissões, com narração e comentários da casa.", apresentador: "otavio", tipo: "Ao vivo" },
    { inicio: "22:00", fim: "24:00", nome: "Último Apito", descricao: "A conversa de depois do jogo, sem pressa e com memória.", apresentador: "raul", tipo: "Ao vivo" },
  ],
  fimDeSemana: [
    { inicio: "00:00", fim: "08:00", nome: "Madrugada Pulso", descricao: "O melhor da semana, em sequência.", tipo: "Reprise" },
    { inicio: "08:00", fim: "10:00", nome: "Fora do Eixo", descricao: "Edição de fim de semana, gravada onde o esporte acontece.", apresentador: "lia", tipo: "Gravado" },
    { inicio: "10:00", fim: "12:00", nome: "Paddock", descricao: "Classificação, corrida e tudo o que o rádio das equipes deixou escapar.", apresentador: "yumi", tipo: "Ao vivo" },
    { inicio: "12:00", fim: "14:00", nome: "Caderno de Campo", descricao: "Documentário: histórias guardadas nos cadernos de Raul Montenegro.", apresentador: "raul", tipo: "Especial" },
    { inicio: "14:00", fim: "19:00", nome: "Pulso Ao Vivo", descricao: "A tarde inteira de transmissão, do aquecimento à entrevista.", apresentador: "otavio", tipo: "Ao vivo" },
    { inicio: "19:00", fim: "21:00", nome: "Prancheta", descricao: "A rodada explicada enquanto ela ainda está quente.", apresentador: "caio", tipo: "Ao vivo" },
    { inicio: "21:00", fim: "24:00", nome: "Último Apito", descricao: "Mesa cheia para fechar o fim de semana.", apresentador: "dandara", tipo: "Ao vivo" },
  ],
};
