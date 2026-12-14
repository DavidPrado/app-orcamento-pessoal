import { z } from "zod";
import { transactionTypeValues } from "./category";

export const transactionSchema = z.object({
  description: z
    .string()
    .trim()
    .min(2, "Informe uma descrição (mínimo 2 caracteres).")
    .max(120, "Descrição máxima de 120 caracteres."),
  amount: z.coerce
    .number({ error: "Informe um valor válido." })
    .positive("O valor deve ser maior que zero.")
    .max(999999999.99, "Valor excede o limite permitido."),
  type: z.enum(transactionTypeValues, {
    error: "Selecione o tipo da transação.",
  }),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Informe uma data válida (AAAA-MM-DD)."),
  account_id: z.string().uuid("Selecione uma conta válida."),
  category_id: z.string().uuid("Selecione uma categoria válida."),
  notes: z
    .string()
    .trim()
    .max(500, "Observação máxima de 500 caracteres.")
    .optional()
    .nullable(),
});

export type TransactionInput = z.infer<typeof transactionSchema>;
