import { createClient } from "@/lib/supabase/server";
import { ClienteForm } from "@/components/cliente-form";

export default async function NovoClientePage() {
  const supabase = await createClient();
  const [{ data: bairros }, { data: segmentos }] = await Promise.all([
    supabase.from("bairros").select("*").order("nome"),
    supabase.from("segmentos").select("*").order("nome"),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Novo cliente</h1>
        <p className="mt-1 text-sm text-slate-600">Cadastrar nova pessoa jurídica ou física</p>
      </div>
      <ClienteForm bairros={bairros ?? []} segmentos={segmentos ?? []} />
    </div>
  );
}
