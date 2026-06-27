"use client";

import { Plus, X } from "lucide-react";
import { useState } from "react";
import { deleteTransactionAction } from "@/app/actions";
import { TransactionForm } from "@/components/transaction-form";
import { formatCurrency } from "@/lib/finance";
import type { TransactionLedgerEntry } from "@/lib/types";

type TransactionListProps = {
  transactions: TransactionLedgerEntry[];
};

export function TransactionList({ transactions }: TransactionListProps) {
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  function closeModal() {
    setSelectedDate(null);
  }

  if (transactions.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-slate-300 p-4 text-sm text-slate-500">
        Nenhuma transação registrada ainda.
      </p>
    );
  }

  return (
    <>
      <div className="space-y-2">
        {transactions.slice(0, 12).map((transaction, index) => (
          <div key={transaction.id}>
            <TransactionCard transaction={transaction} />

            {index < transactions.slice(0, 12).length - 1 && (
              <AddTransactionDivider
                date={transaction.transaction_date}
                onClick={setSelectedDate}
              />
            )}
          </div>
        ))}
      </div>

      {selectedDate && (
        <div
          className="fixed inset-0 z-50 flex items-end bg-slate-950/45 p-0 backdrop-blur-sm sm:items-center sm:justify-center sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="transaction-modal-title"
        >
          <div className="max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-white p-4 shadow-soft sm:max-w-lg sm:rounded-lg">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-teal-700">
                  Nova transação
                </p>
                <h3
                  className="text-xl font-bold text-ink"
                  id="transaction-modal-title"
                >
                  Adicionar no histórico
                </h3>
              </div>

              <button
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-slate-600"
                type="button"
                aria-label="Fechar"
                title="Fechar"
                onClick={closeModal}
              >
                <X size={18} />
              </button>
            </div>

            <TransactionForm initialDate={selectedDate} />
          </div>
        </div>
      )}
    </>
  );
}

type TransactionCardProps = {
  transaction: TransactionLedgerEntry;
};

function TransactionCard({ transaction }: TransactionCardProps) {
  return (
    <article className="rounded-lg border border-slate-100 p-3">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate font-semibold text-ink">
            {transaction.description}
          </p>
          <p className="text-sm text-slate-500">
            {transaction.category} · {formatTransactionDate(transaction)}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <p className={getTransactionAmountClass(transaction)}>
            {getTransactionAmountPrefix(transaction)}
            {formatCurrency(Number(transaction.amount))}
          </p>
          <form action={deleteTransactionAction}>
            <input name="transactionId" type="hidden" value={transaction.id} />
            <button
              className="rounded-md px-2 py-1 text-xs font-semibold text-slate-500 hover:bg-slate-100"
              type="submit"
            >
              Remover
            </button>
          </form>
        </div>
      </div>

      <div className="mt-3 border-t border-slate-100 pt-3">
        <div className="flex items-center justify-between gap-3 text-sm">
          <span className="font-medium text-slate-500">Saldo atual</span>
          <strong className={getRunningBalanceClass(transaction.runningBalance)}>
            {formatCurrency(transaction.runningBalance)}
          </strong>
        </div>
      </div>
    </article>
  );
}

type AddTransactionDividerProps = {
  date: string;
  onClick: (date: string) => void;
};

function AddTransactionDivider({ date, onClick }: AddTransactionDividerProps) {
  return (
    <div className="flex items-center py-2">
      <div className="h-px flex-1 bg-slate-200" />
      <button
        className="mx-3 inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-teal-700 shadow-sm transition hover:border-teal-300 hover:bg-teal-50"
        type="button"
        aria-label="Adicionar transação nesta data"
        title="Adicionar transação nesta data"
        onClick={() => onClick(date)}
      >
        <Plus size={17} />
      </button>
      <div className="h-px flex-1 bg-slate-200" />
    </div>
  );
}

function formatTransactionDate(transaction: TransactionLedgerEntry) {
  return new Date(transaction.transaction_date).toLocaleDateString("pt-BR", {
    timeZone: "UTC",
  });
}

function getTransactionAmountClass(transaction: TransactionLedgerEntry) {
  if (transaction.type === "income") {
    return "font-bold text-teal-700";
  }

  return "font-bold text-rose-600";
}

function getTransactionAmountPrefix(transaction: TransactionLedgerEntry) {
  if (transaction.type === "income") {
    return "+";
  }

  return "-";
}

function getRunningBalanceClass(balance: number) {
  if (balance >= 0) {
    return "text-teal-700";
  }

  return "text-rose-600";
}
