import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth-form";
import { isSupabaseConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const configured = isSupabaseConfigured();

  if (configured) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      redirect("/dashboard");
    }
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-5 py-10">
      <section className="space-y-7">
        <div className="space-y-3">
          <p className="text-sm font-semibold uppercase tracking-wide text-teal-700">
            Finance Manager
          </p>
          <h1 className="text-4xl font-bold leading-tight text-ink">
            Controle seu mês antes que ele aconteça.
          </h1>
          <p className="text-base leading-7 text-slate-600">
            Registre recebimentos e despesas, veja o saldo do mês e acompanhe
            projeções futuras em uma experiência pensada para celular.
          </p>
        </div>

        {!configured && (
          <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-900">
            Configure `NEXT_PUBLIC_SUPABASE_URL` e
            `NEXT_PUBLIC_SUPABASE_ANON_KEY` em `.env.local` para ativar login,
            cadastro e persistência.
          </div>
        )}

        <AuthForm disabled={!configured} />
      </section>
    </main>
  );
}
