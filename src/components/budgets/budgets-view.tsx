"use client";

import { useState, useTransition } from "react";
import { Pencil, PieChart, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteBudgetAction, upsertBudgetAction } from "@/actions/budgets";
import { formatMonthYear } from "@/lib/formatters";
import type { BudgetWithUsage, Category } from "@/types/database";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { BudgetProgressItem } from "@/components/shared/budget-progress-item";
import { EmptyState } from "@/components/shared/empty-state";
import { MonthYearSelector } from "@/components/shared/month-year-selector";

interface BudgetsViewProps {
  month: number;
  year: number;
  budgets: BudgetWithUsage[];
  expenseCategories: Category[];
}

export function BudgetsView({
  month,
  year,
  budgets,
  expenseCategories,
}: BudgetsViewProps) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<BudgetWithUsage | null>(null);
  const [isPending, startTransition] = useTransition();

  const [categoryId, setCategoryId] = useState(expenseCategories[0]?.id ?? "");
  const [limitAmount, setLimitAmount] = useState("");

  function openCreate() {
    const usedIds = new Set(budgets.map((b) => b.category_id));
    const nextCat =
      expenseCategories.find((c) => !usedIds.has(c.id)) ??
      expenseCategories[0];
    setEditing(null);
    setCategoryId(nextCat?.id ?? "");
    setLimitAmount("");
    setOpen(true);
  }

  function openEdit(budget: BudgetWithUsage) {
    setEditing(budget);
    setCategoryId(budget.category_id);
    setLimitAmount(String(budget.limit_amount));
    setOpen(true);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const result = await upsertBudgetAction({
        category_id: categoryId,
        month,
        year,
        limit_amount: Number(limitAmount),
      });

      if (result.error) {
        toast.error(result.error);
        return;
      }

      toast.success("Limite mensal salvo com sucesso!");
      setOpen(false);
    });
  }

  function handleDelete(budget: BudgetWithUsage) {
    if (
      !window.confirm(
        `Remover o orçamento de "${budget.category?.name ?? "categoria"}" para este mês?`,
      )
    ) {
      return;
    }

    startTransition(async () => {
      const result = await deleteBudgetAction(budget.id);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      toast.success("Orçamento removido!");
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Orçamentos Mensais</h1>
          <p className="text-sm text-muted-foreground">
            Defina limites de gastos por categoria para {formatMonthYear(month, year)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <MonthYearSelector month={month} year={year} />
          <Button
            onClick={openCreate}
            disabled={expenseCategories.length === 0}
          >
            <Plus className="h-4 w-4" />
            Definir Orçamento
          </Button>
        </div>
      </div>

      {budgets.length === 0 ? (
        <EmptyState
          icon={PieChart}
          title="Nenhum orçamento definido neste mês"
          description="Estabeleça tetos de gastos por categoria para receber alertas ao atingir 80% e 100% do limite."
          action={
            expenseCategories.length > 0 ? (
              <Button onClick={openCreate}>
                <Plus className="h-4 w-4" />
                Definir primeiro limite
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {budgets.map((budget) => (
            <BudgetProgressItem
              key={budget.id}
              budget={budget}
              actions={
                <div className="flex items-center gap-0.5">
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Editar orçamento"
                    onClick={() => openEdit(budget)}
                    disabled={isPending}
                    className="h-7 w-7"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Remover orçamento"
                    onClick={() => handleDelete(budget)}
                    disabled={isPending}
                    className="h-7 w-7"
                  >
                    <Trash2 className="h-3.5 w-3.5 text-destructive" />
                  </Button>
                </div>
              }
            />
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editing ? "Editar Limite Mensal" : "Definir Orçamento"}
            </DialogTitle>
            <DialogDescription>
              Competência: {formatMonthYear(month, year)}. Caso já exista um limite para a categoria, ele será atualizado.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="budget-category">Categoria de Despesa</Label>
              <Select
                id="budget-category"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                disabled={Boolean(editing)}
                required
              >
                {expenseCategories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="budget-limit">Limite Mensal (R$)</Label>
              <Input
                id="budget-limit"
                type="number"
                step="0.01"
                min="0.01"
                value={limitAmount}
                onChange={(e) => setLimitAmount(e.target.value)}
                placeholder="Ex: 1200.00"
                required
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? "Salvando..." : "Salvar Limite"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
