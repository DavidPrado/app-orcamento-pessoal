import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { formatCurrency } from "@/lib/formatters";
import { CategoryIcon } from "@/lib/icons";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import type { BudgetWithUsage } from "@/types/database";

interface BudgetProgressItemProps {
  budget: BudgetWithUsage;
  actions?: React.ReactNode;
}

export function BudgetProgressItem({ budget, actions }: BudgetProgressItemProps) {
  const isExceeded = budget.percentage >= 100;
  const isWarning = budget.percentage >= 80 && budget.percentage < 100;

  const indicatorClass = isExceeded
    ? "bg-rose-600"
    : isWarning
      ? "bg-amber-500"
      : "bg-primary";

  const remaining = budget.limit_amount - budget.spent;

  return (
    <div className="space-y-2.5 rounded-xl border border-border bg-card p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white"
            style={{ backgroundColor: budget.category?.color ?? "#64748b" }}
          >
            <CategoryIcon
              name={budget.category?.icon ?? "tag"}
              className="h-4 w-4"
            />
          </div>
          <div>
            <p className="font-medium leading-tight">
              {budget.category?.name ?? "Categoria"}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {formatCurrency(budget.spent)} de{" "}
              {formatCurrency(budget.limit_amount)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isExceeded ? (
            <Badge variant="destructive" className="gap-1">
              <AlertTriangle className="h-3 w-3" />
              Excedido ({budget.percentage.toFixed(0)}%)
            </Badge>
          ) : isWarning ? (
            <Badge variant="warning" className="gap-1">
              <AlertTriangle className="h-3 w-3" />
              Atenção ({budget.percentage.toFixed(0)}%)
            </Badge>
          ) : (
            <Badge variant="success" className="gap-1">
              <CheckCircle2 className="h-3 w-3" />
              {budget.percentage.toFixed(0)}%
            </Badge>
          )}
          {actions}
        </div>
      </div>

      <Progress
        value={Math.min(100, budget.percentage)}
        indicatorClassName={indicatorClass}
      />

      <p className="text-xs text-muted-foreground">
        {remaining >= 0
          ? `Restam ${formatCurrency(remaining)} disponíveis neste mês`
          : `Ultrapassou o limite em ${formatCurrency(Math.abs(remaining))}`}
      </p>
    </div>
  );
}
