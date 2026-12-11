import type { Metadata } from "next";

/** Tela 1: indicadores do mês, contexto do trimestre e próxima ação. */
import { PainelIndicadores } from "@/components/app/painel-indicadores";
import { AnaliseIA } from "@/components/app/analise-ia";
import { Pagina } from "@/components/ds/primitivos";
import { faturamentoPorProcedimento, faturamentoPorSemana, resumoDoMes } from "@/lib/dados";

export const metadata: Metadata = { title: "Visão geral · Clínica Aurora" };

const CORES = ["var(--indigo)", "var(--aurora)", "#9ab8ac", "#b4bca9", "var(--bege)", "#e5ddd3"];

export default function VisaoGeral() {
  const meses = [10, 11, 12].map(resumoDoMes);
  const procedimentos = Object.fromEntries(meses.map((m) => {
    const lista = faturamentoPorProcedimento(m.mes);
    const outros = lista.slice(5).reduce((s, p) => s + p.valor, 0);
    return [m.mes, [
      ...lista.slice(0, 5).map((p, i) => ({ nome: p.nome, valor: p.valor, cor: CORES[i] })),
      ...(outros > 0 ? [{ nome: "Outros", valor: outros, cor: CORES[5] }] : []),
    ]];
  }));
  return (
    <Pagina titulo="Visão geral" apoio="Veja o desempenho do mês e o que merece sua atenção.">
      <PainelIndicadores meses={meses} semanas={faturamentoPorSemana()} procedimentos={procedimentos}>
        <AnaliseIA />
      </PainelIndicadores>
    </Pagina>
  );
}
