import { describe, expect, it } from "vitest";
import {
  buildCategorySummary,
  buildTransactionLedger,
  buildMonthlyProjections,
  buildTransactionTypeSummary,
  filterTransactions,
  filterUpcomingTransactions,
  getCashflowRatio,
  getCurrentMonthTransactions,
  summarizeTransactions,
} from "@/lib/finance";
import type { Transaction } from "@/lib/types";

const baseTransaction = {
  id: "transaction-id",
  user_id: "user-id",
  notes: null,
  created_at: "2026-06-01T00:00:00Z",
  updated_at: "2026-06-01T00:00:00Z",
};

function makeTransaction(
  overrides: Partial<Transaction> & Pick<Transaction, "type" | "amount">,
): Transaction {
  return {
    ...baseTransaction,
    description: "Transaction",
    category: "Category",
    transaction_date: "2026-06-01",
    recurring: false,
    ...overrides,
  };
}

describe("finance calculations", () => {
  it("summarizes income and expenses independently", () => {
    const transactions = [
      makeTransaction({ type: "income", amount: 5000 }),
      makeTransaction({ type: "expense", amount: 1300 }),
      makeTransaction({ type: "expense", amount: 200 }),
    ];

    expect(summarizeTransactions(transactions)).toEqual({
      income: 5000,
      expenses: 1500,
    });
  });

  it("builds future projections with recurring transactions", () => {
    const transactions = [
      makeTransaction({
        type: "income",
        amount: 6000,
        transaction_date: "2026-06-05",
        recurring: true,
      }),
      makeTransaction({
        type: "expense",
        amount: 2500,
        transaction_date: "2026-06-10",
        recurring: true,
      }),
      makeTransaction({
        type: "expense",
        amount: 700,
        transaction_date: "2026-07-10",
        recurring: false,
      }),
    ];

    const projections = buildMonthlyProjections(
      transactions,
      3,
      new Date("2026-06-26T12:00:00Z"),
    );

    expect(projections).toMatchObject([
      {
        key: "2026-06",
        income: 6000,
        expenses: 2500,
        balance: 3500,
        projectedBalance: 3500,
      },
      {
        key: "2026-07",
        income: 6000,
        expenses: 3200,
        balance: 2800,
        projectedBalance: 6300,
      },
      {
        key: "2026-08",
        income: 6000,
        expenses: 2500,
        balance: 3500,
        projectedBalance: 9800,
      },
    ]);
  });

  it("filters current month transactions", () => {
    const transactions = [
      makeTransaction({
        type: "income",
        amount: 100,
        transaction_date: "2026-06-01",
      }),
      makeTransaction({
        type: "expense",
        amount: 100,
        transaction_date: "2026-07-01",
      }),
    ];

    expect(
      getCurrentMonthTransactions(
        transactions,
        new Date("2026-06-26T12:00:00Z"),
      ),
    ).toHaveLength(1);
  });

  it("adds running balance to transaction ledger entries", () => {
    const transactions = [
      makeTransaction({
        id: "new-expense",
        type: "expense",
        amount: 50,
        transaction_date: "2026-06-03",
        created_at: "2026-06-03T10:00:00Z",
      }),
      makeTransaction({
        id: "old-income",
        type: "income",
        amount: 1000,
        transaction_date: "2026-06-01",
        created_at: "2026-06-01T10:00:00Z",
      }),
      makeTransaction({
        id: "middle-expense",
        type: "expense",
        amount: 200,
        transaction_date: "2026-06-02",
        created_at: "2026-06-02T10:00:00Z",
      }),
    ];

    expect(buildTransactionLedger(transactions)).toMatchObject([
      {
        id: "new-expense",
        runningBalance: 750,
      },
      {
        id: "middle-expense",
        runningBalance: 800,
      },
      {
        id: "old-income",
        runningBalance: 1000,
      },
    ]);
  });

  it("builds expense category summary ordered by amount", () => {
    const transactions = [
      makeTransaction({ type: "expense", amount: 300, category: "Food" }),
      makeTransaction({ type: "expense", amount: 700, category: "Housing" }),
      makeTransaction({ type: "expense", amount: 200, category: "Food" }),
      makeTransaction({ type: "income", amount: 1000, category: "Salary" }),
    ];

    expect(buildCategorySummary(transactions)).toEqual([
      {
        category: "Housing",
        amount: 700,
        percentage: 58,
      },
      {
        category: "Food",
        amount: 500,
        percentage: 42,
      },
    ]);
  });

  it("returns empty cashflow ratios when there is no activity", () => {
    expect(getCashflowRatio(0, 0)).toEqual({
      incomePercentage: 0,
      expensePercentage: 0,
    });
  });

  it("builds transaction type percentage summary", () => {
    const transactions = [
      makeTransaction({ type: "income", amount: 3000 }),
      makeTransaction({ type: "expense", amount: 1000 }),
    ];

    expect(buildTransactionTypeSummary(transactions)).toEqual([
      {
        type: "income",
        label: "Recebimentos",
        amount: 3000,
        percentage: 75,
      },
      {
        type: "expense",
        label: "Despesas",
        amount: 1000,
        percentage: 25,
      },
    ]);
  });

  it("filters upcoming transactions by day window", () => {
    const transactions = buildTransactionLedger([
      makeTransaction({
        id: "inside",
        type: "expense",
        amount: 100,
        transaction_date: "2026-06-30",
      }),
      makeTransaction({
        id: "outside",
        type: "expense",
        amount: 100,
        transaction_date: "2026-07-20",
      }),
      makeTransaction({
        id: "past",
        type: "income",
        amount: 100,
        transaction_date: "2026-06-01",
      }),
    ]);

    expect(
      filterUpcomingTransactions(
        transactions,
        7,
        new Date("2026-06-28T12:00:00Z"),
      ).map((transaction) => transaction.id),
    ).toEqual(["inside"]);
  });

  it("filters transactions by month, range, and type", () => {
    const transactions = buildTransactionLedger([
      makeTransaction({
        id: "matching",
        type: "expense",
        amount: 100,
        transaction_date: "2026-06-25",
      }),
      makeTransaction({
        id: "wrong-type",
        type: "income",
        amount: 100,
        transaction_date: "2026-06-25",
      }),
      makeTransaction({
        id: "wrong-month",
        type: "expense",
        amount: 100,
        transaction_date: "2026-05-25",
      }),
      makeTransaction({
        id: "too-old",
        type: "expense",
        amount: 100,
        transaction_date: "2026-06-01",
      }),
    ]);

    expect(
      filterTransactions(
        transactions,
        {
          monthKey: "2026-06",
          rangeDays: "7",
          type: "expense",
        },
        new Date("2026-06-28T12:00:00Z"),
      ).map((transaction) => transaction.id),
    ).toEqual(["matching"]);
  });
});
