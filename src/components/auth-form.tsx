"use client";

import { useActionState, useState } from "react";
import { signInAction, signUpAction, type ActionState } from "@/app/actions";

const initialState: ActionState = {};

type AuthFormProps = {
  disabled?: boolean;
};

export function AuthForm({ disabled = false }: AuthFormProps) {
  const [mode, setMode] = useState<"signIn" | "signUp">("signIn");
  const [signInState, signInFormAction, isSigningIn] = useActionState(
    signInAction,
    initialState,
  );
  const [signUpState, signUpFormAction, isSigningUp] = useActionState(
    signUpAction,
    initialState,
  );

  const isSignIn = mode === "signIn";
  let state = signUpState;
  let action = signUpFormAction;
  let pending = isSigningUp;

  if (isSignIn) {
    state = signInState;
    action = signInFormAction;
    pending = isSigningIn;
  }

  return (
    <div className="rounded-lg bg-white p-4 shadow-soft">
      <div className="grid grid-cols-2 rounded-lg bg-slate-100 p-1">
        <button
          className={getModeButtonClass(isSignIn)}
          type="button"
          onClick={() => setMode("signIn")}
        >
          Entrar
        </button>
        <button
          className={getModeButtonClass(!isSignIn)}
          type="button"
          onClick={() => setMode("signUp")}
        >
          Criar conta
        </button>
      </div>

      <form action={action} className="mt-5 space-y-4">
        <label className="block">
          <span className="text-sm font-semibold text-slate-700">E-mail</span>
          <input
            className="mt-1 h-12 w-full rounded-lg border border-slate-200 px-3 text-base outline-none focus:border-teal-500 focus:ring-4 focus:ring-teal-100"
            name="email"
            type="email"
            autoComplete="email"
            required
          />
        </label>

        <label className="block">
          <span className="text-sm font-semibold text-slate-700">Senha</span>
          <input
            className="mt-1 h-12 w-full rounded-lg border border-slate-200 px-3 text-base outline-none focus:border-teal-500 focus:ring-4 focus:ring-teal-100"
            name="password"
            type="password"
            autoComplete={getPasswordAutocomplete(isSignIn)}
            minLength={6}
            required
          />
        </label>

        {state.error && (
          <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700">
            {state.error}
          </p>
        )}

        {state.success && (
          <p className="rounded-lg bg-teal-50 px-3 py-2 text-sm font-medium text-teal-800">
            {state.success}
          </p>
        )}

        <button
          className="h-12 w-full rounded-lg bg-teal-600 px-4 font-bold text-white shadow-sm disabled:cursor-not-allowed disabled:opacity-70"
          type="submit"
          disabled={pending || disabled}
        >
          {getSubmitLabel(pending, isSignIn)}
        </button>
      </form>
    </div>
  );
}

function getModeButtonClass(active: boolean) {
  if (active) {
    return "h-10 rounded-md bg-white text-sm font-bold text-ink shadow-sm";
  }

  return "h-10 rounded-md text-sm font-semibold text-slate-500";
}

function getPasswordAutocomplete(isSignIn: boolean) {
  if (isSignIn) {
    return "current-password";
  }

  return "new-password";
}

function getSubmitLabel(pending: boolean, isSignIn: boolean) {
  if (pending) {
    return "Aguarde...";
  }

  if (isSignIn) {
    return "Entrar";
  }

  return "Criar conta";
}
