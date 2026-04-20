-- Permite gestão completa de bairros e segmentos + fallback em texto livre no cliente

-- 1. Texto livre para segmento (espelha bairro_texto)
alter table public.clientes add column if not exists segmento_texto text;

-- 2. Campos de gestão nas tabelas de apoio (para alinhar com SimpleCrud)
alter table public.bairros add column if not exists descricao text;
alter table public.bairros add column if not exists ativo boolean not null default true;

alter table public.segmentos add column if not exists descricao text;
alter table public.segmentos add column if not exists ativo boolean not null default true;
