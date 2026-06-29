export type TransactionType = "income" | "expense";

export type Transaction = {
  id: string;
  user_id: string;
  type: TransactionType;
  description: string;
  category: string;
  amount: number;
  transaction_date: string;
  recurring: boolean;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type TransactionInput = {
  type: TransactionType;
  description: string;
  category: string;
  amount: number;
  transactionDate: string;
  recurring: boolean;
  notes: string | null;
};

export type ProjectionMonth = {
  key: string;
  label: string;
  income: number;
  expenses: number;
  balance: number;
  projectedBalance: number;
};

export type TransactionLedgerEntry = Transaction & {
  runningBalance: number;
};

export type CategorySummary = {
  category: string;
  amount: number;
  percentage: number;
};

export type TransactionTypeSummary = {
  type: TransactionType;
  label: string;
  amount: number;
  percentage: number;
};

export type TransactionFilterCriteria = {
  monthKey: string;
  rangeDays: string;
  type: TransactionType | "all";
};
