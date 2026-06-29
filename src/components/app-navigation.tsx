"use client";

import { Home, ListChecks, LogOut } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOutAction } from "@/app/actions";

const navItems = [
  {
    href: "/dashboard",
    label: "Resumo",
    icon: Home,
  },
  {
    href: "/transactions",
    label: "Transações",
    icon: ListChecks,
  },
] as const;

export function AppNavigation() {
  const pathname = usePathname();

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-100 bg-white/95 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 shadow-[0_-14px_32px_rgba(15,23,42,0.08)] backdrop-blur"
      aria-label="Navegação inferior"
    >
      <div className="mx-auto grid max-w-md grid-cols-3 gap-2">
        {navItems.map((item) => (
          <NavigationLink
            active={pathname === item.href}
            href={item.href}
            icon={<item.icon size={19} />}
            key={item.href}
            label={item.label}
          />
        ))}

        <form action={signOutAction}>
          <button
            className="flex h-12 w-full flex-col items-center justify-center gap-1 rounded-lg text-xs font-semibold text-slate-500 transition hover:bg-slate-50 hover:text-ink active:scale-95"
            type="submit"
          >
            <LogOut size={19} />
            <span>Sair</span>
          </button>
        </form>
      </div>
    </nav>
  );
}

type NavigationLinkProps = {
  active: boolean;
  href: string;
  icon: React.ReactNode;
  label: string;
};

function NavigationLink({ active, href, icon, label }: NavigationLinkProps) {
  return (
    <Link className={getLinkClass(active)} href={href}>
      {icon}
      <span>{label}</span>
    </Link>
  );
}

function getLinkClass(active: boolean) {
  if (active) {
    return "flex h-12 flex-col items-center justify-center gap-1 rounded-lg bg-teal-50 text-xs font-bold text-teal-700 transition active:scale-95";
  }

  return "flex h-12 flex-col items-center justify-center gap-1 rounded-lg text-xs font-semibold text-slate-500 transition hover:bg-slate-50 hover:text-ink active:scale-95";
}
