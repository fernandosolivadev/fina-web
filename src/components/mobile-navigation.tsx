"use client";

import {
  BarChart3,
  Home,
  ListChecks,
  PencilLine,
  Plus,
  Sparkles,
  X,
} from "lucide-react";
import { useState } from "react";
import { TransactionForm } from "@/components/transaction-form";

const navItems = [
  {
    href: "#overview",
    label: "Resumo",
    icon: Home,
  },
  {
    href: "#insights",
    label: "Análise",
    icon: BarChart3,
  },
  {
    href: "#transactions",
    label: "Histórico",
    icon: ListChecks,
  },
  {
    href: "#create",
    label: "Criar",
    icon: PencilLine,
  },
] as const;

export function MobileNavigation() {
  const [open, setOpen] = useState(false);

  function openModal() {
    setOpen(true);
  }

  function closeModal() {
    setOpen(false);
  }

  return (
    <>
      <nav
        className="fixed inset-x-0 bottom-0 z-40 border-t border-white/80 bg-white/90 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 shadow-[0_-16px_35px_rgba(15,23,42,0.12)] backdrop-blur-xl lg:hidden"
        aria-label="Navegação principal"
      >
        <div className="mx-auto grid max-w-md grid-cols-[1fr_1fr_72px_1fr_1fr] items-center gap-2">
          {navItems.slice(0, 2).map((item) => (
            <NavLink key={item.href} item={item} />
          ))}

          <button
            className="-mt-8 inline-flex h-16 w-16 items-center justify-center rounded-full bg-ink text-white shadow-soft transition duration-200 ease-out hover:-translate-y-0.5 active:scale-95"
            type="button"
            aria-label="Adicionar transação"
            title="Adicionar transação"
            onClick={openModal}
          >
            <Plus size={26} />
          </button>

          {navItems.slice(2).map((item) => (
            <NavLink key={item.href} item={item} />
          ))}
        </div>
      </nav>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end bg-slate-950/45 p-0 backdrop-blur-sm sm:items-center sm:justify-center sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="quick-transaction-title"
        >
          <div className="animate-slide-up max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-white p-4 shadow-soft sm:max-w-lg sm:rounded-lg">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <p className="flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-teal-700">
                  <Sparkles size={14} />
                  Ação rápida
                </p>
                <h3 className="text-xl font-bold text-ink" id="quick-transaction-title">
                  Nova transação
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

type NavLinkProps = {
  item: (typeof navItems)[number];
};

function NavLink({ item }: NavLinkProps) {
  const Icon = item.icon;

  return (
    <a
      className="flex h-12 flex-col items-center justify-center gap-1 rounded-lg text-xs font-semibold text-slate-500 transition duration-200 hover:bg-slate-50 hover:text-ink active:scale-95"
      href={item.href}
    >
      <Icon size={19} />
      <span>{item.label}</span>
    </a>
  );
}
