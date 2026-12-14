import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  getMonthDateRange,
  formatShortMonthYear,
} from "@/lib/formatters";
import type {
  Account,
  AccountWithBalance,
  BudgetWithUsage,
  Category,
  TransactionWithRelations,
} from "@/types/database";

export async function requireAuthContext() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return { supabase, user };
}

export async function getAccountsWithBalances(): Promise<AccountWithBalance[]> {
  const { supabase, user } = await requireAuthContext();

  const [{ data: accounts }, { data: transactions }] = await Promise.all([
    supabase
      .from("accounts")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: true }),
    supabase
      .from("transactions")
      .select("account_id, amount, type")
      .eq("user_id", user.id),
  ]);

  const txMap = new Map<string, { delta: number; count: number }>();

  for (const tx of transactions ?? []) {
    const current = txMap.get(tx.account_id) ?? { delta: 0, count: 0 };
    const amt = Number(tx.amount);
    current.delta += tx.type === "receita" ? amt : -amt;
    current.count += 1;
    txMap.set(tx.account_id, current);
  }

  return (accounts ?? []).map((acc: Account) => {
    const summary = txMap.get(acc.id) ?? { delta: 0, count: 0 };
    return {
      ...acc,
      initial_balance: Number(acc.initial_balance),
      current_balance: Number(acc.initial_balance) + summary.delta,
      transaction_count: summary.count,
    };
  });
}

export async function getCategories(): Promise<Category[]> {
  const { supabase, user } = await requireAuthContext();

  const { data } = await supabase
    .from("categories")
    .select("*")
    .eq("user_id", user.id)
    .order("type", { ascending: true })
    .order("name", { ascending: true });

  return data ?? [];
}

export interface TransactionFilters {
  startDate?: string;
  endDate?: string;
  type?: string;
  categoryId?: string;
  accountId?: string;
  search?: string;
  page?: number;
  pageSize?: number;
}

export async function getFilteredTransactions(filters: TransactionFilters) {
  const { supabase, user } = await requireAuthContext();

  const page = Math.max(1, filters.page ?? 1);
  const pageSize = filters.pageSize ?? 15;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = supabase
    .from("transactions")
    .select(
      "*, account:accounts(id, name, color, type), category:categories(id, name, color, icon, type)",
      { count: "exact" },
    )
    .eq("user_id", user.id)
    .order("date", { ascending: false })
    .order("created_at", { ascending: false });

  if (filters.startDate) {
    query = query.gte("date", filters.startDate);
  }
  if (filters.endDate) {
    query = query.lte("date", filters.endDate);
  }
  if (filters.type === "receita" || filters.type === "despesa") {
    query = query.eq("type", filters.type);
  }
  if (filters.categoryId) {
    query = query.eq("category_id", filters.categoryId);
  }
  if (filters.accountId) {
    query = query.eq("account_id", filters.accountId);
  }
  if (filters.search?.trim()) {
    query = query.ilike("description", `%${filters.search.trim()}%`);
  }

  const { data, count } = await query.range(from, to);

  const items: TransactionWithRelations[] = (data ?? []).map((row) => ({
    ...row,
    amount: Number(row.amount),
  }));

  return {
    items,
    totalCount: count ?? 0,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil((count ?? 0) / pageSize)),
  };
}

export async function getBudgetsWithUsage(
  month: number,
  year: number,
): Promise<BudgetWithUsage[]> {
  const { supabase, user } = await requireAuthContext();
  const { startDate, endDate } = getMonthDateRange(month, year);

  const [{ data: budgets }, { data: expenses }] = await Promise.all([
    supabase
      .from("budgets")
      .select("*, category:categories(id, name, color, icon)")
      .eq("user_id", user.id)
      .eq("month", month)
      .eq("year", year)
      .order("created_at", { ascending: true }),
    supabase
      .from("transactions")
      .select("category_id, amount")
      .eq("user_id", user.id)
      .eq("type", "despesa")
      .gte("date", startDate)
      .lte("date", endDate),
  ]);

  const spentByCategory = new Map<string, number>();
  for (const tx of expenses ?? []) {
    spentByCategory.set(
      tx.category_id,
      (spentByCategory.get(tx.category_id) ?? 0) + Number(tx.amount),
    );
  }

  return (budgets ?? []).map((b) => {
    const limitAmount = Number(b.limit_amount);
    const spent = spentByCategory.get(b.category_id) ?? 0;
    const percentage = limitAmount > 0 ? (spent / limitAmount) * 100 : 0;
    return {
      ...b,
      limit_amount: limitAmount,
      spent,
      percentage,
    };
  });
}

export async function getDashboardData(month: number, year: number) {
  const { supabase, user } = await requireAuthContext();
  const { startDate, endDate } = getMonthDateRange(month, year);

  // Últimos 6 meses terminando no mês selecionado
  const sixMonthAnchor = new Date(Date.UTC(year, month - 6, 1));
  const sixMonthStart = `${sixMonthAnchor.getUTCFullYear()}-${String(
    sixMonthAnchor.getUTCMonth() + 1,
  ).padStart(2, "0")}-01`;

  const [accounts, budgets, { data: periodTransactions }, { data: recentTx }] =
    await Promise.all([
      getAccountsWithBalances(),
      getBudgetsWithUsage(month, year),
      supabase
        .from("transactions")
        .select(
          "id, amount, type, date, category_id, category:categories(id, name, color, icon)",
        )
        .eq("user_id", user.id)
        .gte("date", sixMonthStart)
        .lte("date", endDate),
      supabase
        .from("transactions")
        .select(
          "*, account:accounts(id, name, color, type), category:categories(id, name, color, icon, type)",
        )
        .eq("user_id", user.id)
        .gte("date", startDate)
        .lte("date", endDate)
        .order("date", { ascending: false })
        .order("created_at", { ascending: false })
        .limit(5),
    ]);

  const totalBalance = accounts.reduce(
    (sum, acc) => sum + acc.current_balance,
    0,
  );

  let monthlyIncome = 0;
  let monthlyExpense = 0;

  const expenseByCategoryMap = new Map<
    string,
    { name: string; color: string; value: number }
  >();

  // Inicializar mapa dos últimos 6 meses em ordem cronológica
  const monthlySeriesMap = new Map<
    string,
    { label: string; receitas: number; despesas: number }
  >();

  for (let offset = 5; offset >= 0; offset -= 1) {
    const d = new Date(Date.UTC(year, month - 1 - offset, 1));
    const m = d.getUTCMonth() + 1;
    const y = d.getUTCFullYear();
    const key = `${y}-${String(m).padStart(2, "0")}`;
    monthlySeriesMap.set(key, {
      label: formatShortMonthYear(m, y),
      receitas: 0,
      despesas: 0,
    });
  }

  for (const tx of periodTransactions ?? []) {
    const amount = Number(tx.amount);
    const monthKey = tx.date.slice(0, 7);
    const seriesEntry = monthlySeriesMap.get(monthKey);
    if (seriesEntry) {
      if (tx.type === "receita") {
        seriesEntry.receitas += amount;
      } else {
        seriesEntry.despesas += amount;
      }
    }

    if (tx.date >= startDate && tx.date <= endDate) {
      if (tx.type === "receita") {
        monthlyIncome += amount;
      } else {
        monthlyExpense += amount;
        const catName = tx.category?.name ?? "Outros";
        const catColor = tx.category?.color ?? "#64748b";
        const existing = expenseByCategoryMap.get(tx.category_id) ?? {
          name: catName,
          color: catColor,
          value: 0,
        };
        existing.value += amount;
        expenseByCategoryMap.set(tx.category_id, existing);
      }
    }
  }

  const savingsRate =
    monthlyIncome > 0
      ? ((monthlyIncome - monthlyExpense) / monthlyIncome) * 100
      : 0;

  const expensesByCategory = Array.from(expenseByCategoryMap.values()).sort(
    (a, b) => b.value - a.value,
  );

  const monthlyComparison = Array.from(monthlySeriesMap.values());

  return {
    totalBalance,
    monthlyIncome,
    monthlyExpense,
    savingsRate,
    expensesByCategory,
    monthlyComparison,
    budgets,
    recentTransactions: (recentTx ?? []).map((tx) => ({
      ...tx,
      amount: Number(tx.amount),
    })) as TransactionWithRelations[],
    accountsCount: accounts.length,
  };
}
