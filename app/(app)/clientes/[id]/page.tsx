import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ClienteForm } from "@/components/cliente-form";
import { Card, CardBody, CardHeader, CardTitle, Badge } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/utils";

export default async function ClienteDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const [{ data: cliente }, { data: bairros }, { data: segmentos }, { data: chamados }] = await Promise.all([
    supabase.from("clientes").select("*").eq("id", id).single(),
    supabase.from("bairros").select("*").order("nome"),
    supabase.from("segmentos").select("*").order("nome"),
    supabase
      .from("chamados")
      .select("id, numero, tipo_servico, status, valor, created_at")
      .eq("cliente_id", id)
      .order("created_at", { ascending: false }),
  ]);

  if (!cliente) notFound();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="text-xs font-mono text-slate-500">{cliente.numero_verificador}</div>
          <h1 className="text-2xl font-bold text-slate-900">{cliente.nome}</h1>
          <p className="mt-1 text-sm text-slate-600">Editar dados do cliente</p>
        </div>
        <Link href={`/chamados/novo?cliente=${cliente.id}`}>
          <Button className="w-full md:w-auto" variant="secondary">
            <Plus size={18} /> Novo chamado para este cliente
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader className="flex items-center justify-between">
          <CardTitle>Chamados ({chamados?.length ?? 0})</CardTitle>
          <Link href={`/chamados?cliente=${cliente.id}`} className="text-sm font-medium text-slate-600 hover:text-slate-900">
            Ver tudo
          </Link>
        </CardHeader>
        <CardBody className="p-0">
          {!chamados?.length ? (
            <div className="px-5 py-6 text-sm text-slate-500">Nenhum chamado ainda.</div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {chamados.slice(0, 5).map((c) => (
                <li key={c.id}>
                  <Link href={`/chamados/${c.id}`} className="flex items-center justify-between gap-3 px-5 py-3 hover:bg-slate-50">
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-slate-900">#{c.numero} · {c.tipo_servico}</div>
                      <div className="mt-0.5 text-xs text-slate-500">{formatDate(c.created_at)}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="hidden text-xs text-slate-600 md:inline">{formatCurrency(c.valor as any)}</span>
                      <Badge tone={c.status === "Realizado" ? "green" : c.status === "Em atendimento" ? "blue" : c.status === "Pendente" ? "amber" : "slate"}>
                        {c.status}
                      </Badge>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </CardBody>
      </Card>

      <ClienteForm initial={cliente as any} bairros={bairros ?? []} segmentos={segmentos ?? []} />
    </div>
  );
}
