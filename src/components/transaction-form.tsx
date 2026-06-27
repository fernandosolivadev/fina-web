"use client";

import { useMemo, useState } from "react";
import { createTransactionAction } from "@/app/actions";
import { getCategories } from "@/lib/categories";
import type { TransactionType } from "@/lib/types";

type TransactionFormProps = {
  initialDate?: string;
};

export function TransactionForm({ initialDate }: TransactionFormProps) {
  const [type, setType] = useState<TransactionType>("expense");
  const categories = useMemo(() => getCategories(type), [type]);
  const transactionDate = initialDate ?? getToday();

  return (
    <form action={createTransactionAction} className="space-y-4">
      <div>
        <span className="text-sm font-semibold text-slate-700">Tipo</span>
        <div className="mt-1 grid grid-cols-2 rounded-lg bg-slate-100 p-1">
          <button
            className={getTypeButtonClass(type === "expense", "expense")}
            type="button"
            onClick={() => setType("expense")}
          >
            Despesa
          </button>
          <button
            className={getTypeButtonClass(type === "income", "income")}
            type="button"
            onClick={() => setType("income")}
          >
            Recebimento
          </button>
        </div>
        <input name="type" type="hidden" value={type} />
      </div>

      <label className="block">
        <span className="text-sm font-semibold text-slate-700">Descrição</span>
        <input
          className="mt-1 h-12 w-full rounded-lg border border-slate-200 px-3 outline-none focus:border-teal-500 focus:ring-4 focus:ring-teal-100"
          name="description"
          placeholder="Ex.: Aluguel, salário, cartão"
          required
        />
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="text-sm font-semibold text-slate-700">Valor</span>
          <input
            className="mt-1 h-12 w-full rounded-lg border border-slate-200 px-3 outline-none focus:border-teal-500 focus:ring-4 focus:ring-teal-100"
            name="amount"
            type="number"
            min="0.01"
            step="0.01"
            inputMode="decimal"
            placeholder="0,00"
            required
          />
        </label>

        <label className="block">
          <span className="text-sm font-semibold text-slate-700">Data</span>
          <input
            className="mt-1 h-12 w-full rounded-lg border border-slate-200 px-3 outline-none focus:border-teal-500 focus:ring-4 focus:ring-teal-100"
            name="transactionDate"
            type="date"
            defaultValue={transactionDate}
            required
          />
        </label>
      </div>

      <label className="block">
        <span className="text-sm font-semibold text-slate-700">Categoria</span>
        <select
          className="mt-1 h-12 w-full rounded-lg border border-slate-200 bg-white px-3 outline-none focus:border-teal-500 focus:ring-4 focus:ring-teal-100"
          name="category"
          defaultValue={categories[0]}
          required
        >
          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </label>

      <label className="block">
        <span className="text-sm font-semibold text-slate-700">Notas</span>
        <textarea
          className="mt-1 min-h-24 w-full rounded-lg border border-slate-200 px-3 py-3 outline-none focus:border-teal-500 focus:ring-4 focus:ring-teal-100"
          name="notes"
          placeholder="Opcional"
        />
      </label>

      <label className="flex items-center gap-3 rounded-lg border border-slate-200 px-3 py-3">
        <input
          className="h-5 w-5 rounded border-slate-300 text-teal-600"
          name="recurring"
          type="checkbox"
        />
        <span className="text-sm font-semibold text-slate-700">
          Repetir nos próximos meses
        </span>
      </label>

      <button
        className="h-12 w-full rounded-lg bg-teal-600 px-4 font-bold text-white shadow-sm"
        type="submit"
      >
        Adicionar transação
      </button>
    </form>
  );
}

function getToday() {
  return new Date().toISOString().slice(0, 10);
}

function getTypeButtonClass(active: boolean, type: TransactionType) {
  if (active && type === "income") {
    return "h-10 rounded-md bg-white text-sm font-bold text-teal-700 shadow-sm";
  }

  if (active) {
    return "h-10 rounded-md bg-white text-sm font-bold text-rose-600 shadow-sm";
  }

  return "h-10 rounded-md text-sm font-semibold text-slate-500";
}
