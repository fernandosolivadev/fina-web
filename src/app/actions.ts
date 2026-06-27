"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { authSchema, transactionSchema } from "@/lib/validation";

export type ActionState = {
  error?: string;
  success?: string;
};

function getFormValue(formData: FormData, key: string) {
  const value = formData.get(key);

  if (typeof value !== "string") {
    return "";
  }

  return value;
}

export async function signInAction(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = authSchema.safeParse({
    email: getFormValue(formData, "email"),
    password: getFormValue(formData, "password"),
  });

  if (!parsed.success) {
    return { error: "Informe um e-mail válido e uma senha com pelo menos 6 caracteres." };
  }

  if (!isSupabaseConfigured()) {
    return { error: "Configure o Supabase antes de entrar." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);

  if (error) {
    return { error: "Não foi possível entrar. Verifique suas credenciais." };
  }

  redirect("/dashboard");
}

export async function signUpAction(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = authSchema.safeParse({
    email: getFormValue(formData, "email"),
    password: getFormValue(formData, "password"),
  });

  if (!parsed.success) {
    return { error: "Informe um e-mail válido e uma senha com pelo menos 6 caracteres." };
  }

  if (!isSupabaseConfigured()) {
    return { error: "Configure o Supabase antes de criar uma conta." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signUp(parsed.data);

  if (error) {
    return { error: "Não foi possível criar a conta. Tente outro e-mail." };
  }

  return { success: "Conta criada. Confirme o e-mail se o Supabase exigir confirmação." };
}

export async function signOutAction() {
  if (!isSupabaseConfigured()) {
    redirect("/login");
  }

  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

export async function createTransactionAction(formData: FormData) {
  const parsed = transactionSchema.safeParse({
    type: getFormValue(formData, "type"),
    description: getFormValue(formData, "description"),
    category: getFormValue(formData, "category"),
    amount: getFormValue(formData, "amount"),
    transactionDate: getFormValue(formData, "transactionDate"),
    recurring: formData.get("recurring") === "on",
    notes: getFormValue(formData, "notes"),
  });

  if (!parsed.success) {
    redirect("/dashboard?error=invalid-transaction");
  }

  if (!isSupabaseConfigured()) {
    redirect("/login?error=missing-supabase");
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { error } = await supabase.from("transactions").insert({
    user_id: user.id,
    type: parsed.data.type,
    description: parsed.data.description,
    category: parsed.data.category,
    amount: parsed.data.amount,
    transaction_date: parsed.data.transactionDate,
    recurring: parsed.data.recurring,
    notes: parsed.data.notes ?? null,
  });

  if (error) {
    redirect("/dashboard?error=create-failed");
  }

  revalidatePath("/dashboard");
  redirect("/dashboard?created=1");
}

export async function deleteTransactionAction(formData: FormData) {
  const transactionId = getFormValue(formData, "transactionId");

  if (!transactionId) {
    redirect("/dashboard?error=delete-failed");
  }

  if (!isSupabaseConfigured()) {
    redirect("/login?error=missing-supabase");
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("transactions")
    .delete()
    .eq("id", transactionId);

  if (error) {
    redirect("/dashboard?error=delete-failed");
  }

  revalidatePath("/dashboard");
  redirect("/dashboard?deleted=1");
}
