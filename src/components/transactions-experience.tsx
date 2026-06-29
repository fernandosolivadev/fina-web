"use client";

import { Filter, Plus, X } from "lucide-react";
import { useMemo, useState } from "react";
import { TransactionForm } from "@/components/transaction-form";
import { TransactionList } from "@/components/transaction-list";
import {
  filterTransactions,
  formatCurrency,
  summarizeTransactions,
} from "@/lib/finance";
import type {
  TransactionFilterCriteria,
  TransactionLedgerEntry,
  TransactionType,
} from "@/lib/types";

const rangeOptions = [7, 15, 30, 90] as const;

type TransactionsExperienceProps = {
  transactions: TransactionLedgerEntry[];
};

export function TransactionsExperience({
  transactions,
}: TransactionsExperienceProps) {
  const [open, setOpen] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState("all");
  const [selectedRange, setSelectedRange] = useState("all");
  const [selectedType, setSelectedType] = useState<TransactionType | "all">("all");
  const monthOptions = useMemo(() => buildMonthOptions(transactions), [transactions]);
  const criteria = useMemo<TransactionFilterCriteria>(() => {
    return {
      monthKey: selectedMonth,
      rangeDays: selectedRange,
      type: selectedType,
    };
  }, [selectedMonth, selectedRange, selectedType]);
  const filteredTransactions = useMemo(() => {
    return filterTransactions(transactions, criteria);
  }, [criteria, transactions]);
  const summary = summarizeTransactions(filteredTransactions);
  const balance = summary.income - summary.expenses;

  function openModal() {
    setOpen(true);
  }

  function closeModal() {
    setOpen(false);
  }

  return (
    <>
      <main className="mx-auto min-h-screen w-full max-w-5xl px-4 pb-32 sm:px-6 lg:px-8">
        <header className="-mx-4 border-b border-slate-100 bg-white px-4 py-3 shadow-sm sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold text-ink">Transações</h1>
              <p className="text-sm text-slate-500">Histórico e filtros</p>
            </div>
          </div>
        </header>

        <div className="mt-4 space-y-5">
          <section className="animate-fade-in rounded-lg bg-white p-4 shadow-soft">
            <div className="mb-4 flex items-center gap-2">
              <Filter size={18} className="text-teal-700" />
              <h2 className="text-lg font-bold text-ink">Filtros</h2>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <label className="block">
                <span className="text-sm font-semibold text-slate-700">Mês</span>
                <select
                  className="mt-1 h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-teal-500 focus:ring-4 focus:ring-teal-100"
                  value={selectedMonth}
                  onChange={(event) => setSelectedMonth(event.target.value)}
                >
                  <option value="all">Todos</option>
                  {monthOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-sm font-semibold text-slate-700">
                  Período
                </span>
                <select
                  className="mt-1 h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-teal-500 focus:ring-4 focus:ring-teal-100"
                  value={selectedRange}
                  onChange={(event) => setSelectedRange(event.target.value)}
                >
                  <option value="all">Todos</option>
                  {rangeOptions.map((days) => (
                    <option key={days} value={String(days)}>
                      Últimos {days} dias
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-sm font-semibold text-slate-700">Tipo</span>
                <select
                  className="mt-1 h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-teal-500 focus:ring-4 focus:ring-teal-100"
                  value={selectedType}
                  onChange={(event) =>
                    setSelectedType(event.target.value as TransactionType | "all")
                  }
                >
                  <option value="all">Todos</option>
                  <option value="income">Recebimentos</option>
                  <option value="expense">Despesas</option>
                </select>
              </label>
            </div>
          </section>

          <section className="grid grid-cols-3 gap-2 sm:gap-3">
            <SummaryCard label="Entradas" value={formatCurrency(summary.income)} />
            <SummaryCard label="Saídas" value={formatCurrency(summary.expenses)} />
            <SummaryCard label="Saldo" value={formatCurrency(balance)} />
          </section>

          <section className="animate-fade-in rounded-lg bg-white p-4 shadow-soft">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <p className="text-sm text-slate-500">
                  {filteredTransactions.length} encontradas
                </p>
                <h2 className="text-lg font-bold text-ink">Lista completa</h2>
              </div>
            </div>

            <TransactionList
              emptyMessage="Nenhuma transação encontrada para os filtros selecionados."
              limit={filteredTransactions.length}
              showInlineAdd={false}
              transactions={filteredTransactions}
            />
          </section>
        </div>
      </main>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end bg-slate-400/30 p-0 backdrop-blur-sm sm:items-center sm:justify-center sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="transaction-page-create-title"
        >
          <div className="animate-slide-up max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-white p-4 shadow-soft sm:max-w-lg sm:rounded-lg">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-teal-700">
                  Nova transação
                </p>
                <h3
                  className="text-xl font-bold text-ink"
                  id="transaction-page-create-title"
                >
                  Adicionar movimentação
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

            <TransactionForm />
          </div>
        </div>
      )}

      <button
        className="fixed bottom-24 right-5 z-40 inline-flex h-16 w-16 items-center justify-center rounded-full bg-teal-600 text-white shadow-soft transition hover:-translate-y-0.5 active:scale-95 lg:bottom-8"
        type="button"
        aria-label="Adicionar transação"
        title="Adicionar transação"
        onClick={openModal}
      >
        <Plus size={28} />
      </button>
    </>
  );
}

type SummaryCardProps = {
  label: string;
  value: string;
};

function SummaryCard({ label, value }: SummaryCardProps) {
  return (
    <div className="min-w-0 rounded-lg bg-white p-3 shadow-soft">
      <p className="truncate text-xs font-semibold text-slate-500">{label}</p>
      <p className="mt-2 truncate text-sm font-bold text-ink sm:text-lg">
        {value}
      </p>
    </div>
  );
}

function buildMonthOptions(transactions: TransactionLedgerEntry[]) {
  const formatter = new Intl.DateTimeFormat("pt-BR", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
  const monthKeys = Array.from(
    new Set(
      transactions.map((transaction) => {
        return transaction.transaction_date.slice(0, 7);
      }),
    ),
  ).sort((first, second) => second.localeCompare(first));

  return monthKeys.map((monthKey) => {
    const date = new Date(`${monthKey}-01T00:00:00Z`);

    return {
      value: monthKey,
      label: formatter.format(date),
    };
  });
}
