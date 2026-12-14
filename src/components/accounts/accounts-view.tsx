"use client";

import { useState, useTransition } from "react";
import { Landmark, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  createAccountAction,
  deleteAccountAction,
  updateAccountAction,
} from "@/actions/accounts";
import { formatCurrency } from "@/lib/formatters";
import { COLOR_PALETTE } from "@/lib/icons";
import type { AccountType, AccountWithBalance } from "@/types/database";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { EmptyState } from "@/components/shared/empty-state";

const ACCOUNT_TYPE_LABELS: Record<AccountType, string> = {
  corrente: "Conta Corrente",
  poupanca: "Poupança",
  cartao: "Cartão de Crédito",
  dinheiro: "Dinheiro",
  investimento: "Investimento",
};

interface AccountsViewProps {
  accounts: AccountWithBalance[];
}

export function AccountsView({ accounts }: AccountsViewProps) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<AccountWithBalance | null>(null);
  const [isPending, startTransition] = useTransition();

  const [name, setName] = useState("");
  const [type, setType] = useState<AccountType>("corrente");
  const [initialBalance, setInitialBalance] = useState("0");
  const [color, setColor] = useState(COLOR_PALETTE[0]);

  const totalBalance = accounts.reduce(
    (sum, acc) => sum + acc.current_balance,
    0,
  );

  function openCreate() {
    setEditing(null);
    setName("");
    setType("corrente");
    setInitialBalance("0");
    setColor(COLOR_PALETTE[0]);
    setOpen(true);
  }

  function openEdit(account: AccountWithBalance) {
    setEditing(account);
    setName(account.name);
    setType(account.type);
    setInitialBalance(String(account.initial_balance));
    setColor(account.color);
    setOpen(true);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const payload = {
        name,
        type,
        initial_balance: Number(initialBalance),
        color,
      };

      const result = editing
        ? await updateAccountAction(editing.id, payload)
        : await createAccountAction(payload);

      if (result.error) {
        toast.error(result.error);
        return;
      }

      toast.success(
        editing
          ? "Conta atualizada com sucesso!"
          : "Conta criada com sucesso!",
      );
      setOpen(false);
    });
  }

  function handleDelete(account: AccountWithBalance) {
    if (
      !window.confirm(
        `Deseja realmente excluir a conta "${account.name}"?`,
      )
    ) {
      return;
    }

    startTransition(async () => {
      const result = await deleteAccountAction(account.id);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      toast.success("Conta removida com sucesso!");
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Contas e Carteiras</h1>
          <p className="text-sm text-muted-foreground">
            Saldo consolidado:{" "}
            <span
              className={
                totalBalance >= 0
                  ? "font-semibold text-emerald-600 dark:text-emerald-400"
                  : "font-semibold text-rose-600 dark:text-rose-400"
              }
            >
              {formatCurrency(totalBalance)}
            </span>
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Nova Conta
        </Button>
      </div>

      {accounts.length === 0 ? (
        <EmptyState
          icon={Landmark}
          title="Nenhuma conta cadastrada"
          description="Cadastre sua primeira conta bancária, cartão ou carteira em dinheiro para começar a lançar transações."
          action={
            <Button onClick={openCreate}>
              <Plus className="h-4 w-4" />
              Criar primeira conta
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {accounts.map((account) => (
            <Card key={account.id} className="overflow-hidden">
              <div
                className="h-1.5 w-full"
                style={{ backgroundColor: account.color }}
              />
              <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-3">
                <div className="space-y-1">
                  <CardTitle className="text-base">{account.name}</CardTitle>
                  <Badge variant="secondary">
                    {ACCOUNT_TYPE_LABELS[account.type]}
                  </Badge>
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Editar ${account.name}`}
                    onClick={() => openEdit(account)}
                    disabled={isPending}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Excluir ${account.name}`}
                    onClick={() => handleDelete(account)}
                    disabled={isPending}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-1">
                <p className="text-xs text-muted-foreground">Saldo atual</p>
                <p
                  className={
                    account.current_balance >= 0
                      ? "text-2xl font-bold text-emerald-600 dark:text-emerald-400"
                      : "text-2xl font-bold text-rose-600 dark:text-rose-400"
                  }
                >
                  {formatCurrency(account.current_balance)}
                </p>
                <p className="pt-1 text-xs text-muted-foreground">
                  Saldo inicial: {formatCurrency(account.initial_balance)} •{" "}
                  {account.transaction_count}{" "}
                  {account.transaction_count === 1 ? "lançamento" : "lançamentos"}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editing ? "Editar Conta" : "Nova Conta"}
            </DialogTitle>
            <DialogDescription>
              Defina os dados da conta para acompanhar seu saldo automaticamente.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="account-name">Nome da conta</Label>
              <Input
                id="account-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: Nubank, Carteira, Itaú"
                required
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="account-type">Tipo</Label>
                <Select
                  id="account-type"
                  value={type}
                  onChange={(e) => setType(e.target.value as AccountType)}
                >
                  {Object.entries(ACCOUNT_TYPE_LABELS).map(([val, label]) => (
                    <option key={val} value={val}>
                      {label}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="account-balance">Saldo inicial (R$)</Label>
                <Input
                  id="account-balance"
                  type="number"
                  step="0.01"
                  value={initialBalance}
                  onChange={(e) => setInitialBalance(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Cor de identificação</Label>
              <div className="flex flex-wrap gap-2">
                {COLOR_PALETTE.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    aria-label={`Cor ${hex}`}
                    onClick={() => setColor(hex)}
                    className={`h-7 w-7 rounded-full border-2 transition-transform cursor-pointer ${
                      color === hex
                        ? "scale-110 border-foreground"
                        : "border-transparent"
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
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
                {isPending ? "Salvando..." : editing ? "Salvar" : "Criar Conta"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
