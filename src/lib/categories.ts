import type { TransactionType } from "@/lib/types";

export const incomeCategories = [
  "Salary",
  "Freelance",
  "Investment",
  "Bonus",
  "Other income",
] as const;

export const expenseCategories = [
  "Housing",
  "Food",
  "Transport",
  "Health",
  "Education",
  "Leisure",
  "Debt",
  "Other expense",
] as const;

export function getCategories(type: TransactionType) {
  if (type === "income") {
    return incomeCategories;
  }

  return expenseCategories;
}
