-- Migration inicial: Orçamento Pessoal (Next.js + Supabase)
-- Tabelas, índices, políticas RLS e trigger de onboarding para novos usuários.

-- 1. Perfis de usuário
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  avatar_url text,
  created_at timestamptz not null default now()
);

-- 2. Contas / Carteiras
create table if not exists public.accounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  type text not null check (type in ('corrente', 'poupanca', 'cartao', 'dinheiro', 'investimento')),
  initial_balance numeric(12, 2) not null default 0,
  color text not null default '#0f766e',
  created_at timestamptz not null default now()
);

-- 3. Categorias (receitas e despesas)
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  type text not null check (type in ('receita', 'despesa')),
  color text not null default '#64748b',
  icon text not null default 'tag',
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  unique (user_id, name, type)
);

-- 4. Transações financeiras
create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  account_id uuid not null references public.accounts(id) on delete restrict,
  category_id uuid not null references public.categories(id) on delete restrict,
  description text not null,
  amount numeric(12, 2) not null check (amount > 0),
  type text not null check (type in ('receita', 'despesa')),
  date date not null,
  notes text,
  created_at timestamptz not null default now()
);

-- 5. Orçamentos mensais por categoria de despesa
create table if not exists public.budgets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category_id uuid not null references public.categories(id) on delete cascade,
  month integer not null check (month between 1 and 12),
  year integer not null check (year between 2000 and 2100),
  limit_amount numeric(12, 2) not null check (limit_amount > 0),
  created_at timestamptz not null default now(),
  unique (user_id, category_id, month, year)
);

-- Índices para consultas por usuário e intervalo de datas
create index if not exists idx_accounts_user_id on public.accounts (user_id);
create index if not exists idx_categories_user_id_type on public.categories (user_id, type);
create index if not exists idx_transactions_user_date on public.transactions (user_id, date desc);
create index if not exists idx_transactions_user_cat_date on public.transactions (user_id, category_id, date);
create index if not exists idx_transactions_user_account on public.transactions (user_id, account_id);
create index if not exists idx_budgets_user_year_month on public.budgets (user_id, year, month);

-- Habilitar Row Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.accounts enable row level security;
alter table public.categories enable row level security;
alter table public.transactions enable row level security;
alter table public.budgets enable row level security;

-- Políticas RLS: profiles
create policy "Perfis visíveis apenas pelo próprio usuário"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Usuário pode inserir seu próprio perfil"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "Usuário pode atualizar seu próprio perfil"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Políticas RLS: accounts
create policy "Contas visíveis apenas pelo próprio usuário"
  on public.accounts for select
  using (auth.uid() = user_id);

create policy "Usuário pode criar suas próprias contas"
  on public.accounts for insert
  with check (auth.uid() = user_id);

create policy "Usuário pode atualizar suas próprias contas"
  on public.accounts for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Usuário pode excluir suas próprias contas"
  on public.accounts for delete
  using (auth.uid() = user_id);

-- Políticas RLS: categories
create policy "Categorias visíveis apenas pelo próprio usuário"
  on public.categories for select
  using (auth.uid() = user_id);

create policy "Usuário pode criar suas próprias categorias"
  on public.categories for insert
  with check (auth.uid() = user_id);

create policy "Usuário pode atualizar suas próprias categorias"
  on public.categories for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Usuário pode excluir suas próprias categorias"
  on public.categories for delete
  using (auth.uid() = user_id);

-- Políticas RLS: transactions
create policy "Transações visíveis apenas pelo próprio usuário"
  on public.transactions for select
  using (auth.uid() = user_id);

create policy "Usuário pode criar suas próprias transações"
  on public.transactions for insert
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.accounts a
      where a.id = account_id and a.user_id = auth.uid()
    )
    and exists (
      select 1 from public.categories c
      where c.id = category_id and c.user_id = auth.uid()
    )
  );

create policy "Usuário pode atualizar suas próprias transações"
  on public.transactions for update
  using (auth.uid() = user_id)
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.accounts a
      where a.id = account_id and a.user_id = auth.uid()
    )
    and exists (
      select 1 from public.categories c
      where c.id = category_id and c.user_id = auth.uid()
    )
  );

create policy "Usuário pode excluir suas próprias transações"
  on public.transactions for delete
  using (auth.uid() = user_id);

-- Políticas RLS: budgets
create policy "Orçamentos visíveis apenas pelo próprio usuário"
  on public.budgets for select
  using (auth.uid() = user_id);

create policy "Usuário pode criar seus próprios orçamentos"
  on public.budgets for insert
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.categories c
      where c.id = category_id and c.user_id = auth.uid() and c.type = 'despesa'
    )
  );

create policy "Usuário pode atualizar seus próprios orçamentos"
  on public.budgets for update
  using (auth.uid() = user_id)
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.categories c
      where c.id = category_id and c.user_id = auth.uid() and c.type = 'despesa'
    )
  );

create policy "Usuário pode excluir seus próprios orçamentos"
  on public.budgets for delete
  using (auth.uid() = user_id);

-- Trigger de onboarding: cria perfil e categorias padrão em PT-BR no cadastro
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1))
  )
  on conflict (id) do nothing;

  insert into public.categories (user_id, name, type, color, icon, is_default)
  values
    (new.id, 'Salário', 'receita', '#16a34a', 'briefcase', true),
    (new.id, 'Freelance', 'receita', '#0d9488', 'laptop', true),
    (new.id, 'Investimentos', 'receita', '#2563eb', 'trending-up', true),
    (new.id, 'Outros ganhos', 'receita', '#64748b', 'plus-circle', true),
    (new.id, 'Moradia', 'despesa', '#dc2626', 'home', true),
    (new.id, 'Alimentação', 'despesa', '#ea580c', 'utensils', true),
    (new.id, 'Transporte', 'despesa', '#d97706', 'car', true),
    (new.id, 'Saúde', 'despesa', '#e11d48', 'heart-pulse', true),
    (new.id, 'Lazer', 'despesa', '#9333ea', 'gamepad-2', true),
    (new.id, 'Educação', 'despesa', '#2563eb', 'graduation-cap', true),
    (new.id, 'Outros gastos', 'despesa', '#64748b', 'tag', true)
  on conflict (user_id, name, type) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
