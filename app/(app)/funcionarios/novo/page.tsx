import { createClient } from "@/lib/supabase/server";
import { FuncionarioForm } from "@/components/funcionario-form";

export default async function NovoFuncionarioPage() {
  const supabase = await createClient();
  const { data: cargos } = await supabase.from("cargos").select("id, nome").eq("ativo", true).order("nome");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Novo funcionário</h1>
        <p className="mt-1 text-sm text-slate-600">Cadastrar novo membro da equipe</p>
      </div>
      <FuncionarioForm cargos={cargos ?? []} />
    </div>
  );
}
