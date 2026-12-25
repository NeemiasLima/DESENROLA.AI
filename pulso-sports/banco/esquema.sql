-- Banco da Pulso Sports. Funciona em Supabase ou em qualquer Postgres 13+.
-- Pode rodar mais de uma vez: nada é apagado.

create table if not exists usuarios (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  email text not null unique check (email = lower(email)),
  senha_hash text not null,
  papel text not null default 'editor' check (papel in ('admin', 'editor')),
  ativo boolean not null default true,
  criado_em timestamptz not null default now()
);

create table if not exists sessoes (
  token_hash text primary key,
  usuario_id uuid not null references usuarios on delete cascade,
  expira_em timestamptz not null
);

-- Controle de abuso do login e do formulário de contato.
create table if not exists tentativas (
  chave text not null,
  em timestamptz not null default now()
);
create index if not exists tentativas_chave on tentativas (chave, em);

create table if not exists categorias (
  id serial primary key,
  nome text not null unique,
  ordem int not null default 0
);

create table if not exists profissionais (
  id text primary key,
  nome text not null,
  cargo text not null,
  area text not null,
  especialidade text not null,
  bio text not null,
  programa text not null default '',
  imagem text not null,
  ordem int not null default 0
);

create table if not exists competicoes (
  id text primary key,
  nome text not null unique,
  modalidade text not null,
  abrangencia text not null check (abrangencia in ('Nacional', 'Internacional')),
  resumo text not null,
  sobre text not null default '',
  imagem text not null,
  alt text not null,
  tabela_titulo text,
  linhas text not null default '',
  zonas text not null default '',
  artilharia text not null default '',
  atualizada date,
  fonte_nome text,
  fonte_url text,
  ordem int not null default 0
);

-- Bancos criados antes da classificação completa.
alter table competicoes add column if not exists zonas text not null default '';
alter table competicoes add column if not exists artilharia_titulo text;
alter table competicoes add column if not exists artilharia_medida text;

create table if not exists noticias (
  id serial primary key,
  slug text not null unique,
  titulo text not null,
  linha_fina text not null,
  categoria text not null references categorias (nome) on update cascade on delete restrict,
  competicao text references competicoes on update cascade on delete set null,
  data date not null,
  imagem text not null,
  alt text not null,
  credito_texto text not null default '',
  credito_url text not null default '',
  corpo text not null,
  fontes text not null default '',
  destaque smallint check (destaque between 1 and 3),
  publicado boolean not null default false,
  atualizado_em timestamptz not null default now()
);
create index if not exists noticias_data on noticias (publicado, data desc);

create table if not exists jogos (
  id serial primary key,
  chave text not null unique default gen_random_uuid()::text,
  competicao text not null,
  rodada int,
  inicio timestamptz not null,
  casa text not null,
  fora text not null,
  local text,
  transmissao text,
  destaque text,
  selo text,
  placar_casa int check (placar_casa >= 0),
  placar_fora int check (placar_fora >= 0)
);
alter table jogos add column if not exists a_definir boolean not null default false;
alter table jogos add column if not exists ate date;
create index if not exists jogos_inicio on jogos (inicio);

create table if not exists programas (
  id serial primary key,
  nome text not null,
  descricao text not null,
  dias text not null check (dias in ('semana', 'fim de semana')),
  inicio text not null,
  fim text not null,
  apresentador text references profissionais on update cascade on delete set null,
  tipo text not null
);

create table if not exists videos (
  id serial primary key,
  titulo text not null,
  tipo text not null,
  sinopse text not null,
  imagem text not null,
  alt text not null,
  url text not null,
  data date not null,
  publicado boolean not null default false
);

create table if not exists mensagens (
  id serial primary key,
  nome text not null,
  email text not null,
  assunto text not null,
  mensagem text not null,
  lida boolean not null default false,
  criado_em timestamptz not null default now()
);

create table if not exists arquivos (
  id uuid primary key default gen_random_uuid(),
  tipo text not null,
  dados bytea not null,
  criado_em timestamptz not null default now()
);

-- No Supabase, tabelas do schema public ficam visíveis pela API. Com RLS ligado
-- e nenhuma política, só o servidor do site (dono das tabelas) lê e escreve.
do $$
declare t text;
begin
  foreach t in array array['usuarios','sessoes','tentativas','categorias','profissionais','competicoes',
                           'noticias','jogos','programas','videos','mensagens','arquivos'] loop
    execute format('alter table %I enable row level security', t);
  end loop;
end $$;
