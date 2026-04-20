import { createClient } from "@/lib/supabase/server";
import { SimpleCrud } from "@/components/simple-crud";

export const dynamic = "force-dynamic";

export default async function SegmentosPage() {
  const supabase = await createClient();
  const { data } = await supabase.from("segmentos").select("*").order("nome");
  return (
    <SimpleCrud
      tabela="segmentos"
      titulo="Segmentos"
      tituloSingular="Segmento"
      initialRows={(data as any) ?? []}
    />
  );
}
