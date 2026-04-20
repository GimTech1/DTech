import { createClient } from "@/lib/supabase/server";
import { ChamadoForm } from "@/components/chamado-form";

export default async function NovoChamadoPage({
  searchParams,
}: {
  searchParams: Promise<{ cliente?: string }>;
}) {
  const { cliente } = await searchParams;
  const supabase = await createClient();

  const [{ data: clientes }, { data: funcionarios }, { data: tiposServico }] = await Promise.all([
    supabase.from("clientes").select("id, nome").order("nome"),
    supabase.from("funcionarios").select("id, nome, cargo:cargos(nome)").eq("ativo", true).order("nome"),
    supabase.from("tipos_servico").select("id, nome").eq("ativo", true).order("nome"),
  ]);

  const initial = cliente
    ? {
        cliente_id: cliente,
        tipo_servico: tiposServico?.[0]?.nome ?? "",
        tipo_servico_id: tiposServico?.[0]?.id ?? null,
        status: "Aberto" as const,
        situacao_pagamento: "Pendente" as const,
      }
    : undefined;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Novo chamado</h1>
        <p className="mt-1 text-sm text-slate-600">Registrar novo atendimento / orçamento</p>
      </div>
      <ChamadoForm
        initial={initial}
        clientes={clientes ?? []}
        funcionarios={(funcionarios as any) ?? []}
        tiposServico={tiposServico ?? []}
      />
    </div>
  );
}
