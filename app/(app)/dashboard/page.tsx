import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Card, CardBody, CardHeader, CardTitle, Badge } from "@/components/ui/card";
import { Users, Wrench, CheckCircle2, Clock } from "lucide-react";
import { formatDate } from "@/lib/utils";

export default async function DashboardPage() {
  const supabase = await createClient();

  const [
    { count: totalClientes },
    { count: totalChamados },
    { count: chamadosAbertos },
    { count: chamadosRealizados },
    { data: recentes },
  ] = await Promise.all([
    supabase.from("clientes").select("*", { count: "exact", head: true }),
    supabase.from("chamados").select("*", { count: "exact", head: true }),
    supabase.from("chamados").select("*", { count: "exact", head: true }).eq("status", "Aberto"),
    supabase.from("chamados").select("*", { count: "exact", head: true }).eq("status", "Realizado"),
    supabase
      .from("chamados")
      .select("id, numero, tipo_servico, status, created_at, cliente:clientes(nome)")
      .order("created_at", { ascending: false })
      .limit(5),
  ]);

  const stats = [
    { label: "Clientes", value: totalClientes ?? 0, icon: Users, href: "/clientes" },
    { label: "Total de chamados", value: totalChamados ?? 0, icon: Wrench, href: "/chamados" },
    { label: "Em aberto", value: chamadosAbertos ?? 0, icon: Clock, href: "/chamados?status=Aberto" },
    { label: "Realizados", value: chamadosRealizados ?? 0, icon: CheckCircle2, href: "/chamados?status=Realizado" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="mt-1 text-sm text-slate-600">Visão geral do sistema</p>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <Link key={s.label} href={s.href}>
              <Card className="transition-shadow hover:shadow-md">
                <CardBody className="flex items-center justify-between">
                  <div>
                    <div className="text-xs font-medium uppercase tracking-wide text-slate-500">
                      {s.label}
                    </div>
                    <div className="mt-1 text-2xl font-bold text-slate-900">{s.value}</div>
                  </div>
                  <Icon className="text-slate-400" size={22} />
                </CardBody>
              </Card>
            </Link>
          );
        })}
      </div>

      <Card>
        <CardHeader className="flex items-center justify-between">
          <CardTitle>Últimos chamados</CardTitle>
          <Link href="/chamados" className="text-sm font-medium text-slate-600 hover:text-slate-900">
            Ver todos
          </Link>
        </CardHeader>
        <CardBody className="p-0">
          {!recentes?.length ? (
            <div className="px-5 py-8 text-center text-sm text-slate-500">
              Nenhum chamado ainda.{" "}
              <Link href="/chamados/novo" className="font-medium text-slate-900 underline">
                Criar o primeiro
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {recentes.map((c: any) => (
                <li key={c.id}>
                  <Link
                    href={`/chamados/${c.id}`}
                    className="flex items-center justify-between gap-3 px-5 py-3 hover:bg-slate-50"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 text-sm">
                        <span className="font-mono text-xs text-slate-500">#{c.numero}</span>
                        <span className="truncate font-medium text-slate-900">
                          {c.cliente?.nome ?? "—"}
                        </span>
                      </div>
                      <div className="mt-0.5 truncate text-xs text-slate-500">
                        {c.tipo_servico} · {formatDate(c.created_at)}
                      </div>
                    </div>
                    <StatusBadge status={c.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </CardBody>
      </Card>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const tone =
    status === "Realizado" ? "green"
    : status === "Em atendimento" ? "blue"
    : status === "Pendente" ? "amber"
    : "slate";
  return <Badge tone={tone}>{status}</Badge>;
}
