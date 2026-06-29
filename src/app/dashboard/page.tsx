import { redirect } from "next/navigation";
import { AppNavigation } from "@/components/app-navigation";
import { DashboardExperience } from "@/components/dashboard-experience";
import { isSupabaseConfigured } from "@/lib/env";
import {
  buildTransactionLedger,
  buildTransactionTypeSummary,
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
  const transactionLedger = buildTransactionLedger(transactions);
  const totalBalance = transactionLedger[0]?.runningBalance ?? 0;
  const transactionTypeSummary = buildTransactionTypeSummary(transactions);
  const params = await searchParams;
  const statusMessage = getStatusMessage(params);

  return (
    <>
      <DashboardExperience
        currentBalance={totalBalance}
        currentIncome={currentSummary.income}
        currentExpenses={currentSummary.expenses}
        currentResult={currentBalance}
        transactionTypeSummary={transactionTypeSummary}
        transactionLedger={transactionLedger}
        statusMessage={statusMessage}
      />
      <AppNavigation />
    </>
  );
}
