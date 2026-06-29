"use client";

import {
  Banknote,
  Car,
  Clapperboard,
  GraduationCap,
  HeartPulse,
  Home,
  MoreHorizontal,
  Plus,
  ReceiptText,
  ShoppingBag,
  Utensils,
  WalletCards,
  X,
} from "lucide-react";
import { useState } from "react";
import { deleteTransactionAction } from "@/app/actions";
import { TransactionForm } from "@/components/transaction-form";
import { formatCurrency } from "@/lib/finance";
import type { TransactionLedgerEntry } from "@/lib/types";

type TransactionListProps = {
  transactions: TransactionLedgerEntry[];
  emptyMessage?: string;
  limit?: number;
  showInlineAdd?: boolean;
};

export function TransactionList({
  transactions,
  emptyMessage = "Nenhuma transação registrada ainda.",
  limit = 12,
  showInlineAdd = true,
}: TransactionListProps) {
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const visibleTransactions = transactions.slice(0, limit);

  function closeModal() {
    setSelectedDate(null);
  }

  if (transactions.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-slate-300 p-4 text-sm text-slate-500">
        {emptyMessage}
      </p>
    );
  }

  return (
    <>
      <div className="space-y-2">
        {visibleTransactions.map((transaction, index) => (
          <div key={transaction.id}>
            <TransactionCard transaction={transaction} />

            {showInlineAdd && index < visibleTransactions.length - 1 && (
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
          className="fixed inset-0 z-50 flex items-end bg-slate-400/30 p-0 backdrop-blur-sm sm:items-center sm:justify-center sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="transaction-modal-title"
        >
          <div className="animate-slide-up max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-white p-4 shadow-soft sm:max-w-lg sm:rounded-lg">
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
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-slate-600 transition hover:bg-slate-50 active:scale-95"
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
    <article className="rounded-lg border border-slate-100 bg-white p-3 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-slate-200 hover:shadow-soft">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className={getCategoryIconClass(transaction)}>
            <CategoryIcon category={transaction.category} type={transaction.type} />
          </div>
          <div className="min-w-0">
            <p className="truncate font-semibold text-ink">
              {transaction.description}
            </p>
            <p className="text-sm text-slate-500">
              {transaction.category} · {formatTransactionDate(transaction)}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1">
          <p className={getTransactionAmountClass(transaction)}>
            {getTransactionAmountPrefix(transaction)}
            {formatCurrency(Number(transaction.amount))}
          </p>
          <form action={deleteTransactionAction}>
            <input name="transactionId" type="hidden" value={transaction.id} />
            <button
              className="rounded-md px-2 py-1 text-xs font-semibold text-slate-400 hover:bg-slate-100 hover:text-slate-700"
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
        className="mx-3 inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-teal-700 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-teal-300 hover:bg-teal-50 active:scale-95"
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

function getCategoryIconClass(transaction: TransactionLedgerEntry) {
  if (transaction.type === "income") {
    return "flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-700";
  }

  return "flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-700";
}

type CategoryIconProps = {
  category: string;
  type: TransactionLedgerEntry["type"];
};

function CategoryIcon({ category, type }: CategoryIconProps) {
  if (type === "income") {
    return <Banknote size={20} />;
  }

  if (category === "Housing") {
    return <Home size={20} />;
  }

  if (category === "Food") {
    return <Utensils size={20} />;
  }

  if (category === "Transport") {
    return <Car size={20} />;
  }

  if (category === "Health") {
    return <HeartPulse size={20} />;
  }

  if (category === "Education") {
    return <GraduationCap size={20} />;
  }

  if (category === "Leisure") {
    return <Clapperboard size={20} />;
  }

  if (category === "Debt") {
    return <WalletCards size={20} />;
  }

  if (category === "Other expense") {
    return <ShoppingBag size={20} />;
  }

  if (category === "Other income") {
    return <MoreHorizontal size={20} />;
  }

  return <ReceiptText size={20} />;
}
