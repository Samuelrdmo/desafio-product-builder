import type { Metadata } from "next";
import { FilaCobrancas } from "@/components/app/fila-cobrancas";
import { devedores, diagnostico, resumoCobrancas } from "@/lib/dados";

export const metadata: Metadata = {
  title: "Cobranças · Clínica Aurora",
  description: "Atendimentos realizados que ainda não foram pagos.",
};

export default function Cobrancas() {
  const lista = devedores();
  const { total } = resumoCobrancas();
  const { trimestre } = diagnostico();

  return (
    <FilaCobrancas
      devedores={lista}
      totalGeral={total}
      faturamentoTrimestre={trimestre.faturamento}
    />
  );
}
