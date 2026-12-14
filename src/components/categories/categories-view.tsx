"use client";

import { useState, useTransition } from "react";
import { Pencil, Plus, Tags, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  createCategoryAction,
  deleteCategoryAction,
  updateCategoryAction,
} from "@/actions/categories";
import { CATEGORY_ICONS, COLOR_PALETTE, CategoryIcon } from "@/lib/icons";
import type { Category, TransactionType } from "@/types/database";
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

interface CategoriesViewProps {
  categories: Category[];
}

export function CategoriesView({ categories }: CategoriesViewProps) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [isPending, startTransition] = useTransition();

  const [name, setName] = useState("");
  const [type, setType] = useState<TransactionType>("despesa");
  const [color, setColor] = useState(COLOR_PALETTE[0]);
  const [icon, setIcon] = useState("tag");

  const incomeCategories = categories.filter((c) => c.type === "receita");
  const expenseCategories = categories.filter((c) => c.type === "despesa");

  function openCreate(defaultType: TransactionType = "despesa") {
    setEditing(null);
    setName("");
    setType(defaultType);
    setColor(COLOR_PALETTE[0]);
    setIcon("tag");
    setOpen(true);
  }

  function openEdit(category: Category) {
    setEditing(category);
    setName(category.name);
    setType(category.type);
    setColor(category.color);
    setIcon(category.icon);
    setOpen(true);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const payload = { name, type, color, icon };
      const result = editing
        ? await updateCategoryAction(editing.id, payload)
        : await createCategoryAction(payload);

      if (result.error) {
        toast.error(result.error);
        return;
      }

      toast.success(
        editing
          ? "Categoria atualizada com sucesso!"
          : "Categoria criada com sucesso!",
      );
      setOpen(false);
    });
  }

  function handleDelete(category: Category) {
    if (
      !window.confirm(
        `Deseja realmente excluir a categoria "${category.name}"?`,
      )
    ) {
      return;
    }

    startTransition(async () => {
      const result = await deleteCategoryAction(category.id);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      toast.success("Categoria removida com sucesso!");
    });
  }

  function renderCategoryGroup(title: string, list: Category[]) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
        </CardHeader>
        <CardContent>
          {list.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Nenhuma categoria cadastrada neste grupo.
            </p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((cat) => (
                <div
                  key={cat.id}
                  className="flex items-center justify-between rounded-lg border border-border p-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white"
                      style={{ backgroundColor: cat.color }}
                    >
                      <CategoryIcon name={cat.icon} className="h-4 w-4" />
                    </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">
                          {cat.name}
                        </p>
                        {cat.is_default && (
                          <Badge variant="secondary" className="mt-0.5 text-[10px]">
                            Padrão
                          </Badge>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Editar ${cat.name}`}
                        onClick={() => openEdit(cat)}
                        disabled={isPending}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Excluir ${cat.name}`}
                        onClick={() => handleDelete(cat)}
                        disabled={isPending}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Categorias</h1>
          <p className="text-sm text-muted-foreground">
            Organize suas receitas e despesas por categoria personalizada
          </p>
        </div>
        <Button onClick={() => openCreate("despesa")}>
          <Plus className="h-4 w-4" />
          Nova Categoria
        </Button>
      </div>

      {categories.length === 0 ? (
        <EmptyState
          icon={Tags}
          title="Nenhuma categoria encontrada"
          description="Crie categorias para classificar suas receitas e despesas e acompanhar seus limites mensais."
          action={
            <Button onClick={() => openCreate("despesa")}>
              <Plus className="h-4 w-4" />
              Criar categoria
            </Button>
          }
        />
      ) : (
        <div className="space-y-6">
          {renderCategoryGroup("Despesas", expenseCategories)}
          {renderCategoryGroup("Receitas", incomeCategories)}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editing ? "Editar Categoria" : "Nova Categoria"}
            </DialogTitle>
            <DialogDescription>
              Personalize o nome, tipo, cor e ícone da categoria.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="cat-name">Nome</Label>
                <Input
                  id="cat-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex: Supermercado"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="cat-type">Tipo</Label>
                <Select
                  id="cat-type"
                  value={type}
                  onChange={(e) => setType(e.target.value as TransactionType)}
                >
                  <option value="despesa">Despesa</option>
                  <option value="receita">Receita</option>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Ícone</Label>
              <div className="grid grid-cols-8 gap-2">
                {Object.entries(CATEGORY_ICONS).map(([key, item]) => {
                  const IconComp = item.icon;
                  return (
                    <button
                      key={key}
                      type="button"
                      title={item.label}
                      onClick={() => setIcon(key)}
                      className={`flex h-9 w-9 items-center justify-center rounded-lg border transition-colors cursor-pointer ${
                        icon === key
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border hover:bg-muted"
                      }`}
                    >
                      <IconComp className="h-4 w-4" />
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Cor</Label>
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
                {isPending ? "Salvando..." : editing ? "Salvar" : "Criar"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
