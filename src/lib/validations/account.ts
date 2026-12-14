import { z } from "zod";

export const accountTypeValues = [
  "corrente",
  "poupanca",
  "cartao",
  "dinheiro",
  "investimento",
] as const;

export const accountSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Informe o nome da conta.")
    .max(50, "Nome máximo de 50 caracteres."),
  type: z.enum(accountTypeValues, {
    error: "Selecione um tipo de conta válido.",
  }),
  initial_balance: z.coerce
    .number({ error: "Informe um valor numérico válido." })
    .finite("Saldo inválido."),
  color: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, "Selecione uma cor válida.")
    .default("#0f766e"),
});

export type AccountInput = z.infer<typeof accountSchema>;
