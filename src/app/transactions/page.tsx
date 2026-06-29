import { redirect } from "next/navigation";
import { AppNavigation } from "@/components/app-navigation";
import { TransactionsExperience } from "@/components/transactions-experience";
import { isSupabaseConfigured } from "@/lib/env";
import { buildTransactionLedger } from "@/lib/finance";
import { createClient } from "@/lib/supabase/server";
import type { Transaction } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function TransactionsPage() {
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
    .limit(500);

  if (error) {
    throw new Error("Failed to load transactions.");
  }

  const transactions = (data ?? []) as Transaction[];
  const transactionLedger = buildTransactionLedger(transactions);

  return (
    <>
      <TransactionsExperience transactions={transactionLedger} />
      <AppNavigation />
    </>
  );
}
