"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea, Field } from "@/components/ui/input";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";

type Bairro = { id: number; nome: string };
type Segmento = { id: number; nome: string };

export type ClienteFormValues = {
  id?: string;
  tipo_pessoa: "PJ" | "PF";
  nome: string;
  cnpj_cpf?: string | null;
  inscricao_estadual?: string | null;
  num_contrato_social?: string | null;
  proprietario?: string | null;
  socios?: string | null;
  cep?: string | null;
  logradouro?: string | null;
  numero?: string | null;
  complemento?: string | null;
  bairro_id?: number | null;
  bairro_texto?: string | null;
  cidade?: string | null;
  estado?: string | null;
  google_maps_url?: string | null;
  telefone?: string | null;
  email?: string | null;
  outros_contatos?: string | null;
  nome_contato?: string | null;
  cargo_contato?: string | null;
  setor_contato?: string | null;
  segmento_id?: number | null;
  segmento_texto?: string | null;
  observacoes?: string | null;
};

export function ClienteForm({
  initial,
  bairros,
  segmentos,
}: {
  initial?: ClienteFormValues;
  bairros: Bairro[];
  segmentos: Segmento[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [err, setErr] = useState<string | null>(null);
  const [form, setForm] = useState<ClienteFormValues>(
    initial ?? {
      tipo_pessoa: "PJ",
      nome: "",
      cidade: "Curitiba",
      estado: "PR",
    }
  );

  function set<K extends keyof ClienteFormValues>(key: K, value: ClienteFormValues[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  const mapsUrl = form.logradouro
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        `${form.logradouro}, ${form.numero ?? ""} ${form.bairro_texto ?? bairros.find((b) => b.id === form.bairro_id)?.nome ?? ""} ${form.cidade ?? ""} ${form.estado ?? ""}`
      )}`
    : null;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    const supabase = createClient();
    const payload = {
      ...form,
      bairro_id: form.bairro_id || null,
      bairro_texto: form.bairro_id ? null : (form.bairro_texto?.trim() || null),
      segmento_id: form.segmento_id || null,
      segmento_texto: form.segmento_id ? null : (form.segmento_texto?.trim() || null),
      google_maps_url: form.google_maps_url || mapsUrl || null,
    };

    startTransition(async () => {
      if (form.id) {
        const { error } = await supabase.from("clientes").update(payload).eq("id", form.id);
        if (error) { setErr(error.message); return; }
        router.push(`/clientes/${form.id}`);
        router.refresh();
      } else {
        const { data, error } = await supabase.from("clientes").insert(payload).select("id").single();
        if (error) { setErr(error.message); return; }
        router.push(`/clientes/${data.id}`);
        router.refresh();
      }
    });
  }

  async function onDelete() {
    if (!form.id) return;
    if (!confirm("Excluir este cliente? Chamados vinculados podem impedir a exclusão.")) return;
    const supabase = createClient();
    const { error } = await supabase.from("clientes").delete().eq("id", form.id);
    if (error) { setErr(error.message); return; }
    router.push("/clientes");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <Card>
        <CardHeader><CardTitle>Dados principais</CardTitle></CardHeader>
        <CardBody className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Field label="Tipo de pessoa" required>
            <Select value={form.tipo_pessoa} onChange={(e) => set("tipo_pessoa", e.target.value as any)}>
              <option value="PJ">Pessoa Jurídica</option>
              <option value="PF">Pessoa Física</option>
            </Select>
          </Field>
          <Field label={form.tipo_pessoa === "PJ" ? "Nome da empresa" : "Nome completo"} required>
            <Input value={form.nome} onChange={(e) => set("nome", e.target.value)} required />
          </Field>
          <Field label={form.tipo_pessoa === "PJ" ? "CNPJ" : "CPF"}>
            <Input value={form.cnpj_cpf ?? ""} onChange={(e) => set("cnpj_cpf", e.target.value)} inputMode="numeric" />
          </Field>
          {form.tipo_pessoa === "PJ" && (
            <>
              <Field label="Inscrição Estadual">
                <Input value={form.inscricao_estadual ?? ""} onChange={(e) => set("inscricao_estadual", e.target.value)} />
              </Field>
              <Field label="Núm. do Contrato Social">
                <Input value={form.num_contrato_social ?? ""} onChange={(e) => set("num_contrato_social", e.target.value)} />
              </Field>
              <Field label="Proprietário">
                <Input value={form.proprietario ?? ""} onChange={(e) => set("proprietario", e.target.value)} />
              </Field>
              <Field label="Sócios" hint="separe por vírgula">
                <Input value={form.socios ?? ""} onChange={(e) => set("socios", e.target.value)} />
              </Field>
            </>
          )}
          <Field label="Segmento">
            <Select
              value={form.segmento_id ? String(form.segmento_id) : (typeof form.segmento_texto === "string" ? "outro" : "")}
              onChange={(e) => {
                const v = e.target.value;
                if (v === "outro") {
                  set("segmento_id", null);
                  set("segmento_texto", form.segmento_texto ?? "");
                } else {
                  set("segmento_id", v ? Number(v) : null);
                  set("segmento_texto", null);
                }
              }}
            >
              <option value="">—</option>
              {segmentos.map((s) => <option key={s.id} value={s.id}>{s.nome}</option>)}
              <option value="outro">Outro (digitar)</option>
            </Select>
          </Field>
          {typeof form.segmento_texto === "string" && !form.segmento_id && (
            <Field label="Segmento (texto livre)">
              <Input value={form.segmento_texto} onChange={(e) => set("segmento_texto", e.target.value)} />
            </Field>
          )}
        </CardBody>
      </Card>

      <Card>
        <CardHeader><CardTitle>Endereço</CardTitle></CardHeader>
        <CardBody className="grid grid-cols-1 gap-4 md:grid-cols-6">
          <div className="md:col-span-2"><Field label="CEP"><Input value={form.cep ?? ""} onChange={(e) => set("cep", e.target.value)} inputMode="numeric" /></Field></div>
          <div className="md:col-span-3"><Field label="Logradouro"><Input value={form.logradouro ?? ""} onChange={(e) => set("logradouro", e.target.value)} /></Field></div>
          <div className="md:col-span-1"><Field label="Número"><Input value={form.numero ?? ""} onChange={(e) => set("numero", e.target.value)} /></Field></div>
          <div className="md:col-span-3"><Field label="Complemento"><Input value={form.complemento ?? ""} onChange={(e) => set("complemento", e.target.value)} /></Field></div>
          <div className="md:col-span-3">
            <Field label="Bairro">
              <Select value={form.bairro_id ?? ""} onChange={(e) => set("bairro_id", e.target.value ? Number(e.target.value) : null)}>
                <option value="">—</option>
                {bairros.map((b) => <option key={b.id} value={b.id}>{b.nome}</option>)}
                <option value="outro">Outro (digitar)</option>
              </Select>
            </Field>
          </div>
          {!form.bairro_id && (
            <div className="md:col-span-3"><Field label="Bairro (texto livre)"><Input value={form.bairro_texto ?? ""} onChange={(e) => set("bairro_texto", e.target.value)} /></Field></div>
          )}
          <div className="md:col-span-2"><Field label="Cidade"><Input value={form.cidade ?? ""} onChange={(e) => set("cidade", e.target.value)} /></Field></div>
          <div className="md:col-span-1"><Field label="UF"><Input value={form.estado ?? ""} onChange={(e) => set("estado", e.target.value)} maxLength={2} /></Field></div>
          <div className="md:col-span-6">
            <Field label="URL do Google Maps" hint={mapsUrl ? "Sugestão automática abaixo — clique para preencher" : undefined}>
              <Input value={form.google_maps_url ?? ""} onChange={(e) => set("google_maps_url", e.target.value)} placeholder="https://maps.google.com/…" />
              {mapsUrl && !form.google_maps_url && (
                <button type="button" className="mt-1 text-xs text-slate-600 underline hover:text-slate-900" onClick={() => set("google_maps_url", mapsUrl)}>
                  Usar sugestão: abrir no Google Maps
                </button>
              )}
            </Field>
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader><CardTitle>Contato</CardTitle></CardHeader>
        <CardBody className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Field label="Nome do contato"><Input value={form.nome_contato ?? ""} onChange={(e) => set("nome_contato", e.target.value)} /></Field>
          <Field label="Telefone"><Input value={form.telefone ?? ""} onChange={(e) => set("telefone", e.target.value)} inputMode="tel" /></Field>
          <Field label="Email"><Input type="email" value={form.email ?? ""} onChange={(e) => set("email", e.target.value)} inputMode="email" /></Field>
          <Field label="Outros contatos"><Input value={form.outros_contatos ?? ""} onChange={(e) => set("outros_contatos", e.target.value)} /></Field>
          <Field label="Cargo"><Input value={form.cargo_contato ?? ""} onChange={(e) => set("cargo_contato", e.target.value)} /></Field>
          <Field label="Setor"><Input value={form.setor_contato ?? ""} onChange={(e) => set("setor_contato", e.target.value)} /></Field>
          <div className="md:col-span-2">
            <Field label="Observações"><Textarea value={form.observacoes ?? ""} onChange={(e) => set("observacoes", e.target.value)} /></Field>
          </div>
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
          {pending ? "Salvando…" : form.id ? "Salvar alterações" : "Cadastrar cliente"}
        </Button>
      </div>
    </form>
  );
}
