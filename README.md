# DTECH — Sistema de Gestão

Sistema interno da **DTECH Soluções em Tecnologia** (Curitiba) para cadastro de clientes PJ/PF e gestão de chamados técnicos / orçamentos.

**Stack:** Next.js 15 (App Router) · React 19 · TypeScript · Tailwind · Supabase (Auth + Postgres) · Deploy Vercel

Responsivo mobile-first — funciona bem em celular, tablet e desktop.

---

## Setup local

### 1. Criar projeto no Supabase
1. Acesse [supabase.com](https://supabase.com) e crie um novo projeto.
2. Abra **SQL Editor** e cole o conteúdo de [supabase/migrations/0001_initial_schema.sql](supabase/migrations/0001_initial_schema.sql). Execute.
3. Em **Project Settings → API**, copie:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### 2. Configurar autenticação (Supabase)
- **Authentication → Providers**: deixe **Email** habilitado.
- **Authentication → Email Templates**: (opcional) ajuste os emails de confirmação.
- Se quiser desabilitar confirmação por email durante testes: **Authentication → Settings → Email Auth → Confirm email: OFF**.

### 3. Variáveis de ambiente
Copie `.env.local.example` para `.env.local` e preencha:

```bash
cp .env.local.example .env.local
```

### 4. Instalar e rodar
```bash
npm install
npm run dev
```

Abra http://localhost:3000.

Crie uma conta pela tela de login → acesse o dashboard.

### 5. Tornar seu usuário Admin (opcional)
Por padrão todo novo usuário entra como **Atendente**. Para elevar a Admin, rode no SQL Editor do Supabase:

```sql
update public.profiles set cargo = 'Admin' where id = (select id from auth.users where email = 'seu@email.com');
```

---

## Deploy na Vercel

1. Push do repositório para GitHub.
2. No [vercel.com](https://vercel.com), **Add New Project** → importar o repo.
3. Em **Environment Variables**, adicionar:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Deploy. A Vercel detecta Next.js automaticamente.
5. Ajuste o domínio em **Supabase → Authentication → URL Configuration → Site URL** para a URL final de produção.

---

## Estrutura do projeto

```
app/
  login/                     → tela de login/signup
  (app)/
    layout.tsx               → layout autenticado com sidebar/topbar
    dashboard/               → home com métricas
    clientes/
      page.tsx               → listagem + filtros (bairro, segmento, busca)
      novo/page.tsx          → cadastro
      [id]/page.tsx          → edição + histórico de chamados
    chamados/
      page.tsx               → listagem + filtro por status
      novo/page.tsx          → abertura de chamado
      [id]/page.tsx          → edição
components/
  ui/                        → Button, Input, Select, Card, Badge
  nav.tsx                    → navegação responsiva
  cliente-form.tsx           → form reutilizável de cliente
  chamado-form.tsx           → form reutilizável de chamado
lib/
  supabase/                  → client/server/middleware helpers
  utils.ts                   → cn, formatCurrency, formatDate
supabase/
  migrations/0001_initial_schema.sql
middleware.ts                → protege rotas autenticadas
```

---

## Módulos

### Clientes (PJ e PF)
- Número verificador gerado automaticamente (`DT-XXXXXX`)
- Dados: nome, CNPJ/CPF, IE, contrato social, proprietário, sócios
- Endereço: CEP, logradouro, número, complemento, bairro, cidade/UF, URL Google Maps (sugestão automática)
- Contato: telefone, email, cargo, setor
- Classificação por **bairro** (Jardim das Américas, Uberaba, Guabirotuba, Hauer, Prado Velho, Cajuru, Jardim Botânico, Cristo Rei) e **segmento** (23 opções pré-cadastradas)

### Chamados / Orçamentos
- Numeração sequencial (#1, #2…)
- Tipo de serviço: Hardware, Redes, Infraestrutura, Impressoras, Internet, Instalação de SO, Treinamento, Consultoria, Visita Técnica, Orçamento, Vendas
- Status: Aberto, Em atendimento, Realizado, Pendente (com motivo)
- Atendente e Técnico (selecionados entre os usuários do sistema)
- Pagamento: Pago / Pendente / Parcial (com motivo), formas: Boleto, Dinheiro, Pix, Cartão, Depósito, Transferência, Permuta
- Valor em R$

### Usuários
- Cargos: Admin, Atendente, Técnico (define quem aparece nos dropdowns de chamado)

---

## Próximos passos sugeridos

- Importação em massa de clientes via CSV
- Exportação de chamados para PDF (orçamento formal)
- Anexar arquivos aos chamados (Supabase Storage)
- Envio automático de email/WhatsApp na mudança de status
- Dashboard com gráficos (receita por mês, top segmentos, etc.)
- Relatórios filtrados por período, técnico ou bairro
