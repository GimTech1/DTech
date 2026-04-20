-- DTECH Soluções em Tecnologia — schema inicial
-- Executar no SQL Editor do Supabase

-- =========================
-- Enums / tipos auxiliares
-- =========================
create type tipo_pessoa as enum ('PJ', 'PF');
create type status_chamado as enum ('Aberto', 'Em atendimento', 'Realizado', 'Pendente');
create type situacao_pagamento as enum ('Pago', 'Pendente', 'Parcial');
create type forma_pagamento as enum ('Boleto', 'Dinheiro', 'Pix', 'Cartão', 'Depósito', 'Transferência', 'Permuta');
create type cargo_usuario as enum ('Admin', 'Atendente', 'Técnico');

-- =========================
-- Profiles (espelho de auth.users)
-- =========================
create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  nome text not null,
  cargo cargo_usuario not null default 'Atendente',
  telefone text,
  ativo boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "profiles_select_auth" on public.profiles
  for select using (auth.role() = 'authenticated');
create policy "profiles_update_self" on public.profiles
  for update using (auth.uid() = id);

-- Trigger para criar profile ao cadastrar usuário
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (id, nome, cargo)
  values (new.id, coalesce(new.raw_user_meta_data->>'nome', new.email), 'Atendente');
  return new;
end; $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- =========================
-- Bairros e Segmentos
-- =========================
create table public.bairros (
  id serial primary key,
  nome text unique not null
);

create table public.segmentos (
  id serial primary key,
  nome text unique not null
);

insert into public.bairros (nome) values
  ('Jardim das Américas'), ('Uberaba'), ('Guabirotuba'), ('Hauer'),
  ('Prado Velho'), ('Cajuru'), ('Jardim Botânico'), ('Cristo Rei');

insert into public.segmentos (nome) values
  ('Imobiliárias'), ('Construtoras'), ('Panificadoras'), ('Lojas em geral'),
  ('Distribuidoras'), ('Shopping'), ('Centros comerciais'), ('Oficinas'),
  ('Autopeças'), ('Restaurantes'), ('Lanchonetes'), ('Bares'),
  ('Farmácias'), ('Materiais de construção'), ('Clínicas em geral'),
  ('Pet shop'), ('Empresas particulares / Escritórios'), ('Lojas de automóveis'),
  ('Mercados'), ('Academias'), ('Postos de gasolina'),
  ('Contabilidade'), ('Advocacia');

-- =========================
-- Clientes
-- =========================
create table public.clientes (
  id uuid primary key default gen_random_uuid(),
  numero_verificador text unique not null
    default ('DT-' || lpad((floor(random() * 1000000))::text, 6, '0')),
  tipo_pessoa tipo_pessoa not null default 'PJ',
  nome text not null,
  cnpj_cpf text,
  inscricao_estadual text,
  num_contrato_social text,
  proprietario text,
  socios text,
  -- endereço
  cep text,
  logradouro text,
  numero text,
  complemento text,
  bairro_id int references public.bairros(id),
  bairro_texto text,
  cidade text default 'Curitiba',
  estado text default 'PR',
  google_maps_url text,
  -- contato
  telefone text,
  email text,
  outros_contatos text,
  nome_contato text,
  cargo_contato text,
  setor_contato text,
  -- classificação
  segmento_id int references public.segmentos(id),
  observacoes text,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index clientes_bairro_idx on public.clientes(bairro_id);
create index clientes_segmento_idx on public.clientes(segmento_id);
create index clientes_nome_idx on public.clientes(nome);

alter table public.clientes enable row level security;
create policy "clientes_all_auth" on public.clientes
  for all using (auth.role() = 'authenticated');

-- =========================
-- Chamados
-- =========================
create table public.chamados (
  id uuid primary key default gen_random_uuid(),
  numero int generated always as identity,
  cliente_id uuid not null references public.clientes(id) on delete restrict,
  tipo_servico text not null,
  descricao text,
  status status_chamado not null default 'Aberto',
  motivo_pendencia text,
  atendente_id uuid references public.profiles(id),
  tecnico_id uuid references public.profiles(id),
  -- pagamento
  situacao_pagamento situacao_pagamento default 'Pendente',
  motivo_pagamento text,
  forma_pagamento forma_pagamento,
  valor numeric(10,2),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  realizado_em timestamptz
);

create index chamados_cliente_idx on public.chamados(cliente_id);
create index chamados_status_idx on public.chamados(status);
create index chamados_tecnico_idx on public.chamados(tecnico_id);

alter table public.chamados enable row level security;
create policy "chamados_all_auth" on public.chamados
  for all using (auth.role() = 'authenticated');

-- =========================
-- Trigger updated_at
-- =========================
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end; $$;

create trigger clientes_updated_at before update on public.clientes
  for each row execute function public.set_updated_at();
create trigger chamados_updated_at before update on public.chamados
  for each row execute function public.set_updated_at();
