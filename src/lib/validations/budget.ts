import { z } from "zod";

export const budgetSchema = z.object({
  category_id: z.string().uuid("Selecione uma categoria de despesa."),
  month: z.coerce
    .number()
    .int()
    .min(1, "Mês inválido.")
    .max(12, "Mês inválido."),
  year: z.coerce
    .number()
    .int()
    .min(2000, "Ano inválido.")
    .max(2100, "Ano inválido."),
  limit_amount: z.coerce
    .number({ error: "Informe um limite numérico válido." })
    .positive("O limite deve ser maior que zero.")
    .max(999999999.99, "Limite excede o máximo permitido."),
});

export type BudgetInput = z.infer<typeof budgetSchema>;
