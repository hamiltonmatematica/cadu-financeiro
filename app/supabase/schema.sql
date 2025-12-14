-- =============================================
-- CADU FINANCEIRO - Script de Criação de Tabelas
-- Execute este script no SQL Editor do Supabase
-- =============================================

-- Tabela de perfis de usuário
create table if not exists profiles (
  id uuid references auth.users primary key,
  email text not null,
  nome text,
  created_at timestamp with time zone default now()
);

-- Tabela de categorias (customizáveis por usuário)
create table if not exists categorias (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  nome text not null,
  tipo text not null check (tipo in ('pagar', 'receber')),
  cor text default '#6366f1',
  created_at timestamp with time zone default now()
);

-- Tabela de formas de pagamento (customizáveis por usuário)
create table if not exists formas_pagamento (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  nome text not null,
  created_at timestamp with time zone default now()
);

-- Tabela de contas a pagar
create table if not exists contas_pagar (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  categoria_id uuid references categorias on delete set null,
  forma_pagamento_id uuid references formas_pagamento on delete set null,
  descricao text not null,
  valor numeric(12,2) not null,
  vencimento date not null,
  pago boolean default false,
  data_pagamento date,
  created_at timestamp with time zone default now()
);

-- Tabela de contas a receber
create table if not exists contas_receber (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  categoria_id uuid references categorias on delete set null,
  forma_pagamento_id uuid references formas_pagamento on delete set null,
  descricao text not null,
  valor numeric(12,2) not null,
  vencimento date not null,
  recebido boolean default false,
  data_recebimento date,
  created_at timestamp with time zone default now()
);

-- =============================================
-- ROW LEVEL SECURITY (RLS)
-- Cada usuário só vê seus próprios dados
-- =============================================

alter table profiles enable row level security;
alter table categorias enable row level security;
alter table formas_pagamento enable row level security;
alter table contas_pagar enable row level security;
alter table contas_receber enable row level security;

-- Policies para profiles
create policy "Users can view own profile" on profiles 
  for select using (auth.uid() = id);
create policy "Users can update own profile" on profiles 
  for update using (auth.uid() = id);
create policy "Users can insert own profile" on profiles 
  for insert with check (auth.uid() = id);

-- Policies para categorias
create policy "Users can view own categorias" on categorias 
  for select using (auth.uid() = user_id);
create policy "Users can insert own categorias" on categorias 
  for insert with check (auth.uid() = user_id);
create policy "Users can update own categorias" on categorias 
  for update using (auth.uid() = user_id);
create policy "Users can delete own categorias" on categorias 
  for delete using (auth.uid() = user_id);

-- Policies para formas_pagamento
create policy "Users can view own formas_pagamento" on formas_pagamento 
  for select using (auth.uid() = user_id);
create policy "Users can insert own formas_pagamento" on formas_pagamento 
  for insert with check (auth.uid() = user_id);
create policy "Users can update own formas_pagamento" on formas_pagamento 
  for update using (auth.uid() = user_id);
create policy "Users can delete own formas_pagamento" on formas_pagamento 
  for delete using (auth.uid() = user_id);

-- Policies para contas_pagar
create policy "Users can view own contas_pagar" on contas_pagar 
  for select using (auth.uid() = user_id);
create policy "Users can insert own contas_pagar" on contas_pagar 
  for insert with check (auth.uid() = user_id);
create policy "Users can update own contas_pagar" on contas_pagar 
  for update using (auth.uid() = user_id);
create policy "Users can delete own contas_pagar" on contas_pagar 
  for delete using (auth.uid() = user_id);

-- Policies para contas_receber
create policy "Users can view own contas_receber" on contas_receber 
  for select using (auth.uid() = user_id);
create policy "Users can insert own contas_receber" on contas_receber 
  for insert with check (auth.uid() = user_id);
create policy "Users can update own contas_receber" on contas_receber 
  for update using (auth.uid() = user_id);
create policy "Users can delete own contas_receber" on contas_receber 
  for delete using (auth.uid() = user_id);

-- =============================================
-- TRIGGER: Criar dados padrão para novos usuários
-- =============================================

create or replace function public.handle_new_user()
returns trigger as $$
begin
  -- Criar perfil do usuário
  insert into public.profiles (id, email) values (new.id, new.email);
  
  -- Inserir categorias padrão para PAGAR
  insert into public.categorias (user_id, nome, tipo, cor) values
    (new.id, 'Contas Fixas Mensais', 'pagar', '#ef4444'),
    (new.id, 'Contas Variáveis', 'pagar', '#f97316'),
    (new.id, 'Fornecedores', 'pagar', '#eab308'),
    (new.id, 'Funcionários', 'pagar', '#84cc16'),
    (new.id, 'Impostos', 'pagar', '#06b6d4'),
    (new.id, 'Outros', 'pagar', '#8b5cf6');
  
  -- Inserir categorias padrão para RECEBER
  insert into public.categorias (user_id, nome, tipo, cor) values
    (new.id, 'Vendas a Vista', 'receber', '#22c55e'),
    (new.id, 'Vendas a Prazo', 'receber', '#14b8a6'),
    (new.id, 'Mensalidades', 'receber', '#3b82f6'),
    (new.id, 'Receita Fixa', 'receber', '#6366f1'),
    (new.id, 'Outros Recebimentos', 'receber', '#a855f7');
  
  -- Inserir formas de pagamento padrão
  insert into public.formas_pagamento (user_id, nome) values
    (new.id, 'Dinheiro'),
    (new.id, 'PIX'),
    (new.id, 'Cartão Débito'),
    (new.id, 'Cartão Crédito'),
    (new.id, 'Boleto'),
    (new.id, 'Transferência');
  
  return new;
end;
$$ language plpgsql security definer;

-- Trigger para executar quando novo usuário é criado
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
