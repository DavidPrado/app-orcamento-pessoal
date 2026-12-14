import { Suspense } from "react";
import { parseMonthYearParams } from "@/lib/formatters";
import { getBudgetsWithUsage, getCategories } from "@/lib/supabase/queries";
import { BudgetsView } from "@/components/budgets/budgets-view";
import { Skeleton } from "@/components/ui/skeleton";

async function BudgetsLoader({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const monthParam = typeof params.month === "string" ? params.month : null;
  const yearParam = typeof params.year === "string" ? params.year : null;
  const { month, year } = parseMonthYearParams(monthParam, yearParam);

  const [budgets, categories] = await Promise.all([
    getBudgetsWithUsage(month, year),
    getCategories(),
  ]);

  const expenseCategories = categories.filter((c) => c.type === "despesa");

  return (
    <BudgetsView
      month={month}
      year={year}
      budgets={budgets}
      expenseCategories={expenseCategories}
    />
  );
}

export default function BudgetsPage({ searchParams }: PageProps<"/budgets">) {
  return (
    <Suspense fallback={<Skeleton className="h-80 w-full" />}>
      <BudgetsLoader searchParams={searchParams} />
    </Suspense>
  );
}
