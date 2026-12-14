import { Suspense } from "react";
import { parseMonthYearParams } from "@/lib/formatters";
import { getDashboardData } from "@/lib/supabase/queries";
import { DashboardView } from "@/components/dashboard/dashboard-view";
import { Skeleton } from "@/components/ui/skeleton";

async function DashboardLoader({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const monthParam = typeof params.month === "string" ? params.month : null;
  const yearParam = typeof params.year === "string" ? params.year : null;
  const { month, year } = parseMonthYearParams(monthParam, yearParam);

  const data = await getDashboardData(month, year);

  return <DashboardView month={month} year={year} {...data} />;
}

export default function DashboardPage({
  searchParams,
}: PageProps<"/dashboard">) {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <DashboardLoader searchParams={searchParams} />
    </Suspense>
  );
}
