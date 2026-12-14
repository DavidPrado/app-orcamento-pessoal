"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  ArrowDownCircle,
  ArrowLeftRight,
  ArrowUpCircle,
  Filter,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import {
  createTransactionAction,
  deleteTransactionAction,
  updateTransactionAction,
} from "@/actions/transactions";
import { formatCurrency, formatDateBR } from "@/lib/formatters";
import { CategoryIcon } from "@/lib/icons";
import type {
  AccountWithBalance,
  Category,
  TransactionType,
  TransactionWithRelations,
} from "@/types/database";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
import { Textarea } from "@/components/ui/textarea";
import { EmptyState } from "@/components/shared/empty-state";

interface TransactionsViewProps {
  items: TransactionWithRelations[];
  totalCount: number;
  page: number;
  totalPages: number;
  accounts: AccountWithBalance[];
  categories: Category[];
  initialFilters: {
    startDate: string;
    endDate: string;
    type: string;
    categoryId: string;
    accountId: string;
    search: string;
  };
}

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function TransactionsView({
  items,
  totalCount,
  page,
  totalPages,
  accounts,
  categories,
  initialFilters,
}: TransactionsViewProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<TransactionWithRelations | null>(null);
  const [isPending, startTransition] = useTransition();

  // Estado dos filtros
  const [search, setSearch] = useState(initialFilters.search);
  const [filterType, setFilterType] = useState(initialFilters.type);
  const [filterCategory, setFilterCategory] = useState(initialFilters.categoryId);
  const [filterAccount, setFilterAccount] = useState(initialFilters.accountId);
  const [startDate, setStartDate] = useState(initialFilters.startDate);
  const [endDate, setEndDate] = useState(initialFilters.endDate);

  // Estado do formulário modal
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState<TransactionType>("despesa");
  const [date, setDate] = useState(getTodayIso());
  const [accountId, setAccountId] = useState(accounts[0]?.id ?? "");
  const [categoryId, setCategoryId] = useState("");
  const [notes, setNotes] = useState("");

  const availableCategories = categories.filter((c) => c.type === type);

  function applyFilters(targetPage = 1) {
    const params = new URLSearchParams();
    if (startDate) params.set("startDate", startDate);
    if (endDate) params.set("endDate", endDate);
    if (filterType) params.set("type", filterType);
    if (filterCategory) params.set("categoryId", filterCategory);
    if (filterAccount) params.set("accountId", filterAccount);
    if (search.trim()) params.set("search", search.trim());
    if (targetPage > 1) params.set("page", String(targetPage));
    router.push(`${pathname}?${params.toString()}`);
  }

  function clearFilters() {
    setSearch("");
    setFilterType("");
    setFilterCategory("");
    setFilterAccount("");
    setStartDate("");
    setEndDate("");
    router.push(pathname);
  }

  function goToPage(nextPage: number) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", String(nextPage));
    router.push(`${pathname}?${params.toString()}`);
  }

  function openCreate() {
    const defaultType: TransactionType = "despesa";
    const firstCat = categories.find((c) => c.type === defaultType);
    setEditing(null);
    setDescription("");
    setAmount("");
    setType(defaultType);
    setDate(getTodayIso());
    setAccountId(accounts[0]?.id ?? "");
    setCategoryId(firstCat?.id ?? "");
    setNotes("");
    setOpen(true);
  }

  function openEdit(tx: TransactionWithRelations) {
    setEditing(tx);
    setDescription(tx.description);
    setAmount(String(tx.amount));
    setType(tx.type);
    setDate(tx.date);
    setAccountId(tx.account_id);
    setCategoryId(tx.category_id);
    setNotes(tx.notes ?? "");
    setOpen(true);
  }

  function handleTypeChange(nextType: TransactionType) {
    setType(nextType);
    const matching = categories.filter((c) => c.type === nextType);
    if (!matching.some((c) => c.id === categoryId)) {
      setCategoryId(matching[0]?.id ?? "");
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const payload = {
        description,
        amount: Number(amount),
        type,
        date,
        account_id: accountId,
        category_id: categoryId,
        notes: notes.trim() || null,
      };

      const result = editing
        ? await updateTransactionAction(editing.id, payload)
        : await createTransactionAction(payload);

      if (result.error) {
        toast.error(result.error);
        return;
      }

      toast.success(
        editing
          ? "Transação atualizada com sucesso!"
          : "Transação registrada com sucesso!",
      );
      setOpen(false);
    });
  }

  function handleDelete(tx: TransactionWithRelations) {
    if (
      !window.confirm(
        `Deseja realmente excluir "${tx.description}" (${formatCurrency(tx.amount)})?`,
      )
    ) {
      return;
    }

    startTransition(async () => {
      const result = await deleteTransactionAction(tx.id);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      toast.success("Transação excluída com sucesso!");
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Transações</h1>
          <p className="text-sm text-muted-foreground">
            {totalCount} {totalCount === 1 ? "lançamento encontrado" : "lançamentos encontrados"}
          </p>
        </div>
        <Button onClick={openCreate} disabled={accounts.length === 0}>
          <Plus className="h-4 w-4" />
          Nova Transação
        </Button>
      </div>

      {accounts.length === 0 && (
        <Card className="border-amber-500/40 bg-amber-500/5">
          <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm">
              Você ainda não possui contas cadastradas. Crie ao menos uma conta antes de registrar transações.
            </p>
            <Button asChild size="sm">
              <Link href="/accounts">Ir para Contas</Link>
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Filtros */}
      <Card>
        <CardContent className="p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              applyFilters(1);
            }}
            className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6"
          >
            <div className="relative lg:col-span-2">
              <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar por descrição..."
                className="pl-9"
              />
            </div>

            <Select
              aria-label="Filtrar por tipo"
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
            >
              <option value="">Todos os tipos</option>
              <option value="receita">Receitas</option>
              <option value="despesa">Despesas</option>
            </Select>

            <Select
              aria-label="Filtrar por categoria"
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
            >
              <option value="">Todas as categorias</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </Select>

            <Select
              aria-label="Filtrar por conta"
              value={filterAccount}
              onChange={(e) => setFilterAccount(e.target.value)}
            >
              <option value="">Todas as contas</option>
              {accounts.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {acc.name}
                </option>
              ))}
            </Select>

            <div className="flex gap-2">
              <Button type="submit" className="flex-1">
                <Filter className="h-4 w-4" />
                Filtrar
              </Button>
              <Button type="button" variant="outline" onClick={clearFilters}>
                Limpar
              </Button>
            </div>

            <div className="flex items-center gap-2 sm:col-span-2 lg:col-span-3">
              <Label htmlFor="start-date" className="shrink-0 text-xs text-muted-foreground">
                De:
              </Label>
              <Input
                id="start-date"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
              <Label htmlFor="end-date" className="shrink-0 text-xs text-muted-foreground">
                Até:
              </Label>
              <Input
                id="end-date"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Lista */}
      {items.length === 0 ? (
        <EmptyState
          icon={ArrowLeftRight}
          title="Nenhuma transação encontrada"
          description="Registre suas receitas e despesas ou ajuste os filtros selecionados."
          action={
            accounts.length > 0 ? (
              <Button onClick={openCreate}>
                <Plus className="h-4 w-4" />
                Nova Transação
              </Button>
            ) : undefined
          }
        />
      ) : (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-muted/40 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Data</th>
                  <th className="px-4 py-3">Descrição</th>
                  <th className="px-4 py-3">Categoria</th>
                  <th className="px-4 py-3">Conta</th>
                  <th className="px-4 py-3 text-right">Valor</th>
                  <th className="px-4 py-3 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {items.map((tx) => {
                  const isIncome = tx.type === "receita";
                  return (
                    <tr
                      key={tx.id}
                      className="transition-colors hover:bg-muted/30"
                    >
                      <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">
                        {formatDateBR(tx.date)}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium">{tx.description}</p>
                        {tx.notes && (
                          <p className="line-clamp-1 text-xs text-muted-foreground">
                            {tx.notes}
                          </p>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <div className="inline-flex items-center gap-2">
                          <span
                            className="flex h-6 w-6 items-center justify-center rounded-md text-white"
                            style={{
                              backgroundColor: tx.category?.color ?? "#64748b",
                            }}
                          >
                            <CategoryIcon
                              name={tx.category?.icon ?? "tag"}
                              className="h-3.5 w-3.5"
                            />
                          </span>
                          <span>{tx.category?.name ?? "—"}</span>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <Badge variant="outline">
                          {tx.account?.name ?? "—"}
                        </Badge>
                      </td>
                      <td
                        className={`whitespace-nowrap px-4 py-3 text-right font-semibold ${
                          isIncome
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-rose-600 dark:text-rose-400"
                        }`}
                      >
                        {isIncome ? "+" : "-"} {formatCurrency(tx.amount)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Editar ${tx.description}`}
                            onClick={() => openEdit(tx)}
                            disabled={isPending}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Excluir ${tx.description}`}
                            onClick={() => handleDelete(tx)}
                            disabled={isPending}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-border px-4 py-3 text-sm">
              <span className="text-muted-foreground">
                Página {page} de {totalPages}
              </span>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => goToPage(page - 1)}
                >
                  Anterior
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= totalPages}
                  onClick={() => goToPage(page + 1)}
                >
                  Próxima
                </Button>
              </div>
            </div>
          )}
        </Card>
      )}

      {/* Modal Criar / Editar */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editing ? "Editar Transação" : "Nova Transação"}
            </DialogTitle>
            <DialogDescription>
              Preencha os detalhes da movimentação financeira.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleTypeChange("despesa")}
                className={`flex items-center justify-center gap-2 rounded-lg border py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                  type === "despesa"
                    ? "border-rose-500 bg-rose-500/10 text-rose-600 dark:text-rose-400"
                    : "border-border hover:bg-muted"
                }`}
              >
                <ArrowDownCircle className="h-4 w-4" />
                Despesa
              </button>
              <button
                type="button"
                onClick={() => handleTypeChange("receita")}
                className={`flex items-center justify-center gap-2 rounded-lg border py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                  type === "receita"
                    ? "border-emerald-500 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                    : "border-border hover:bg-muted"
                }`}
              >
                <ArrowUpCircle className="h-4 w-4" />
                Receita
              </button>
            </div>

            <div className="space-y-2">
              <Label htmlFor="tx-desc">Descrição</Label>
              <Input
                id="tx-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Ex: Supermercado, Salário mensal"
                required
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="tx-amount">Valor (R$)</Label>
                <Input
                  id="tx-amount"
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0,00"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="tx-date">Data</Label>
                <Input
                  id="tx-date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="tx-account">Conta</Label>
                <Select
                  id="tx-account"
                  value={accountId}
                  onChange={(e) => setAccountId(e.target.value)}
                  required
                >
                  {accounts.map((acc) => (
                    <option key={acc.id} value={acc.id}>
                      {acc.name}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="tx-category">Categoria</Label>
                <Select
                  id="tx-category"
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  required
                >
                  {availableCategories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="tx-notes">Observações (opcional)</Label>
              <Textarea
                id="tx-notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Detalhes adicionais sobre este lançamento..."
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
                {isPending
                  ? "Salvando..."
                  : editing
                    ? "Salvar alterações"
                    : "Registrar"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
