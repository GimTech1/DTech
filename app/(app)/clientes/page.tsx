import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { Plus, Search } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function ClientesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; bairro?: string; segmento?: string }>;
}) {
  const { q, bairro, segmento } = await searchParams;
  const supabase = await createClient();

  let query = supabase
    .from("clientes")
    .select("id, numero_verificador, nome, tipo_pessoa, telefone, email, bairro_texto, segmento_texto, bairro:bairros(nome), segmento:segmentos(nome)")
    .order("nome");

  if (q) query = query.ilike("nome", `%${q}%`);
  if (bairro) query = query.eq("bairro_id", Number(bairro));
  if (segmento) query = query.eq("segmento_id", Number(segmento));

  const [{ data: clientes }, { data: bairros }, { data: segmentos }] = await Promise.all([
    query,
    supabase.from("bairros").select("*").order("nome"),
    supabase.from("segmentos").select("*").order("nome"),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Clientes</h1>
          <p className="mt-1 text-sm text-slate-600">{clientes?.length ?? 0} registro(s)</p>
        </div>
        <Link href="/clientes/novo">
          <Button className="w-full md:w-auto">
            <Plus size={18} /> Novo cliente
          </Button>
        </Link>
      </div>

      <Card>
        <CardBody>
          <form className="grid grid-cols-1 gap-3 md:grid-cols-[1fr_200px_200px_auto]">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input
                name="q"
                defaultValue={q ?? ""}
                placeholder="Buscar por nome…"
                className="h-11 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-3 text-sm shadow-sm focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900 md:h-10"
              />
            </div>
            <select name="bairro" defaultValue={bairro ?? ""} className="h-11 rounded-lg border border-slate-200 bg-white px-3 text-sm shadow-sm md:h-10">
              <option value="">Todos os bairros</option>
              {bairros?.map((b) => <option key={b.id} value={b.id}>{b.nome}</option>)}
            </select>
            <select name="segmento" defaultValue={segmento ?? ""} className="h-11 rounded-lg border border-slate-200 bg-white px-3 text-sm shadow-sm md:h-10">
              <option value="">Todos os segmentos</option>
              {segmentos?.map((s) => <option key={s.id} value={s.id}>{s.nome}</option>)}
            </select>
            <Button type="submit" variant="secondary">Filtrar</Button>
          </form>
        </CardBody>
      </Card>

      {!clientes?.length ? (
        <Card>
          <CardBody className="py-12 text-center text-sm text-slate-500">
            Nenhum cliente encontrado.{" "}
            <Link href="/clientes/novo" className="font-medium text-slate-900 underline">
              Cadastrar o primeiro
            </Link>
          </CardBody>
        </Card>
      ) : (
        <>
          {/* Mobile: cards */}
          <div className="space-y-2 md:hidden">
            {clientes.map((c: any) => (
              <Link key={c.id} href={`/clientes/${c.id}`}>
                <Card className="transition-shadow active:shadow-md">
                  <CardBody>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="truncate font-medium text-slate-900">{c.nome}</div>
                        <div className="mt-0.5 text-xs text-slate-500">
                          {c.numero_verificador} · {c.tipo_pessoa}
                        </div>
                        <div className="mt-1 truncate text-xs text-slate-600">
                          {c.bairro?.nome ?? c.bairro_texto ?? "—"} · {c.segmento?.nome ?? c.segmento_texto ?? "—"}
                        </div>
                        {c.telefone && (
                          <div className="mt-1 text-xs text-slate-500">{c.telefone}</div>
                        )}
                      </div>
                    </div>
                  </CardBody>
                </Card>
              </Link>
            ))}
          </div>

          {/* Desktop: tabela */}
          <Card className="hidden md:block">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Código</th>
                    <th className="px-5 py-3">Nome</th>
                    <th className="px-5 py-3">Tipo</th>
                    <th className="px-5 py-3">Bairro</th>
                    <th className="px-5 py-3">Segmento</th>
                    <th className="px-5 py-3">Telefone</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {clientes.map((c: any) => (
                    <tr key={c.id} className="hover:bg-slate-50">
                      <td className="px-5 py-3 font-mono text-xs text-slate-500">{c.numero_verificador}</td>
                      <td className="px-5 py-3">
                        <Link href={`/clientes/${c.id}`} className="font-medium text-slate-900 hover:underline">
                          {c.nome}
                        </Link>
                      </td>
                      <td className="px-5 py-3 text-slate-600">{c.tipo_pessoa}</td>
                      <td className="px-5 py-3 text-slate-600">{c.bairro?.nome ?? c.bairro_texto ?? "—"}</td>
                      <td className="px-5 py-3 text-slate-600">{c.segmento?.nome ?? c.segmento_texto ?? "—"}</td>
                      <td className="px-5 py-3 text-slate-600">{c.telefone ?? "—"}</td>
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
