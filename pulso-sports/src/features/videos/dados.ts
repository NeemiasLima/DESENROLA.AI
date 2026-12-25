import type { Video } from "./tipos";

export const videos: Video[] = [
  { id: "o-tunel", titulo: "O túnel: trinta passos até o barulho", tipo: "Especial", sinopse: "O que passa pela cabeça de quem espera para entrar em campo. Um filme curto, quase sem palavras.", imagem: "/imagens/videos/tunel.webp", alt: "Jogadores em silhueta no túnel de acesso ao gramado", profissional: "raul" },
  { id: "sala-de-corte", titulo: "Por dentro da sala de corte", tipo: "Reportagem", sinopse: "Doze telas, uma diretora e a decisão de qual imagem o Brasil vai ver.", imagem: "/imagens/videos/corte.webp", alt: "Parede de monitores em uma sala de controle de transmissão", profissional: "dandara" },
  { id: "o-lance-parado", titulo: "O lance parado", tipo: "Análise", sinopse: "Caio Ferrante congela a jogada e mostra o passe que ninguém deu.", imagem: "/imagens/videos/analise.webp", alt: "Prancheta tática iluminada sobre uma mesa escura", profissional: "caio" },
  { id: "cadeira-vazia", titulo: "A cadeira vazia", tipo: "Entrevista", sinopse: "Série de conversas com quem parou de competir e precisou descobrir o que fazer na segunda-feira.", imagem: "/imagens/videos/entrevista.webp", alt: "Duas cadeiras sob um foco de luz em um ginásio escuro", profissional: "lia" },
];
