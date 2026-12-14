import { Suspense } from "react";
import { getAccountsWithBalances } from "@/lib/supabase/queries";
import { AccountsView } from "@/components/accounts/accounts-view";
import { Skeleton } from "@/components/ui/skeleton";

async function AccountsLoader() {
  const accounts = await getAccountsWithBalances();
  return <AccountsView accounts={accounts} />;
}

export default function AccountsPage() {
  return (
    <Suspense fallback={<Skeleton className="h-80 w-full" />}>
      <AccountsLoader />
    </Suspense>
  );
}
