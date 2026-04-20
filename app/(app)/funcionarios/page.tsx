import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { Card, CardBody, Badge } from "@/components/ui/card";
import { Plus } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function FuncionariosPage() {
  const supabase = await createClient();
  const { data: funcionarios } = await supabase
    .from("funcionarios")
    .select("id, nome, email, telefone, ativo, cargo:cargos(nome)")
    .order("nome");

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Funcionários</h1>
          <p className="mt-1 text-sm text-slate-600">{funcionarios?.length ?? 0} registro(s)</p>
        </div>
        <Link href="/funcionarios/novo">
          <Button className="w-full md:w-auto"><Plus size={18} /> Novo funcionário</Button>
        </Link>
      </div>

      {!funcionarios?.length ? (
        <Card>
          <CardBody className="py-12 text-center text-sm text-slate-500">
            Nenhum funcionário cadastrado.{" "}
            <Link href="/funcionarios/novo" className="font-medium text-slate-900 underline">
              Cadastrar o primeiro
            </Link>
          </CardBody>
        </Card>
      ) : (
        <>
          {/* Mobile */}
          <div className="space-y-2 md:hidden">
            {funcionarios.map((f: any) => (
              <Link key={f.id} href={`/funcionarios/${f.id}`}>
                <Card className="transition-shadow active:shadow-md">
                  <CardBody>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="truncate font-medium text-slate-900">{f.nome}</span>
                          {!f.ativo && <Badge tone="slate">Inativo</Badge>}
                        </div>
                        <div className="mt-0.5 text-xs text-slate-600">{f.cargo?.nome ?? "Sem cargo"}</div>
                        {f.telefone && <div className="mt-1 text-xs text-slate-500">{f.telefone}</div>}
                        {f.email && <div className="text-xs text-slate-500">{f.email}</div>}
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
                    <th className="px-5 py-3">Nome</th>
                    <th className="px-5 py-3">Cargo</th>
                    <th className="px-5 py-3">Email</th>
                    <th className="px-5 py-3">Telefone</th>
                    <th className="px-5 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {funcionarios.map((f: any) => (
                    <tr key={f.id} className="hover:bg-slate-50">
                      <td className="px-5 py-3">
                        <Link href={`/funcionarios/${f.id}`} className="font-medium text-slate-900 hover:underline">
                          {f.nome}
                        </Link>
                      </td>
                      <td className="px-5 py-3 text-slate-600">{f.cargo?.nome ?? "—"}</td>
                      <td className="px-5 py-3 text-slate-600">{f.email ?? "—"}</td>
                      <td className="px-5 py-3 text-slate-600">{f.telefone ?? "—"}</td>
                      <td className="px-5 py-3">
                        {f.ativo ? <Badge tone="green">Ativo</Badge> : <Badge tone="slate">Inativo</Badge>}
                      </td>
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
