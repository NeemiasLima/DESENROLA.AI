import { TIPOS_DE_VIDEO } from "@/features/videos/tipos";

export type Origem = "categorias" | "competicoes" | "nomesDeCompeticoes" | "profissionais";

export type Campo = {
  nome: string;
  rotulo: string;
  tipo: "texto" | "area" | "numero" | "data" | "instante" | "hora" | "selecao" | "booleano" | "imagem" | "url" | "slug";
  opcional?: boolean;
  ajuda?: string;
  opcoes?: readonly string[];
  origem?: Origem;
  linhas?: number;
  /** Sugestões ao digitar: os times que já têm escudo. */
  sugerirTimes?: boolean;
};

export type Recurso = {
  id: string;
  nome: string;
  singular: string;
  /** Campo que dá nome ao item na lista e nas mensagens. */
  titulo: string;
  colunas: string[];
  /** Trecho fixo de ORDER BY, nunca vindo do usuário. */
  ordem: string;
  /** "texto": o id nasce do nome e não muda; "numero": o banco gera. */
  chave: "numero" | "texto";
  campos: Campo[];
};

const LISTA = "Um item por linha, com | entre os campos.";

/** Uma definição só gera a lista, o formulário, a validação e o SQL. */
export const RECURSOS: Recurso[] = [
  {
    id: "noticias",
    nome: "Notícias",
    singular: "notícia",
    titulo: "titulo",
    colunas: ["categoria", "data", "destaque", "publicado"],
    ordem: "data desc, id desc",
    chave: "numero",
    campos: [
      { nome: "titulo", rotulo: "Título", tipo: "texto" },
      { nome: "linha_fina", rotulo: "Linha fina", tipo: "area", linhas: 2, ajuda: "A frase abaixo do título." },
      { nome: "corpo", rotulo: "Texto", tipo: "area", linhas: 14, ajuda: "Deixe uma linha em branco entre os parágrafos." },
      { nome: "categoria", rotulo: "Categoria", tipo: "selecao", origem: "categorias" },
      { nome: "competicao", rotulo: "Competição", tipo: "selecao", origem: "competicoes", opcional: true },
      { nome: "data", rotulo: "Data", tipo: "data" },
      { nome: "destaque", rotulo: "Destaque na página inicial", tipo: "selecao", opcoes: ["1", "2", "3"], opcional: true, ajuda: "1 é a manchete. O número sai da notícia que o usava antes." },
      { nome: "imagem", rotulo: "Imagem", tipo: "imagem" },
      { nome: "alt", rotulo: "Descrição da imagem", tipo: "texto", ajuda: "O que aparece na foto, para quem usa leitor de tela." },
      { nome: "credito_texto", rotulo: "Crédito da foto", tipo: "texto", opcional: true },
      { nome: "credito_url", rotulo: "Link do crédito", tipo: "url", opcional: true },
      { nome: "fontes", rotulo: "Fontes", tipo: "area", linhas: 3, opcional: true, ajuda: `${LISTA} Exemplo: ESPN | https://www.espn.com.br/...` },
      { nome: "slug", rotulo: "Endereço da página", tipo: "slug", opcional: true, ajuda: "Vazio, nasce do título." },
      { nome: "publicado", rotulo: "Publicada", tipo: "booleano" },
    ],
  },
  {
    id: "categorias",
    nome: "Categorias",
    singular: "categoria",
    titulo: "nome",
    colunas: ["ordem"],
    ordem: "ordem, nome",
    chave: "numero",
    campos: [
      { nome: "nome", rotulo: "Nome", tipo: "texto" },
      { nome: "ordem", rotulo: "Ordem no menu", tipo: "numero" },
    ],
  },
  {
    id: "jogos",
    nome: "Jogos e resultados",
    singular: "jogo",
    titulo: "casa",
    colunas: ["fora", "competicao", "inicio", "placar_casa", "placar_fora"],
    ordem: "abs(extract(epoch from inicio - now()))",
    chave: "numero",
    campos: [
      { nome: "competicao", rotulo: "Competição", tipo: "selecao", origem: "nomesDeCompeticoes" },
      { nome: "rodada", rotulo: "Rodada", tipo: "numero", opcional: true },
      { nome: "inicio", rotulo: "Data e hora (Brasília)", tipo: "instante" },
      { nome: "a_definir", rotulo: "Dia e hora ainda não confirmados", tipo: "booleano" },
      { nome: "ate", rotulo: "Último dia possível", tipo: "data", opcional: true, ajuda: "Use quando a tabela dá um intervalo, como 27 ou 28 de janeiro." },
      { nome: "casa", rotulo: "Mandante", tipo: "texto", sugerirTimes: true, ajuda: "Escolha da lista para aparecer o escudo." },
      { nome: "fora", rotulo: "Visitante", tipo: "texto", sugerirTimes: true },
      { nome: "placar_casa", rotulo: "Placar do mandante", tipo: "numero", opcional: true, ajuda: "Preencha os dois placares para encerrar o jogo." },
      { nome: "placar_fora", rotulo: "Placar do visitante", tipo: "numero", opcional: true },
      { nome: "transmissao", rotulo: "Onde assistir", tipo: "texto", opcional: true },
      { nome: "local", rotulo: "Local", tipo: "texto", opcional: true, ajuda: "Vazio, usa o estádio do mandante." },
      { nome: "selo", rotulo: "Selo", tipo: "texto", opcional: true, ajuda: "Curto, como Dérbi ou Final." },
      { nome: "destaque", rotulo: "Por que ver", tipo: "area", linhas: 2, opcional: true },
    ],
  },
  {
    id: "competicoes",
    nome: "Competições",
    singular: "competição",
    titulo: "nome",
    colunas: ["modalidade", "abrangencia", "atualizada"],
    ordem: "ordem, nome",
    chave: "texto",
    campos: [
      { nome: "nome", rotulo: "Nome", tipo: "texto", ajuda: "Os jogos são ligados por este nome." },
      { nome: "modalidade", rotulo: "Modalidade", tipo: "texto" },
      { nome: "abrangencia", rotulo: "Abrangência", tipo: "selecao", opcoes: ["Nacional", "Internacional"] },
      { nome: "resumo", rotulo: "Resumo", tipo: "area", linhas: 2 },
      { nome: "sobre", rotulo: "Como funciona", tipo: "area", linhas: 4, opcional: true },
      { nome: "tabela_titulo", rotulo: "Título da classificação", tipo: "texto", opcional: true },
      { nome: "linhas", rotulo: "Classificação", tipo: "area", linhas: 14, opcional: true, ajuda: "Uma linha por time, na ordem, com | entre os campos. A linha que começa com # dá nome às colunas: # Time | Pts | J. Para dividir em grupos, comece com ##: ## Grupo A." },
      { nome: "zonas", rotulo: "Zonas da classificação", tipo: "area", linhas: 4, opcional: true, ajuda: "Uma por linha, com as posições na frente. Exemplo: 1-4 Libertadores, e na linha de baixo 17-20 Rebaixamento." },
      { nome: "artilharia", rotulo: "Artilharia", tipo: "area", linhas: 6, opcional: true, ajuda: `${LISTA} Exemplo: Erling Haaland | Manchester City | 15 | haaland.webp (a foto é opcional)` },
      { nome: "artilharia_titulo", rotulo: "Título da artilharia", tipo: "texto", opcional: true, ajuda: "Em branco, aparece Artilharia. Exemplo: Cestinhas" },
      { nome: "artilharia_medida", rotulo: "O que o número conta", tipo: "texto", opcional: true, ajuda: "Em branco, aparece gols. Exemplo: pontos por jogo" },
      { nome: "atualizada", rotulo: "Atualizada em", tipo: "data", opcional: true },
      { nome: "fonte_nome", rotulo: "Fonte", tipo: "texto", opcional: true },
      { nome: "fonte_url", rotulo: "Link da fonte", tipo: "url", opcional: true },
      { nome: "imagem", rotulo: "Imagem", tipo: "imagem" },
      { nome: "alt", rotulo: "Descrição da imagem", tipo: "texto" },
      { nome: "ordem", rotulo: "Ordem", tipo: "numero" },
    ],
  },
  {
    id: "programas",
    nome: "Programação",
    singular: "programa",
    titulo: "nome",
    colunas: ["dias", "inicio", "fim", "tipo"],
    ordem: "dias desc, inicio",
    chave: "numero",
    campos: [
      { nome: "nome", rotulo: "Nome", tipo: "texto" },
      { nome: "descricao", rotulo: "Descrição", tipo: "area", linhas: 2 },
      { nome: "dias", rotulo: "Dias", tipo: "selecao", opcoes: ["semana", "fim de semana"] },
      { nome: "inicio", rotulo: "Início", tipo: "hora" },
      { nome: "fim", rotulo: "Fim", tipo: "hora", ajuda: "Use 24:00 para meia-noite." },
      { nome: "apresentador", rotulo: "Apresentador", tipo: "selecao", origem: "profissionais", opcional: true },
      { nome: "tipo", rotulo: "Tipo", tipo: "selecao", opcoes: ["Ao vivo", "Gravado", "Especial", "Reprise"] },
    ],
  },
  {
    id: "profissionais",
    nome: "Equipe",
    singular: "profissional",
    titulo: "nome",
    colunas: ["cargo", "area", "ordem"],
    ordem: "ordem, nome",
    chave: "texto",
    campos: [
      { nome: "nome", rotulo: "Nome", tipo: "texto" },
      { nome: "cargo", rotulo: "Cargo", tipo: "texto" },
      { nome: "area", rotulo: "Área", tipo: "selecao", opcoes: ["Apresentação", "Narração", "Comentário", "Reportagem", "Jornalismo", "Correspondência"] },
      { nome: "especialidade", rotulo: "Especialidade", tipo: "texto" },
      { nome: "bio", rotulo: "Biografia", tipo: "area", linhas: 4 },
      { nome: "programa", rotulo: "Programa", tipo: "texto", opcional: true },
      { nome: "imagem", rotulo: "Foto", tipo: "imagem", ajuda: "Retrato com fundo transparente fica melhor." },
      { nome: "ordem", rotulo: "Ordem", tipo: "numero" },
    ],
  },
  {
    id: "videos",
    nome: "Vídeos",
    singular: "vídeo",
    titulo: "titulo",
    colunas: ["tipo", "data", "publicado"],
    ordem: "data desc, id desc",
    chave: "numero",
    campos: [
      { nome: "titulo", rotulo: "Título", tipo: "texto" },
      { nome: "tipo", rotulo: "Tipo", tipo: "selecao", opcoes: TIPOS_DE_VIDEO },
      { nome: "sinopse", rotulo: "Sinopse", tipo: "area", linhas: 3 },
      { nome: "url", rotulo: "Endereço do vídeo", tipo: "url", ajuda: "YouTube e Vimeo tocam no site. Outros abrem na página de origem." },
      { nome: "data", rotulo: "Data", tipo: "data" },
      { nome: "imagem", rotulo: "Imagem de capa", tipo: "imagem" },
      { nome: "alt", rotulo: "Descrição da imagem", tipo: "texto" },
      { nome: "publicado", rotulo: "Publicado", tipo: "booleano" },
    ],
  },
];

export const acharRecurso = (id: string) => RECURSOS.find((r) => r.id === id);
