# Orçamento Pessoal (Next.js + Supabase)

Aplicação web completa de controle financeiro e orçamento pessoal construída com **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Recharts** e **Supabase** (Auth + PostgreSQL com Row Level Security).

## Funcionalidades

- **Autenticação completa:** Login, cadastro e encerramento de sessão com proteção de rotas via `proxy.ts` e `@supabase/ssr`.
- **Dashboard financeiro (`/dashboard`):** Saldo total, receitas e despesas do mês, taxa de economia, gráfico de despesas por categoria, evolução dos últimos 6 meses e alertas de orçamento (≥ 80% e ≥ 100%).
- **Transações (`/transactions`):** Criação, edição e exclusão de receitas e despesas com filtros por período, tipo, categoria, conta e busca textual.
- **Contas e Carteiras (`/accounts`):** Gerenciamento de contas (corrente, poupança, cartão, dinheiro, investimento) com cálculo automático do saldo atual.
- **Categorias (`/categories`):** Categorias padrão criadas automaticamente no cadastro + criação de categorias personalizadas com cor e ícone.
- **Orçamentos Mensais (`/budgets`):** Definição de teto mensal por categoria de despesa com acompanhamento visual por barra de progresso.

## Configuração Local

1. **Instale as dependências:**

```bash
npm install
```

2. **Configure as variáveis de ambiente:**

Copie o arquivo `.env.example` para `.env.local` e preencha com as credenciais do seu projeto Supabase:

```bash
cp .env.example .env.local
```

Variáveis necessárias:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

3. **Execute a migration no Supabase:**

Aplique o script SQL localizado em `supabase/migrations/0001_initial_schema.sql` no **SQL Editor** do painel do Supabase (ou via Supabase CLI: `supabase db push`).

> O script cria as tabelas `profiles`, `accounts`, `categories`, `transactions` e `budgets`, índices de performance, políticas **RLS** por usuário e a trigger `on_auth_user_created` que popula perfil e categorias padrão no cadastro.

4. **Inicie o servidor de desenvolvimento:**

```bash
npm run dev
```

Acesse `http://localhost:3000`.
