import type {
  CategorySummary,
  ProjectionMonth,
  Transaction,
  TransactionLedgerEntry,
} from "@/lib/types";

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

export function buildCategorySummary(
  transactions: Transaction[],
  type: Transaction["type"] = "expense",
): CategorySummary[] {
  const filteredTransactions = transactions.filter((transaction) => {
    return transaction.type === type;
  });
  const total = filteredTransactions.reduce((sum, transaction) => {
    return sum + Number(transaction.amount);
  }, 0);
  const categories = new Map<string, number>();

  for (const transaction of filteredTransactions) {
    const currentAmount = categories.get(transaction.category) ?? 0;
    categories.set(transaction.category, currentAmount + Number(transaction.amount));
  }

  return Array.from(categories.entries())
    .map(([category, amount]) => {
      let percentage = 0;

      if (total > 0) {
        percentage = Math.round((amount / total) * 100);
      }

      return {
        category,
        amount,
        percentage,
      };
    })
    .sort((first, second) => second.amount - first.amount);
}

export function getCashflowRatio(income: number, expenses: number) {
  const total = income + expenses;

  if (total === 0) {
    return {
      incomePercentage: 0,
      expensePercentage: 0,
    };
  }

  return {
    incomePercentage: Math.round((income / total) * 100),
    expensePercentage: Math.round((expenses / total) * 100),
  };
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

export function buildTransactionLedger(
  transactions: Transaction[],
): TransactionLedgerEntry[] {
  const chronologicalTransactions = [...transactions].sort(compareTransactions);
  let runningBalance = 0;

  const entries = chronologicalTransactions.map((transaction) => {
    if (transaction.type === "income") {
      runningBalance += Number(transaction.amount);
    } else {
      runningBalance -= Number(transaction.amount);
    }

    return {
      ...transaction,
      runningBalance,
    };
  });

  return entries.sort((first, second) => compareTransactions(second, first));
}

function compareTransactions(first: Transaction, second: Transaction) {
  const dateComparison = first.transaction_date.localeCompare(
    second.transaction_date,
  );

  if (dateComparison !== 0) {
    return dateComparison;
  }

  const createdAtComparison = first.created_at.localeCompare(second.created_at);

  if (createdAtComparison !== 0) {
    return createdAtComparison;
  }

  return first.id.localeCompare(second.id);
}
