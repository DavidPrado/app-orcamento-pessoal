import Link from "next/link";
import {
  ArrowDownRight,
  ArrowUpRight,
  Landmark,
  Percent,
  Plus,
  Wallet,
} from "lucide-react";
import {
  formatCurrency,
  formatDateBR,
  formatMonthYear,
} from "@/lib/formatters";
import { CategoryIcon } from "@/lib/icons";
import type {
  BudgetWithUsage,
  TransactionWithRelations,
} from "@/types/database";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { BudgetProgressItem } from "@/components/shared/budget-progress-item";
import { MonthYearSelector } from "@/components/shared/month-year-selector";
import { DashboardCharts } from "./dashboard-charts";

interface DashboardViewProps {
  month: number;
  year: number;
  totalBalance: number;
  monthlyIncome: number;
  monthlyExpense: number;
  savingsRate: number;
  expensesByCategory: { name: string; color: string; value: number }[];
  monthlyComparison: { label: string; receitas: number; despesas: number }[];
  budgets: BudgetWithUsage[];
  recentTransactions: TransactionWithRelations[];
  accountsCount: number;
}

export function DashboardView({
  month,
  year,
  totalBalance,
  monthlyIncome,
  monthlyExpense,
  savingsRate,
  expensesByCategory,
  monthlyComparison,
  budgets,
  recentTransactions,
  accountsCount,
}: DashboardViewProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard Financeiro</h1>
          <p className="text-sm text-muted-foreground">
            Resumo consolidado de {formatMonthYear(month, year)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <MonthYearSelector month={month} year={year} />
          <Button asChild>
            <Link href="/transactions">
              <Plus className="h-4 w-4" />
              Lançar Transação
            </Link>
          </Button>
        </div>
      </div>

      {accountsCount === 0 && (
        <Card className="border-primary/40 bg-primary/5">
          <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <Landmark className="h-5 w-5 text-primary" />
              <p className="text-sm">
                Comece cadastrando sua primeira conta bancária ou carteira para acompanhar seu saldo real.
              </p>
            </div>
            <Button asChild size="sm">
              <Link href="/accounts">Criar Conta</Link>
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Cards de Resumo */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Saldo Total
            </CardTitle>
            <Wallet className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{formatCurrency(totalBalance)}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Soma de todas as contas
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Receitas do Mês
            </CardTitle>
            <ArrowUpRight className="h-4 w-4 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
              {formatCurrency(monthlyIncome)}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Entradas em {formatMonthYear(month, year)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Despesas do Mês
            </CardTitle>
            <ArrowDownRight className="h-4 w-4 text-rose-600" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-rose-600 dark:text-rose-400">
              {formatCurrency(monthlyExpense)}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Saídas em {formatMonthYear(month, year)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Taxa de Economia
            </CardTitle>
            <Percent className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <p
              className={`text-2xl font-bold ${
                savingsRate >= 0
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-rose-600 dark:text-rose-400"
              }`}
            >
              {savingsRate.toFixed(1)}%
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Saldo mensal: {formatCurrency(monthlyIncome - monthlyExpense)}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Gráficos */}
      <DashboardCharts
        expensesByCategory={expensesByCategory}
        monthlyComparison={monthlyComparison}
      />

      {/* Orçamentos + Últimas Transações */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>Orçamentos por Categoria</CardTitle>
              <CardDescription>
                Acompanhamento de limites com alertas a partir de 80%
              </CardDescription>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link href={`/budgets?month=${month}&year=${year}`}>
                Gerenciar
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {budgets.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                Nenhum orçamento configurado para este mês.
              </p>
            ) : (
              budgets.map((budget) => (
                <BudgetProgressItem key={budget.id} budget={budget} />
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>Lançamentos Recentes</CardTitle>
              <CardDescription>
                Últimas movimentações do mês selecionado
              </CardDescription>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link href="/transactions">Ver todas</Link>
            </Button>
          </CardHeader>
          <CardContent>
            {recentTransactions.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                Nenhuma transação registrada neste mês.
              </p>
            ) : (
              <div className="divide-y divide-border">
                {recentTransactions.map((tx) => {
                  const isIncome = tx.type === "receita";
                  return (
                    <div
                      key={tx.id}
                      className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white"
                          style={{
                            backgroundColor: tx.category?.color ?? "#64748b",
                          }}
                        >
                          <CategoryIcon
                            name={tx.category?.icon ?? "tag"}
                            className="h-4 w-4"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">
                            {tx.description}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {formatDateBR(tx.date)} •{" "}
                            {tx.account?.name ?? "Conta"}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`shrink-0 text-sm font-semibold ${
                          isIncome
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-rose-600 dark:text-rose-400"
                        }`}
                      >
                        {isIncome ? "+" : "-"} {formatCurrency(tx.amount)}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
