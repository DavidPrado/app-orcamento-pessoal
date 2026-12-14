"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatCurrency } from "@/lib/formatters";
import { useIsClient } from "@/lib/use-is-client";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface ExpenseSlice {
  name: string;
  color: string;
  value: number;
}

interface MonthlyPoint {
  label: string;
  receitas: number;
  despesas: number;
}

interface DashboardChartsProps {
  expensesByCategory: ExpenseSlice[];
  monthlyComparison: MonthlyPoint[];
}

export function DashboardCharts({
  expensesByCategory,
  monthlyComparison,
}: DashboardChartsProps) {
  const mounted = useIsClient();

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Despesas por Categoria */}
      <Card>
        <CardHeader>
          <CardTitle>Despesas por Categoria</CardTitle>
          <CardDescription>
            Distribuição dos gastos no mês selecionado
          </CardDescription>
        </CardHeader>
        <CardContent>
          {expensesByCategory.length === 0 ? (
            <div className="flex h-72 items-center justify-center text-sm text-muted-foreground">
              Nenhuma despesa registrada neste mês.
            </div>
          ) : !mounted ? (
            <div className="h-72 w-full animate-pulse rounded-lg bg-muted" />
          ) : (
            <div className="grid gap-4 sm:grid-cols-5 sm:items-center">
              <div className="h-64 w-full sm:col-span-3">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={expensesByCategory}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={86}
                      paddingAngle={2}
                    >
                      {expensesByCategory.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value) => formatCurrency(Number(value ?? 0))}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-2 sm:col-span-2">
                {expensesByCategory.slice(0, 6).map((item) => (
                  <div
                    key={item.name}
                    className="flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="truncate">{item.name}</span>
                    </div>
                    <span className="shrink-0 font-medium">
                      {formatCurrency(item.value)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Receitas vs Despesas (6 meses) */}
      <Card>
        <CardHeader>
          <CardTitle>Receitas vs. Despesas</CardTitle>
          <CardDescription>
            Evolução comparativa nos últimos 6 meses
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!mounted ? (
            <div className="h-72 w-full animate-pulse rounded-lg bg-muted" />
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyComparison}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                  <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                  <YAxis
                    tick={{ fontSize: 12 }}
                    tickFormatter={(v) => `R$ ${Number(v) / 1000}k`}
                  />
                  <Tooltip
                    formatter={(value) => formatCurrency(Number(value ?? 0))}
                  />
                  <Legend />
                  <Bar
                    dataKey="receitas"
                    name="Receitas"
                    fill="#16a34a"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="despesas"
                    name="Despesas"
                    fill="#e11d48"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
