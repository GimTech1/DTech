"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input, Textarea, Field } from "@/components/ui/input";
import { Card, CardBody, CardHeader, CardTitle, Badge } from "@/components/ui/card";
import { Pencil, Trash2, Check, X, Plus } from "lucide-react";

type Row = {
  id: number;
  nome: string;
  descricao?: string | null;
  ativo: boolean;
};

export function SimpleCrud({
  tabela,
  titulo,
  tituloSingular,
  initialRows,
}: {
  tabela: "cargos" | "tipos_servico" | "bairros" | "segmentos";
  titulo: string;
  tituloSingular: string;
  initialRows: Row[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [rows, setRows] = useState(initialRows);
  const [novo, setNovo] = useState({ nome: "", descricao: "" });
  const [editId, setEditId] = useState<number | null>(null);
  const [edit, setEdit] = useState<{ nome: string; descricao: string }>({ nome: "", descricao: "" });
  const [err, setErr] = useState<string | null>(null);

  async function refresh() {
    const supabase = createClient();
    const { data } = await supabase.from(tabela).select("*").order("nome");
    setRows((data as Row[]) ?? []);
    router.refresh();
  }

  async function adicionar(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    if (!novo.nome.trim()) return;
    const supabase = createClient();
    startTransition(async () => {
      const { error } = await supabase.from(tabela).insert({
        nome: novo.nome.trim(),
        descricao: novo.descricao.trim() || null,
      });
      if (error) { setErr(error.message); return; }
      setNovo({ nome: "", descricao: "" });
      await refresh();
    });
  }

  function iniciarEdicao(r: Row) {
    setEditId(r.id);
    setEdit({ nome: r.nome, descricao: r.descricao ?? "" });
  }

  async function salvarEdicao(id: number) {
    setErr(null);
    const supabase = createClient();
    startTransition(async () => {
      const { error } = await supabase
        .from(tabela)
        .update({ nome: edit.nome.trim(), descricao: edit.descricao.trim() || null })
        .eq("id", id);
      if (error) { setErr(error.message); return; }
      setEditId(null);
      await refresh();
    });
  }

  async function toggleAtivo(r: Row) {
    const supabase = createClient();
    startTransition(async () => {
      const { error } = await supabase.from(tabela).update({ ativo: !r.ativo }).eq("id", r.id);
      if (error) { setErr(error.message); return; }
      await refresh();
    });
  }

  async function excluir(id: number) {
    if (!confirm(`Excluir este ${tituloSingular.toLowerCase()}? Registros em uso podem impedir a exclusão.`)) return;
    const supabase = createClient();
    startTransition(async () => {
      const { error } = await supabase.from(tabela).delete().eq("id", id);
      if (error) { setErr(error.message); return; }
      await refresh();
    });
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{titulo}</h1>
        <p className="mt-1 text-sm text-slate-600">{rows.length} registro(s)</p>
      </div>

      <Card>
        <CardHeader><CardTitle>Novo {tituloSingular.toLowerCase()}</CardTitle></CardHeader>
        <CardBody>
          <form onSubmit={adicionar} className="grid grid-cols-1 gap-3 md:grid-cols-[1fr_1.5fr_auto]">
            <Field label="Nome" required>
              <Input value={novo.nome} onChange={(e) => setNovo({ ...novo, nome: e.target.value })} required />
            </Field>
            <Field label="Descrição">
              <Input value={novo.descricao} onChange={(e) => setNovo({ ...novo, descricao: e.target.value })} />
            </Field>
            <div className="flex items-end">
              <Button type="submit" disabled={pending} className="w-full md:w-auto">
                <Plus size={18} /> Adicionar
              </Button>
            </div>
          </form>
          {err && <p className="mt-3 text-sm text-red-600">{err}</p>}
        </CardBody>
      </Card>

      <Card>
        <CardHeader><CardTitle>Lista</CardTitle></CardHeader>
        <CardBody className="p-0">
          {!rows.length ? (
            <div className="px-5 py-8 text-center text-sm text-slate-500">Nenhum registro.</div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {rows.map((r) => (
                <li key={r.id} className="px-5 py-3">
                  {editId === r.id ? (
                    <div className="grid grid-cols-1 gap-2 md:grid-cols-[1fr_1.5fr_auto_auto]">
                      <Input value={edit.nome} onChange={(e) => setEdit({ ...edit, nome: e.target.value })} />
                      <Input value={edit.descricao} onChange={(e) => setEdit({ ...edit, descricao: e.target.value })} />
                      <Button size="sm" onClick={() => salvarEdicao(r.id)} disabled={pending}>
                        <Check size={16} /> Salvar
                      </Button>
                      <Button size="sm" variant="secondary" onClick={() => setEditId(null)}>
                        <X size={16} /> Cancelar
                      </Button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-slate-900">{r.nome}</span>
                          {!r.ativo && <Badge tone="slate">Inativo</Badge>}
                        </div>
                        {r.descricao && <div className="mt-0.5 text-xs text-slate-500">{r.descricao}</div>}
                      </div>
                      <div className="flex gap-1">
                        <Button size="sm" variant="ghost" onClick={() => toggleAtivo(r)} title={r.ativo ? "Desativar" : "Ativar"}>
                          {r.ativo ? "Desativar" : "Ativar"}
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => iniciarEdicao(r)} title="Editar">
                          <Pencil size={16} />
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => excluir(r.id)} title="Excluir">
                          <Trash2 size={16} />
                        </Button>
                      </div>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
