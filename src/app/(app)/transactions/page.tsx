import { Suspense } from "react";
import {
  getAccountsWithBalances,
  getCategories,
  getFilteredTransactions,
} from "@/lib/supabase/queries";
import { TransactionsView } from "@/components/transactions/transactions-view";
import { Skeleton } from "@/components/ui/skeleton";

async function TransactionsLoader({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const pick = (key: string) => {
    const v = params[key];
    return typeof v === "string" ? v : "";
  };

  const initialFilters = {
    startDate: pick("startDate"),
    endDate: pick("endDate"),
    type: pick("type"),
    categoryId: pick("categoryId"),
    accountId: pick("accountId"),
    search: pick("search"),
  };

  const page = Number(pick("page")) || 1;

  const [txResult, accounts, categories] = await Promise.all([
    getFilteredTransactions({ ...initialFilters, page, pageSize: 15 }),
    getAccountsWithBalances(),
    getCategories(),
  ]);

  return (
    <TransactionsView
      items={txResult.items}
      totalCount={txResult.totalCount}
      page={txResult.page}
      totalPages={txResult.totalPages}
      accounts={accounts}
      categories={categories}
      initialFilters={initialFilters}
    />
  );
}

export default function TransactionsPage({
  searchParams,
}: PageProps<"/transactions">) {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <TransactionsLoader searchParams={searchParams} />
    </Suspense>
  );
}
