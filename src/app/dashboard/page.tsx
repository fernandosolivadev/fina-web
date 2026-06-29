import { redirect } from "next/navigation";
import {
  ArrowDownRight,
  ArrowUpRight,
  CalendarDays,
  Landmark,
  LogOut,
  Plus,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { signOutAction } from "@/app/actions";
import { MobileNavigation } from "@/components/mobile-navigation";
import { TransactionList } from "@/components/transaction-list";
import { TransactionForm } from "@/components/transaction-form";
import { isSupabaseConfigured } from "@/lib/env";
import {
  buildCategorySummary,
  buildTransactionLedger,
  buildMonthlyProjections,
  formatCurrency,
  getCashflowRatio,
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
  const transactionLedger = buildTransactionLedger(transactions);
  const totalBalance = transactionLedger[0]?.runningBalance ?? 0;
  const categorySummary = buildCategorySummary(currentMonthTransactions);
  const cashflowRatio = getCashflowRatio(
    currentSummary.income,
    currentSummary.expenses,
  );
  const params = await searchParams;
  const statusMessage = getStatusMessage(params);

  return (
    <main className="mx-auto min-h-screen w-full max-w-6xl px-4 pb-32 pt-5 sm:px-6 lg:px-8 lg:pb-24">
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
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:border-slate-300 active:scale-95"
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

        <section
          className="animate-fade-in grid gap-4 lg:grid-cols-[minmax(0,1.25fr)_minmax(320px,0.75fr)]"
          id="overview"
        >
          <div className="overflow-hidden rounded-lg bg-ink text-white shadow-soft transition duration-300 hover:-translate-y-1">
            <div className="bg-[radial-gradient(circle_at_top_right,rgba(45,212,191,0.28),transparent_22rem)] p-5 sm:p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-slate-300">
                    Saldo atual
                  </p>
                  <p className="mt-2 text-4xl font-bold tracking-normal sm:text-5xl">
                    {formatCurrency(totalBalance)}
                  </p>
                </div>
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-white/10 text-mint">
                  <Wallet size={24} />
                </div>
              </div>

              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                <MetricPill
                  icon={<ArrowUpRight size={17} />}
                  label="Entradas"
                  value={formatCurrency(currentSummary.income)}
                  tone="income"
                />
                <MetricPill
                  icon={<ArrowDownRight size={17} />}
                  label="Saídas"
                  value={formatCurrency(currentSummary.expenses)}
                  tone="expense"
                />
                <MetricPill
                  icon={<TrendingUp size={17} />}
                  label="Resultado"
                  value={formatCurrency(currentBalance)}
                  tone="balance"
                />
              </div>
            </div>
          </div>

          <section className="rounded-lg bg-white p-5 shadow-soft transition duration-300 hover:-translate-y-1">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm text-slate-500">Fluxo do mês</p>
                <h2 className="text-lg font-bold text-ink">Entrada vs saída</h2>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                <Landmark size={20} />
              </div>
            </div>

            <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-teal-500"
                style={{ width: `${cashflowRatio.incomePercentage}%` }}
              />
            </div>
            <div className="mt-3 flex items-center justify-between text-sm">
              <span className="font-medium text-teal-700">
                {cashflowRatio.incomePercentage}% entradas
              </span>
              <span className="font-medium text-rose-600">
                {cashflowRatio.expensePercentage}% saídas
              </span>
            </div>
          </section>
        </section>

        <section className="grid gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <div
            className="animate-fade-in rounded-lg bg-white p-4 shadow-soft lg:sticky lg:top-24 lg:self-start"
            id="create"
          >
            <div className="mb-4 flex items-center gap-2">
              <Plus size={18} className="text-teal-700" />
              <h2 className="text-lg font-bold text-ink">Nova transação</h2>
            </div>
            <TransactionForm />
          </div>

          <div className="space-y-5">
            <section
              className="animate-fade-in rounded-lg bg-white p-4 shadow-soft"
              id="insights"
            >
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
                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-white">
                      <div
                        className={getProjectionBarClass(projection.balance)}
                        style={{ width: `${getProjectionBarWidth(projection)}%` }}
                      />
                    </div>
                  </article>
                ))}
              </div>
            </section>

            <section className="animate-fade-in rounded-lg bg-white p-4 shadow-soft">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm text-slate-500">Despesas do mês</p>
                  <h2 className="text-lg font-bold text-ink">Categorias</h2>
                </div>
              </div>

              <div className="space-y-3">
                {categorySummary.length === 0 && (
                  <p className="rounded-lg border border-dashed border-slate-300 p-4 text-sm text-slate-500">
                    Nenhuma despesa registrada neste mês.
                  </p>
                )}

                {categorySummary.slice(0, 5).map((category) => (
                  <div key={category.category}>
                    <div className="flex items-center justify-between gap-3 text-sm">
                      <span className="font-semibold text-ink">
                        {category.category}
                      </span>
                      <span className="text-slate-500">
                        {formatCurrency(category.amount)}
                      </span>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-coral"
                        style={{ width: `${category.percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section
              className="animate-fade-in rounded-lg bg-white p-4 shadow-soft"
              id="transactions"
            >
              <h2 className="text-lg font-bold text-ink">Últimas transações</h2>
              <div className="mt-4">
                <TransactionList transactions={transactionLedger} />
              </div>
            </section>
          </div>
        </section>
      </div>
      <MobileNavigation />
    </main>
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

function getMetricIconClass(tone: MetricPillProps["tone"]) {
  if (tone === "income") {
    return "text-mint";
  }

  if (tone === "expense") {
    return "text-coral";
  }

  return "text-amber";
}

function getProjectionBarClass(balance: number) {
  if (balance >= 0) {
    return "h-full rounded-full bg-teal-500";
  }

  return "h-full rounded-full bg-rose-500";
}

function getProjectionBarWidth(projection: {
  income: number;
  expenses: number;
}) {
  const total = projection.income + projection.expenses;

  if (total === 0) {
    return 8;
  }

  return Math.max(8, Math.round((projection.income / total) * 100));
}
