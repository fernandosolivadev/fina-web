import type { ProjectionMonth, Transaction } from "@/lib/types";

const currencyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

const monthFormatter = new Intl.DateTimeFormat("pt-BR", {
  month: "short",
  year: "numeric",
});

export function formatCurrency(value: number) {
  return currencyFormatter.format(value);
}

export function getMonthKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");

  return `${year}-${month}`;
}

export function getMonthLabel(monthKey: string) {
  const [year, month] = monthKey.split("-").map(Number);
  const date = new Date(year, month - 1, 1);

  return monthFormatter.format(date);
}

export function getUpcomingMonthKeys(count: number, from = new Date()) {
  const keys: string[] = [];

  for (let index = 0; index < count; index += 1) {
    const date = new Date(from.getFullYear(), from.getMonth() + index, 1);
    keys.push(getMonthKey(date));
  }

  return keys;
}

export function summarizeTransactions(transactions: Transaction[]) {
  return transactions.reduce(
    (summary, transaction) => {
      if (transaction.type === "income") {
        return {
          income: summary.income + Number(transaction.amount),
          expenses: summary.expenses,
        };
      }

      return {
        income: summary.income,
        expenses: summary.expenses + Number(transaction.amount),
      };
    },
    { income: 0, expenses: 0 },
  );
}

export function buildMonthlyProjections(
  transactions: Transaction[],
  monthCount = 6,
  from = new Date(),
): ProjectionMonth[] {
  const monthKeys = getUpcomingMonthKeys(monthCount, from);
  let runningBalance = 0;

  return monthKeys.map((monthKey) => {
    const monthlyTransactions = transactions.filter((transaction) => {
      const transactionMonth = transaction.transaction_date.slice(0, 7);

      if (transactionMonth === monthKey) {
        return true;
      }

      if (!transaction.recurring) {
        return false;
      }

      return transactionMonth <= monthKey;
    });

    const summary = summarizeTransactions(monthlyTransactions);
    const balance = summary.income - summary.expenses;
    runningBalance += balance;

    return {
      key: monthKey,
      label: getMonthLabel(monthKey),
      income: summary.income,
      expenses: summary.expenses,
      balance,
      projectedBalance: runningBalance,
    };
  });
}

export function getCurrentMonthTransactions(
  transactions: Transaction[],
  from = new Date(),
) {
  const currentMonthKey = getMonthKey(from);

  return transactions.filter((transaction) => {
    return transaction.transaction_date.slice(0, 7) === currentMonthKey;
  });
}
