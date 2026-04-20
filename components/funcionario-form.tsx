"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea, Field } from "@/components/ui/input";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";

type Cargo = { id: number; nome: string };

export type FuncionarioFormValues = {
  id?: string;
  nome: string;
  email?: string | null;
  telefone?: string | null;
  cpf?: string | null;
  cargo_id?: number | null;
  data_admissao?: string | null;
  ativo: boolean;
  observacoes?: string | null;
};

export function FuncionarioForm({
  initial,
  cargos,
}: {
  initial?: FuncionarioFormValues;
  cargos: Cargo[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [err, setErr] = useState<string | null>(null);
  const [form, setForm] = useState<FuncionarioFormValues>(
    initial ?? { nome: "", ativo: true }
  );

  function set<K extends keyof FuncionarioFormValues>(k: K, v: FuncionarioFormValues[K]) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    const supabase = createClient();
    const payload = {
      ...form,
      cargo_id: form.cargo_id || null,
      data_admissao: form.data_admissao || null,
    };
    startTransition(async () => {
      if (form.id) {
        const { error } = await supabase.from("funcionarios").update(payload).eq("id", form.id);
        if (error) { setErr(error.message); return; }
        router.push(`/funcionarios`);
        router.refresh();
      } else {
        const { error } = await supabase.from("funcionarios").insert(payload);
        if (error) { setErr(error.message); return; }
        router.push(`/funcionarios`);
        router.refresh();
      }
    });
  }

  async function onDelete() {
    if (!form.id) return;
    if (!confirm("Excluir este funcionário?")) return;
    const supabase = createClient();
    const { error } = await supabase.from("funcionarios").delete().eq("id", form.id);
    if (error) { setErr(error.message); return; }
    router.push("/funcionarios");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <Card>
        <CardHeader><CardTitle>Dados pessoais</CardTitle></CardHeader>
        <CardBody className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Field label="Nome" required>
            <Input value={form.nome} onChange={(e) => set("nome", e.target.value)} required />
          </Field>
          <Field label="Cargo">
            <Select
              value={form.cargo_id ?? ""}
              onChange={(e) => set("cargo_id", e.target.value ? Number(e.target.value) : null)}
            >
              <option value="">—</option>
              {cargos.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
            </Select>
          </Field>
          <Field label="CPF">
            <Input value={form.cpf ?? ""} onChange={(e) => set("cpf", e.target.value)} inputMode="numeric" />
          </Field>
          <Field label="Data de admissão">
            <Input type="date" value={form.data_admissao ?? ""} onChange={(e) => set("data_admissao", e.target.value)} />
          </Field>
          <Field label="Email">
            <Input type="email" value={form.email ?? ""} onChange={(e) => set("email", e.target.value)} inputMode="email" />
          </Field>
          <Field label="Telefone">
            <Input value={form.telefone ?? ""} onChange={(e) => set("telefone", e.target.value)} inputMode="tel" />
          </Field>
          <div className="md:col-span-2">
            <Field label="Observações">
              <Textarea value={form.observacoes ?? ""} onChange={(e) => set("observacoes", e.target.value)} />
            </Field>
          </div>
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={form.ativo}
              onChange={(e) => set("ativo", e.target.checked)}
              className="h-4 w-4 rounded border-slate-300"
            />
            Funcionário ativo (aparece nos dropdowns de chamado)
          </label>
        </CardBody>
      </Card>

      {err && <p className="text-sm text-red-600">{err}</p>}

      <div className="flex flex-col gap-2 md:flex-row md:justify-end">
        {form.id && (
          <Button type="button" variant="danger" onClick={onDelete} disabled={pending}>
            Excluir
          </Button>
        )}
        <Button type="button" variant="secondary" onClick={() => router.back()} disabled={pending}>
          Cancelar
        </Button>
        <Button type="submit" disabled={pending}>
          {pending ? "Salvando…" : form.id ? "Salvar alterações" : "Cadastrar funcionário"}
        </Button>
      </div>
    </form>
  );
}
