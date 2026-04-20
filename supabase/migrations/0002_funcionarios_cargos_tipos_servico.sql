-- Adiciona cadastros gerenciáveis: cargos, tipos_servico, funcionarios
-- Adapta chamados e profiles para usar FKs no lugar de enums / listas hardcoded

-- =========================
-- 1. Cargos (substitui enum cargo_usuario)
-- =========================
create table public.cargos (
  id serial primary key,
  nome text unique not null,
  descricao text,
  ativo boolean not null default true,
  created_at timestamptz not null default now()
);

insert into public.cargos (nome, descricao) values
  ('Admin', 'Acesso total ao sistema'),
  ('Atendente', 'Registra clientes e abre chamados'),
  ('Técnico', 'Executa serviços em chamados');

alter table public.cargos enable row level security;
create policy "cargos_all_auth" on public.cargos
  for all using (auth.role() = 'authenticated');

-- =========================
-- 2. Tipos de serviço
-- =========================
create table public.tipos_servico (
  id serial primary key,
  nome text unique not null,
  descricao text,
  ativo boolean not null default true,
  created_at timestamptz not null default now()
);

insert into public.tipos_servico (nome) values
  ('Hardware - Computador'),
  ('Hardware - Notebook'),
  ('Hardware - Servidor'),
  ('Hardware - Impressora'),
  ('Redes / Infraestrutura'),
  ('Internet'),
  ('Instalação de Sistema Operacional'),
  ('Instalação de Software'),
  ('Treinamento'),
  ('Consultoria'),
  ('Visita Técnica'),
  ('Orçamento'),
  ('Vendas'),
  ('Outros');

alter table public.tipos_servico enable row level security;
create policy "tipos_servico_all_auth" on public.tipos_servico
  for all using (auth.role() = 'authenticated');

-- =========================
-- 3. Funcionários (independente do auth; login é opcional)
-- =========================
create table public.funcionarios (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  email text,
  telefone text,
  cpf text,
  cargo_id int references public.cargos(id),
  auth_user_id uuid references auth.users(id) on delete set null,
  data_admissao date,
  ativo boolean not null default true,
  observacoes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index funcionarios_cargo_idx on public.funcionarios(cargo_id);
create index funcionarios_ativo_idx on public.funcionarios(ativo);

create trigger funcionarios_updated_at before update on public.funcionarios
  for each row execute function public.set_updated_at();

alter table public.funcionarios enable row level security;
create policy "funcionarios_all_auth" on public.funcionarios
  for all using (auth.role() = 'authenticated');

-- =========================
-- 4. Chamados: trocar FKs de atendente/técnico para funcionarios + adicionar tipo_servico_id
-- =========================
alter table public.chamados drop constraint if exists chamados_atendente_id_fkey;
alter table public.chamados drop constraint if exists chamados_tecnico_id_fkey;
alter table public.chamados drop column if exists atendente_id;
alter table public.chamados drop column if exists tecnico_id;
alter table public.chamados add column atendente_id uuid references public.funcionarios(id);
alter table public.chamados add column tecnico_id uuid references public.funcionarios(id);
alter table public.chamados add column tipo_servico_id int references public.tipos_servico(id);

-- o campo tipo_servico (texto) é mantido por retrocompatibilidade mas pode ser
-- populado a partir de tipo_servico_id via view/trigger futuramente

-- =========================
-- 5. Profiles: remover coluna cargo (enum) — cargo agora vive em funcionarios
-- =========================
alter table public.profiles drop column if exists cargo;
alter table public.profiles drop column if exists ativo;

-- =========================
-- 6. Atualizar handle_new_user: cria profile + funcionário (cargo default Atendente)
-- =========================
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
declare
  cargo_default int;
  nome_user text;
begin
  nome_user := coalesce(new.raw_user_meta_data->>'nome', new.email);

  insert into public.profiles (id, nome) values (new.id, nome_user);

  select id into cargo_default from public.cargos where nome = 'Atendente' limit 1;

  insert into public.funcionarios (nome, email, cargo_id, auth_user_id)
  values (nome_user, new.email, cargo_default, new.id);

  return new;
end; $$;

-- =========================
-- 7. (Opcional) dropar o enum cargo_usuario se não estiver em uso
-- =========================
drop type if exists cargo_usuario;
