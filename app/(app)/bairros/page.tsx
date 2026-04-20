import { createClient } from "@/lib/supabase/server";
import { SimpleCrud } from "@/components/simple-crud";

export const dynamic = "force-dynamic";

export default async function BairrosPage() {
  const supabase = await createClient();
  const { data } = await supabase.from("bairros").select("*").order("nome");
  return (
    <SimpleCrud
      tabela="bairros"
      titulo="Bairros"
      tituloSingular="Bairro"
      initialRows={(data as any) ?? []}
    />
  );
}
