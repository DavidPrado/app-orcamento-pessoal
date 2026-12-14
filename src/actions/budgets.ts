"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { budgetSchema, type BudgetInput } from "@/lib/validations/budget";
import type { ActionResult } from "./accounts";

export async function upsertBudgetAction(
  input: BudgetInput,
): Promise<ActionResult> {
  const parsed = budgetSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Sessão expirada. Faça login novamente." };

  const { error } = await supabase.from("budgets").upsert(
    {
      user_id: user.id,
      category_id: parsed.data.category_id,
      month: parsed.data.month,
      year: parsed.data.year,
      limit_amount: parsed.data.limit_amount,
    },
    { onConflict: "user_id,category_id,month,year" },
  );

  if (error) {
    return { error: "Não foi possível salvar o orçamento." };
  }

  revalidatePath("/budgets");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function deleteBudgetAction(id: string): Promise<ActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Sessão expirada. Faça login novamente." };

  const { error } = await supabase
    .from("budgets")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return { error: "Não foi possível remover o orçamento." };
  }

  revalidatePath("/budgets");
  revalidatePath("/dashboard");
  return { success: true };
}
