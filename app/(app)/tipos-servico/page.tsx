import { createClient } from "@/lib/supabase/server";
import { SimpleCrud } from "@/components/simple-crud";

export const dynamic = "force-dynamic";

export default async function TiposServicoPage() {
  const supabase = await createClient();
  const { data } = await supabase.from("tipos_servico").select("*").order("nome");
  return (
    <SimpleCrud
      tabela="tipos_servico"
      titulo="Tipos de Serviço"
      tituloSingular="Tipo de Serviço"
      initialRows={(data as any) ?? []}
    />
  );
}
