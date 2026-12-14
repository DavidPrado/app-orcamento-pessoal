import { z } from "zod";

export const transactionTypeValues = ["receita", "despesa"] as const;

export const categorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Informe o nome da categoria.")
    .max(40, "Nome máximo de 40 caracteres."),
  type: z.enum(transactionTypeValues, {
    error: "Selecione Receita ou Despesa.",
  }),
  color: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, "Selecione uma cor válida.")
    .default("#64748b"),
  icon: z.string().trim().min(1, "Selecione um ícone.").max(32),
});

export type CategoryInput = z.infer<typeof categorySchema>;
