import { notFound } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { ChamadoForm } from "@/components/chamado-form";

export default async function ChamadoDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const [{ data: chamado }, { data: clientes }, { data: funcionarios }, { data: tiposServico }] = await Promise.all([
    supabase.from("chamados").select("*").eq("id", id).single(),
    supabase.from("clientes").select("id, nome").order("nome"),
    supabase.from("funcionarios").select("id, nome, cargo:cargos(nome)").eq("ativo", true).order("nome"),
    supabase.from("tipos_servico").select("id, nome").eq("ativo", true).order("nome"),
  ]);

  if (!chamado) notFound();

  const { data: cliente } = await supabase
    .from("clientes")
    .select("id, nome, numero_verificador")
    .eq("id", chamado.cliente_id)
    .single();

  return (
    <div className="space-y-6">
      <div>
        <div className="text-xs font-mono text-slate-500">Chamado #{chamado.numero}</div>
        <h1 className="text-2xl font-bold text-slate-900">{chamado.tipo_servico}</h1>
        {cliente && (
          <p className="mt-1 text-sm text-slate-600">
            Cliente:{" "}
            <Link href={`/clientes/${cliente.id}`} className="font-medium text-slate-900 hover:underline">
              {cliente.nome}
            </Link>
            <span className="ml-1 font-mono text-xs text-slate-500">({cliente.numero_verificador})</span>
          </p>
        )}
      </div>
      <ChamadoForm
        initial={chamado as any}
        clientes={clientes ?? []}
        funcionarios={(funcionarios as any) ?? []}
        tiposServico={tiposServico ?? []}
      />
    </div>
  );
}
