import { Suspense } from "react";
import { getCategories } from "@/lib/supabase/queries";
import { CategoriesView } from "@/components/categories/categories-view";
import { Skeleton } from "@/components/ui/skeleton";

async function CategoriesLoader() {
  const categories = await getCategories();
  return <CategoriesView categories={categories} />;
}

export default function CategoriesPage() {
  return (
    <Suspense fallback={<Skeleton className="h-80 w-full" />}>
      <CategoriesLoader />
    </Suspense>
  );
}
