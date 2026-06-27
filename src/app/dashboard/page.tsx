import { redirect } from "next/navigation";
import { CalendarDays, LogOut, Plus } from "lucide-react";
import { deleteTransactionAction, signOutAction } from "@/app/actions";
import { TransactionForm } from "@/components/transaction-form";
import { isSupabaseConfigured } from "@/lib/env";
import {
  buildMonthlyProjections,
  formatCurrency,
  getCurrentMonthTransactions,
  summarizeTransactions,
} from "@/lib/finance";
import { createClient } from "@/lib/supabase/server";
import type { Transaction } from "@/lib/types";

type DashboardPageProps = {
  searchParams: Promise<{
    created?: string;
    deleted?: string;
    error?: string;
  }>;
};

export const dynamic = "force-dynamic";

function getStatusMessage(params: Awaited<DashboardPageProps["searchParams"]>) {
  if (params.created) {
    return "Transação adicionada.";
  }

  if (params.deleted) {
    return "Transação removida.";
  }

  if (params.error === "invalid-transaction") {
    return "Revise os dados da transação.";
  }

  if (params.error) {
    return "Não foi possível concluir a operação.";
  }

  return null;
}

function getProjectionBadgeClass(balance: number) {
  if (balance >= 0) {
    return "rounded-full bg-teal-100 px-2 py-1 text-xs font-semibold text-teal-800";
  }

  return "rounded-full bg-rose-100 px-2 py-1 text-xs font-semibold text-rose-700";
}

function getTransactionAmountClass(transaction: Transaction) {
  if (transaction.type === "income") {
    return "font-bold text-teal-700";
  }

  return "font-bold text-rose-600";
}

function getTransactionAmountPrefix(transaction: Transaction) {
  if (transaction.type === "income") {
    return "+";
  }

  return "-";
}

export default async function DashboardPage({ searchParams }: DashboardPageProps) {
  if (!isSupabaseConfigured()) {
    redirect("/login");
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data, error } = await supabase
    .from("transactions")
    .select("*")
    .eq("user_id", user.id)
    .order("transaction_date", { ascending: false })
    .limit(120);

  if (error) {
    throw new Error("Failed to load transactions.");
  }

  const transactions = (data ?? []) as Transaction[];
  const currentMonthTransactions = getCurrentMonthTransactions(transactions);
  const currentSummary = summarizeTransactions(currentMonthTransactions);
  const currentBalance = currentSummary.income - currentSummary.expenses;
  const projections = buildMonthlyProjections(transactions);
  const params = await searchParams;
  const statusMessage = getStatusMessage(params);

  return (
    <main className="mx-auto min-h-screen w-full max-w-5xl px-4 pb-24 pt-5 sm:px-6 lg:px-8">
      <header className="sticky top-0 z-20 -mx-4 border-b border-white/70 bg-paper/90 px-4 py-4 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-teal-700">
              Dashboard
            </p>
            <h1 className="text-2xl font-bold text-ink">Minhas finanças</h1>
          </div>

          <form action={signOutAction}>
            <button
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm"
              type="submit"
              aria-label="Sair"
              title="Sair"
            >
              <LogOut size={19} />
            </button>
          </form>
        </div>
      </header>

      <div className="mt-5 space-y-5">
        {statusMessage && (
          <div className="rounded-lg border border-teal-100 bg-teal-50 px-4 py-3 text-sm font-medium text-teal-800">
            {statusMessage}
          </div>
        )}

        <section className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-lg bg-white p-4 shadow-soft">
            <p className="text-sm text-slate-500">Recebimentos do mês</p>
            <p className="mt-2 text-2xl font-bold text-teal-700">
              {formatCurrency(currentSummary.income)}
            </p>
          </div>
          <div className="rounded-lg bg-white p-4 shadow-soft">
            <p className="text-sm text-slate-500">Despesas do mês</p>
            <p className="mt-2 text-2xl font-bold text-rose-600">
              {formatCurrency(currentSummary.expenses)}
            </p>
          </div>
          <div className="rounded-lg bg-ink p-4 text-white shadow-soft">
            <p className="text-sm text-slate-300">Saldo previsto</p>
            <p className="mt-2 text-2xl font-bold">
              {formatCurrency(currentBalance)}
            </p>
          </div>
        </section>

        <section className="grid gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <div className="rounded-lg bg-white p-4 shadow-soft">
            <div className="mb-4 flex items-center gap-2">
              <Plus size={18} className="text-teal-700" />
              <h2 className="text-lg font-bold text-ink">Nova transação</h2>
            </div>
            <TransactionForm />
          </div>

          <div className="space-y-5">
            <section className="rounded-lg bg-white p-4 shadow-soft">
              <div className="mb-4 flex items-center gap-2">
                <CalendarDays size={18} className="text-amber-600" />
                <h2 className="text-lg font-bold text-ink">Projeção mensal</h2>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {projections.map((projection) => (
                  <article
                    className="rounded-lg border border-slate-100 bg-slate-50 p-4"
                    key={projection.key}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <p className="font-semibold capitalize text-ink">
                        {projection.label}
                      </p>
                      <span className={getProjectionBadgeClass(projection.balance)}>
                        {formatCurrency(projection.balance)}
                      </span>
                    </div>
                    <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
                      <div>
                        <p className="text-slate-500">Entradas</p>
                        <p className="font-semibold text-teal-700">
                          {formatCurrency(projection.income)}
                        </p>
                      </div>
                      <div>
                        <p className="text-slate-500">Saídas</p>
                        <p className="font-semibold text-rose-600">
                          {formatCurrency(projection.expenses)}
                        </p>
                      </div>
                    </div>
                    <p className="mt-3 text-sm text-slate-600">
                      Acumulado:{" "}
                      <strong className="text-ink">
                        {formatCurrency(projection.projectedBalance)}
                      </strong>
                    </p>
                  </article>
                ))}
              </div>
            </section>

            <section className="rounded-lg bg-white p-4 shadow-soft">
              <h2 className="text-lg font-bold text-ink">Últimas transações</h2>
              <div className="mt-4 space-y-3">
                {transactions.length === 0 && (
                  <p className="rounded-lg border border-dashed border-slate-300 p-4 text-sm text-slate-500">
                    Nenhuma transação registrada ainda.
                  </p>
                )}

                {transactions.slice(0, 12).map((transaction) => (
                  <article
                    className="flex items-center justify-between gap-3 rounded-lg border border-slate-100 p-3"
                    key={transaction.id}
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-ink">
                        {transaction.description}
                      </p>
                      <p className="text-sm text-slate-500">
                        {transaction.category} ·{" "}
                        {new Date(transaction.transaction_date).toLocaleDateString(
                          "pt-BR",
                          { timeZone: "UTC" },
                        )}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <p className={getTransactionAmountClass(transaction)}>
                        {getTransactionAmountPrefix(transaction)}
                        {formatCurrency(Number(transaction.amount))}
                      </p>
                      <form action={deleteTransactionAction}>
                        <input
                          name="transactionId"
                          type="hidden"
                          value={transaction.id}
                        />
                        <button
                          className="rounded-md px-2 py-1 text-xs font-semibold text-slate-500 hover:bg-slate-100"
                          type="submit"
                        >
                          Remover
                        </button>
                      </form>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          </div>
        </section>
      </div>
    </main>
  );
}
