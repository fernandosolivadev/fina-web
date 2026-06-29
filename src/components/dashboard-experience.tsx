"use client";

import {
  ArrowDownRight,
  ArrowUpRight,
  CalendarDays,
  LogOut,
  Plus,
  TrendingUp,
  Wallet,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
import { signOutAction } from "@/app/actions";
import { TransactionForm } from "@/components/transaction-form";
import { TransactionList } from "@/components/transaction-list";
import {
  filterUpcomingTransactions,
  formatCurrency,
} from "@/lib/finance";
import type {
  TransactionLedgerEntry,
  TransactionTypeSummary,
} from "@/lib/types";

const periodOptions = [7, 15, 30, 60] as const;

type DashboardExperienceProps = {
  currentBalance: number;
  currentIncome: number;
  currentExpenses: number;
  currentResult: number;
  transactionTypeSummary: TransactionTypeSummary[];
  transactionLedger: TransactionLedgerEntry[];
  statusMessage: string | null;
};

export function DashboardExperience({
  currentBalance,
  currentIncome,
  currentExpenses,
  currentResult,
  transactionTypeSummary,
  transactionLedger,
  statusMessage,
}: DashboardExperienceProps) {
  const [periodDays, setPeriodDays] = useState<(typeof periodOptions)[number]>(7);
  const [open, setOpen] = useState(false);
  const upcomingTransactions = useMemo(() => {
    return filterUpcomingTransactions(transactionLedger, periodDays);
  }, [periodDays, transactionLedger]);
  const incomeSummary = transactionTypeSummary.find((summary) => {
    return summary.type === "income";
  });
  const expenseSummary = transactionTypeSummary.find((summary) => {
    return summary.type === "expense";
  });
  const incomePercentage = incomeSummary?.percentage ?? 0;
  const expensePercentage = expenseSummary?.percentage ?? 0;
  const chartTotal = transactionTypeSummary.reduce((total, summary) => {
    return total + summary.amount;
  }, 0);

  function openModal() {
    setOpen(true);
  }

  function closeModal() {
    setOpen(false);
  }

  return (
    <>
      <main className="mx-auto min-h-screen w-full max-w-5xl px-4 pb-10 pt-5 sm:px-6 lg:px-8">
        <header className="sticky top-0 z-20 -mx-4 border-b border-white/70 bg-paper/90 px-4 py-4 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-teal-700">
                Dashboard
              </p>
              <h1 className="text-2xl font-bold text-ink">Minhas finanças</h1>
            </div>

            <div className="flex items-center gap-2">
              <button
                className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-ink px-4 text-sm font-bold text-white shadow-soft transition hover:-translate-y-0.5 active:scale-95"
                type="button"
                onClick={openModal}
              >
                <Plus size={18} />
                Nova
              </button>

              <form action={signOutAction}>
                <button
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:border-slate-300 active:scale-95"
                  type="submit"
                  aria-label="Sair"
                  title="Sair"
                >
                  <LogOut size={19} />
                </button>
              </form>
            </div>
          </div>
        </header>

        <div className="mt-5 space-y-5">
          {statusMessage && (
            <div className="rounded-lg border border-teal-100 bg-teal-50 px-4 py-3 text-sm font-medium text-teal-800">
              {statusMessage}
            </div>
          )}

          <section className="animate-fade-in overflow-hidden rounded-lg bg-ink text-white shadow-soft">
            <div className="bg-[radial-gradient(circle_at_top_right,rgba(45,212,191,0.28),transparent_22rem)] p-5 sm:p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-slate-300">
                    Saldo atual
                  </p>
                  <p className="mt-2 text-4xl font-bold sm:text-5xl">
                    {formatCurrency(currentBalance)}
                  </p>
                </div>
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-white/10 text-mint">
                  <Wallet size={24} />
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <MetricPill
                  icon={<ArrowUpRight size={17} />}
                  label="Entradas"
                  value={formatCurrency(currentIncome)}
                  tone="income"
                />
                <MetricPill
                  icon={<ArrowDownRight size={17} />}
                  label="Saídas"
                  value={formatCurrency(currentExpenses)}
                  tone="expense"
                />
                <MetricPill
                  icon={<TrendingUp size={17} />}
                  label="Resultado"
                  value={formatCurrency(currentResult)}
                  tone="balance"
                />
              </div>
            </div>
          </section>

          <section className="grid gap-5 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
            <div className="animate-fade-in rounded-lg bg-white p-5 shadow-soft">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm text-slate-500">Distribuição</p>
                  <h2 className="text-lg font-bold text-ink">Tipos de transação</h2>
                </div>
                <CalendarDays size={20} className="text-amber-600" />
              </div>

              <div className="mt-6 flex flex-col items-center gap-5">
                <div
                  className="relative grid h-48 w-48 place-items-center rounded-full"
                  style={{
                    background: `conic-gradient(#14b8a6 0 ${incomePercentage}%, #fb7185 ${incomePercentage}% ${
                      incomePercentage + expensePercentage
                    }%, #e2e8f0 ${
                      incomePercentage + expensePercentage
                    }% 100%)`,
                  }}
                >
                  <div className="grid h-32 w-32 place-items-center rounded-full bg-white text-center shadow-inner">
                    <div>
                      <p className="text-xs font-semibold uppercase text-slate-400">
                        Total
                      </p>
                      <p className="text-xl font-bold text-ink">
                        {formatCurrency(chartTotal)}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="w-full space-y-3">
                  {transactionTypeSummary.map((summary) => (
                    <TypeLegendItem key={summary.type} summary={summary} />
                  ))}
                </div>
              </div>
            </div>

            <section className="animate-fade-in rounded-lg bg-white p-4 shadow-soft">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-sm text-slate-500">Agenda financeira</p>
                  <h2 className="text-lg font-bold text-ink">
                    Próximas transações
                  </h2>
                </div>

                <div className="grid grid-cols-4 gap-1 rounded-lg bg-slate-100 p-1">
                  {periodOptions.map((days) => (
                    <button
                      className={getPeriodButtonClass(periodDays === days)}
                      key={days}
                      type="button"
                      onClick={() => setPeriodDays(days)}
                    >
                      {days}d
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-4">
                <TransactionList
                  transactions={upcomingTransactions}
                  emptyMessage={`Nenhuma transação nos próximos ${periodDays} dias.`}
                  limit={20}
                  showInlineAdd={false}
                />
              </div>
            </section>
          </section>
        </div>
      </main>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end bg-slate-950/45 p-0 backdrop-blur-sm sm:items-center sm:justify-center sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-transaction-title"
        >
          <div className="animate-slide-up max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-white p-4 shadow-soft sm:max-w-lg sm:rounded-lg">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-teal-700">
                  Nova transação
                </p>
                <h3 className="text-xl font-bold text-ink" id="create-transaction-title">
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
    </>
  );
}

type MetricPillProps = {
  icon: React.ReactNode;
  label: string;
  value: string;
  tone: "income" | "expense" | "balance";
};

function MetricPill({ icon, label, value, tone }: MetricPillProps) {
  return (
    <div className="rounded-lg bg-white/10 p-3 transition duration-200 hover:bg-white/15">
      <div className="flex items-center gap-2">
        <span className={getMetricIconClass(tone)}>{icon}</span>
        <p className="text-xs font-medium text-slate-300">{label}</p>
      </div>
      <p className="mt-2 text-lg font-bold">{value}</p>
    </div>
  );
}

type TypeLegendItemProps = {
  summary: TransactionTypeSummary;
};

function TypeLegendItem({ summary }: TypeLegendItemProps) {
  return (
    <div className="rounded-lg border border-slate-100 p-3">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className={getLegendDotClass(summary.type)} />
          <span className="font-semibold text-ink">{summary.label}</span>
        </div>
        <span className="text-sm font-bold text-slate-700">
          {summary.percentage}%
        </span>
      </div>
      <div className="mt-2 flex items-center justify-between gap-3 text-sm text-slate-500">
        <span>{formatCurrency(summary.amount)}</span>
      </div>
    </div>
  );
}

function getMetricIconClass(tone: MetricPillProps["tone"]) {
  if (tone === "income") {
    return "text-mint";
  }

  if (tone === "expense") {
    return "text-coral";
  }

  return "text-amber";
}

function getLegendDotClass(type: TransactionTypeSummary["type"]) {
  if (type === "income") {
    return "h-3 w-3 rounded-full bg-teal-500";
  }

  return "h-3 w-3 rounded-full bg-rose-400";
}

function getPeriodButtonClass(active: boolean) {
  if (active) {
    return "h-9 rounded-md bg-white px-3 text-sm font-bold text-ink shadow-sm";
  }

  return "h-9 rounded-md px-3 text-sm font-semibold text-slate-500 transition hover:bg-white/70 hover:text-ink";
}
