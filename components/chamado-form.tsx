"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea, Field } from "@/components/ui/input";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";

const STATUS = ["Aberto", "Em atendimento", "Realizado", "Pendente"] as const;
const SIT_PAG = ["Pendente", "Pago", "Parcial"] as const;
const FORMAS_PAG = ["Boleto", "Dinheiro", "Pix", "Cartão", "Depósito", "Transferência", "Permuta"] as const;

type Cliente = { id: string; nome: string };
type Funcionario = { id: string; nome: string; cargo: { nome: string } | null };
type TipoServico = { id: number; nome: string };

export type ChamadoFormValues = {
  id?: string;
  numero?: number;
  cliente_id: string;
  tipo_servico_id?: number | null;
  tipo_servico: string;
  descricao?: string | null;
  status: (typeof STATUS)[number];
  motivo_pendencia?: string | null;
  atendente_id?: string | null;
  tecnico_id?: string | null;
  situacao_pagamento?: (typeof SIT_PAG)[number] | null;
  motivo_pagamento?: string | null;
  forma_pagamento?: (typeof FORMAS_PAG)[number] | null;
  valor?: number | null;
};

export function ChamadoForm({
  initial,
  clientes,
  funcionarios,
  tiposServico,
}: {
  initial?: ChamadoFormValues;
  clientes: Cliente[];
  funcionarios: Funcionario[];
  tiposServico: TipoServico[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [err, setErr] = useState<string | null>(null);
  const [form, setForm] = useState<ChamadoFormValues>(
    initial ?? {
      cliente_id: "",
      tipo_servico: tiposServico[0]?.nome ?? "",
      tipo_servico_id: tiposServico[0]?.id ?? null,
      status: "Aberto",
      situacao_pagamento: "Pendente",
    }
  );

  function set<K extends keyof ChamadoFormValues>(key: K, value: ChamadoFormValues[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function onTipoChange(id: number) {
    const t = tiposServico.find((x) => x.id === id);
    setForm((f) => ({ ...f, tipo_servico_id: id, tipo_servico: t?.nome ?? f.tipo_servico }));
  }

  const atendentes = funcionarios.filter(
    (f) => f.cargo?.nome === "Atendente" || f.cargo?.nome === "Admin"
  );
  const tecnicos = funcionarios.filter(
    (f) => f.cargo?.nome === "Técnico" || f.cargo?.nome === "Admin"
  );

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    if (!form.cliente_id) { setErr("Selecione um cliente"); return; }
    const supabase = createClient();
    const { id: _id, numero: _numero, ...rest } = form;
    const payload = {
      ...rest,
      atendente_id: form.atendente_id || null,
      tecnico_id: form.tecnico_id || null,
      tipo_servico_id: form.tipo_servico_id || null,
      valor: form.valor ?? null,
      forma_pagamento: form.forma_pagamento || null,
      realizado_em: form.status === "Realizado" ? new Date().toISOString() : null,
    };

    startTransition(async () => {
      if (form.id) {
        const { error } = await supabase.from("chamados").update(payload).eq("id", form.id);
        if (error) { setErr(error.message); return; }
        router.push(`/chamados/${form.id}`);
        router.refresh();
      } else {
        const { data, error } = await supabase.from("chamados").insert(payload).select("id").single();
        if (error) { setErr(error.message); return; }
        router.push(`/chamados/${data.id}`);
        router.refresh();
      }
    });
  }

  async function onDelete() {
    if (!form.id) return;
    if (!confirm("Excluir este chamado?")) return;
    const supabase = createClient();
    const { error } = await supabase.from("chamados").delete().eq("id", form.id);
    if (error) { setErr(error.message); return; }
    router.push("/chamados");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <Card>
        <CardHeader><CardTitle>Dados do chamado</CardTitle></CardHeader>
        <CardBody className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Field label="Cliente" required>
            <Select value={form.cliente_id} onChange={(e) => set("cliente_id", e.target.value)} required>
              <option value="">— Selecione —</option>
              {clientes.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
            </Select>
          </Field>
          <Field label="Tipo de serviço" required hint={!tiposServico.length ? "Nenhum tipo cadastrado. Cadastre em Configurações → Tipos de Serviço." : undefined}>
            <Select
              value={form.tipo_servico_id ?? ""}
              onChange={(e) => onTipoChange(Number(e.target.value))}
              required
              disabled={!tiposServico.length}
            >
              <option value="">— Selecione —</option>
              {tiposServico.map((t) => <option key={t.id} value={t.id}>{t.nome}</option>)}
            </Select>
          </Field>
          <Field label="Status" required>
            <Select value={form.status} onChange={(e) => set("status", e.target.value as any)}>
              {STATUS.map((s) => <option key={s} value={s}>{s}</option>)}
            </Select>
          </Field>
          {form.status === "Pendente" && (
            <Field label="Motivo da pendência">
              <Input value={form.motivo_pendencia ?? ""} onChange={(e) => set("motivo_pendencia", e.target.value)} />
            </Field>
          )}
          <div className="md:col-span-2">
            <Field label="Descrição / Observações">
              <Textarea value={form.descricao ?? ""} onChange={(e) => set("descricao", e.target.value)} rows={4} />
            </Field>
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader><CardTitle>Atendimento</CardTitle></CardHeader>
        <CardBody className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Field label="Atendente" hint={!atendentes.length ? "Cadastre funcionários com cargo Atendente ou Admin." : undefined}>
            <Select value={form.atendente_id ?? ""} onChange={(e) => set("atendente_id", e.target.value || null)}>
              <option value="">—</option>
              {atendentes.map((p) => <option key={p.id} value={p.id}>{p.nome}</option>)}
            </Select>
          </Field>
          <Field label="Técnico" hint={!tecnicos.length ? "Cadastre funcionários com cargo Técnico ou Admin." : undefined}>
            <Select value={form.tecnico_id ?? ""} onChange={(e) => set("tecnico_id", e.target.value || null)}>
              <option value="">—</option>
              {tecnicos.map((p) => <option key={p.id} value={p.id}>{p.nome}</option>)}
            </Select>
          </Field>
        </CardBody>
      </Card>

      <Card>
        <CardHeader><CardTitle>Pagamento</CardTitle></CardHeader>
        <CardBody className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Field label="Situação">
            <Select value={form.situacao_pagamento ?? ""} onChange={(e) => set("situacao_pagamento", (e.target.value || null) as any)}>
              <option value="">—</option>
              {SIT_PAG.map((s) => <option key={s} value={s}>{s}</option>)}
            </Select>
          </Field>
          <Field label="Forma">
            <Select value={form.forma_pagamento ?? ""} onChange={(e) => set("forma_pagamento", (e.target.value || null) as any)}>
              <option value="">—</option>
              {FORMAS_PAG.map((f) => <option key={f} value={f}>{f}</option>)}
            </Select>
          </Field>
          <Field label="Valor (R$)">
            <Input
              type="number"
              step="0.01"
              min="0"
              inputMode="decimal"
              value={form.valor ?? ""}
              onChange={(e) => set("valor", e.target.value ? Number(e.target.value) : null)}
            />
          </Field>
          {form.situacao_pagamento && form.situacao_pagamento !== "Pago" && (
            <div className="md:col-span-3">
              <Field label="Motivo do pagamento pendente">
                <Input value={form.motivo_pagamento ?? ""} onChange={(e) => set("motivo_pagamento", e.target.value)} />
              </Field>
            </div>
          )}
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
          {pending ? "Salvando…" : form.id ? "Salvar alterações" : "Criar chamado"}
        </Button>
      </div>
    </form>
  );
}
