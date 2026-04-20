import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { Card, CardBody, Badge } from "@/components/ui/card";
import { Plus } from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

const STATUSES = ["Aberto", "Em atendimento", "Realizado", "Pendente"] as const;

export default async function ChamadosPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; cliente?: string; q?: string }>;
}) {
  const { status, cliente, q } = await searchParams;
  const supabase = await createClient();

  let query = supabase
    .from("chamados")
    .select("id, numero, tipo_servico, descricao, status, situacao_pagamento, valor, created_at, cliente:clientes(id, nome)")
    .order("created_at", { ascending: false });

  if (status) query = query.eq("status", status);
  if (cliente) query = query.eq("cliente_id", cliente);
  if (q) query = query.ilike("tipo_servico", `%${q}%`);

  const { data: chamados } = await query;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Chamados</h1>
          <p className="mt-1 text-sm text-slate-600">{chamados?.length ?? 0} chamado(s)</p>
        </div>
        <Link href="/chamados/novo">
          <Button className="w-full md:w-auto"><Plus size={18} /> Novo chamado</Button>
        </Link>
      </div>

      {/* Filtros por status (chips) */}
      <div className="flex flex-wrap gap-2">
        <FilterChip href="/chamados" active={!status}>Todos</FilterChip>
        {STATUSES.map((s) => (
          <FilterChip key={s} href={`/chamados?status=${encodeURIComponent(s)}`} active={status === s}>
            {s}
          </FilterChip>
        ))}
      </div>

      {!chamados?.length ? (
        <Card>
          <CardBody className="py-12 text-center text-sm text-slate-500">
            Nenhum chamado encontrado.{" "}
            <Link href="/chamados/novo" className="font-medium text-slate-900 underline">
              Criar o primeiro
            </Link>
          </CardBody>
        </Card>
      ) : (
        <>
          {/* Mobile */}
          <div className="space-y-2 md:hidden">
            {chamados.map((c: any) => (
              <Link key={c.id} href={`/chamados/${c.id}`}>
                <Card className="transition-shadow active:shadow-md">
                  <CardBody>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-mono text-slate-500">#{c.numero}</div>
                        <div className="truncate font-medium text-slate-900">{c.cliente?.nome ?? "—"}</div>
                        <div className="mt-0.5 truncate text-xs text-slate-600">{c.tipo_servico}</div>
                        <div className="mt-1 text-xs text-slate-500">{formatDate(c.created_at)}</div>
                      </div>
                      <div className="flex flex-col items-end gap-1.5">
                        <StatusBadge status={c.status} />
                        <span className="text-xs text-slate-600">{formatCurrency(c.valor as any)}</span>
                      </div>
                    </div>
                  </CardBody>
                </Card>
              </Link>
            ))}
          </div>

          {/* Desktop */}
          <Card className="hidden md:block">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-3">#</th>
                    <th className="px-5 py-3">Cliente</th>
                    <th className="px-5 py-3">Serviço</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3">Pagamento</th>
                    <th className="px-5 py-3 text-right">Valor</th>
                    <th className="px-5 py-3">Abertura</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {chamados.map((c: any) => (
                    <tr key={c.id} className="hover:bg-slate-50">
                      <td className="px-5 py-3 font-mono text-xs text-slate-500">#{c.numero}</td>
                      <td className="px-5 py-3">
                        <Link href={`/chamados/${c.id}`} className="font-medium text-slate-900 hover:underline">
                          {c.cliente?.nome ?? "—"}
                        </Link>
                      </td>
                      <td className="px-5 py-3 text-slate-600">{c.tipo_servico}</td>
                      <td className="px-5 py-3"><StatusBadge status={c.status} /></td>
                      <td className="px-5 py-3">
                        <Badge tone={c.situacao_pagamento === "Pago" ? "green" : c.situacao_pagamento === "Parcial" ? "amber" : "slate"}>
                          {c.situacao_pagamento ?? "—"}
                        </Badge>
                      </td>
                      <td className="px-5 py-3 text-right text-slate-600">{formatCurrency(c.valor as any)}</td>
                      <td className="px-5 py-3 text-slate-600">{formatDate(c.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}
    </div>
  );
}

function FilterChip({ href, active, children }: { href: string; active?: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className={
        "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors " +
        (active
          ? "border-slate-900 bg-slate-900 text-white"
          : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50")
      }
    >
      {children}
    </Link>
  );
}

function StatusBadge({ status }: { status: string }) {
  const tone =
    status === "Realizado" ? "green"
    : status === "Em atendimento" ? "blue"
    : status === "Pendente" ? "amber"
    : "slate";
  return <Badge tone={tone as any}>{status}</Badge>;
}
