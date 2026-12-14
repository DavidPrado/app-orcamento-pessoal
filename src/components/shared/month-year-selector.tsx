"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatMonthYear } from "@/lib/formatters";

interface MonthYearSelectorProps {
  month: number;
  year: number;
}

export function MonthYearSelector({ month, year }: MonthYearSelectorProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function navigateTo(nextMonth: number, nextYear: number) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("month", String(nextMonth));
    params.set("year", String(nextYear));
    router.push(`${pathname}?${params.toString()}`);
  }

  function handlePrev() {
    if (month === 1) {
      navigateTo(12, year - 1);
    } else {
      navigateTo(month - 1, year);
    }
  }

  function handleNext() {
    if (month === 12) {
      navigateTo(1, year + 1);
    } else {
      navigateTo(month + 1, year);
    }
  }

  return (
    <div className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-2 py-1 shadow-xs">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="Mês anterior"
        onClick={handlePrev}
        className="h-8 w-8"
      >
        <ChevronLeft className="h-4 w-4" />
      </Button>
      <span className="min-w-36 text-center text-sm font-medium">
        {formatMonthYear(month, year)}
      </span>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="Próximo mês"
        onClick={handleNext}
        className="h-8 w-8"
      >
        <ChevronRight className="h-4 w-4" />
      </Button>
    </div>
  );
}
