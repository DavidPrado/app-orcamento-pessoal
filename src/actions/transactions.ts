"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import {
  transactionSchema,
  type TransactionInput,
} from "@/lib/validations/transaction";
import type { ActionResult } from "./accounts";

export async function createTransactionAction(
  input: TransactionInput,
): Promise<ActionResult> {
  const parsed = transactionSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Sessão expirada. Faça login novamente." };

  const { error } = await supabase.from("transactions").insert({
    user_id: user.id,
    description: parsed.data.description,
    amount: parsed.data.amount,
    type: parsed.data.type,
    date: parsed.data.date,
    account_id: parsed.data.account_id,
    category_id: parsed.data.category_id,
    notes: parsed.data.notes || null,
  });

  if (error) {
    return { error: "Não foi possível registrar a transação." };
  }

  revalidatePath("/transactions");
  revalidatePath("/accounts");
  revalidatePath("/budgets");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function updateTransactionAction(
  id: string,
  input: TransactionInput,
): Promise<ActionResult> {
  const parsed = transactionSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Sessão expirada. Faça login novamente." };

  const { error } = await supabase
    .from("transactions")
    .update({
      description: parsed.data.description,
      amount: parsed.data.amount,
      type: parsed.data.type,
      date: parsed.data.date,
      account_id: parsed.data.account_id,
      category_id: parsed.data.category_id,
      notes: parsed.data.notes || null,
    })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return { error: "Não foi possível atualizar a transação." };
  }

  revalidatePath("/transactions");
  revalidatePath("/accounts");
  revalidatePath("/budgets");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function deleteTransactionAction(
  id: string,
): Promise<ActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Sessão expirada. Faça login novamente." };

  const { error } = await supabase
    .from("transactions")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return { error: "Não foi possível excluir a transação." };
  }

  revalidatePath("/transactions");
  revalidatePath("/accounts");
  revalidatePath("/budgets");
  revalidatePath("/dashboard");
  return { success: true };
}
