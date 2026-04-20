import { createClient } from "@/lib/supabase/server";
import { SimpleCrud } from "@/components/simple-crud";

export const dynamic = "force-dynamic";

export default async function CargosPage() {
  const supabase = await createClient();
  const { data } = await supabase.from("cargos").select("*").order("nome");
  return (
    <SimpleCrud
      tabela="cargos"
      titulo="Cargos"
      tituloSingular="Cargo"
      initialRows={(data as any) ?? []}
    />
  );
}
