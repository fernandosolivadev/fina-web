import { z } from "zod";

export const transactionSchema = z.object({
  type: z.enum(["income", "expense"]),
  description: z.string().trim().min(2).max(100),
  category: z.string().trim().min(2).max(60),
  amount: z.coerce.number().positive().max(999999999),
  transactionDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  recurring: z.coerce.boolean(),
  notes: z.string().trim().max(500).optional(),
});

export const authSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(6).max(128),
});
