import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { FuncionarioForm } from "@/components/funcionario-form";

export default async function FuncionarioDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const [{ data: funcionario }, { data: cargos }] = await Promise.all([
    supabase.from("funcionarios").select("*").eq("id", id).single(),
    supabase.from("cargos").select("id, nome").eq("ativo", true).order("nome"),
  ]);

  if (!funcionario) notFound();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{funcionario.nome}</h1>
        <p className="mt-1 text-sm text-slate-600">Editar dados do funcionário</p>
      </div>
      <FuncionarioForm initial={funcionario as any} cargos={cargos ?? []} />
    </div>
  );
}
