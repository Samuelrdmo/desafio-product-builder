"use client";

/**
 * Os três indicadores do topo, com o seletor de mês.
 *
 * Abre no último mês FECHADO. Dezembro está pela metade; mostrá-lo por
 * padrão faria o painel anunciar uma queda de 65% que não existe.
 */
import * as React from "react";
import { Receipt, Users, Wallet } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CabecalhoCartao, Cartao, CartaoIndicador, Etiqueta } from "@/components/ds/primitivos";
import { GraficoBarras, Rosca, type FatiaRosca } from "@/components/ds/graficos";
import { brl, brlCurto, num, variacao, type ResumoMes } from "@/lib/dados";

const maiuscula = (s: string) => s[0].toUpperCase() + s.slice(1);

export function PainelIndicadores({ meses, semanas, procedimentos, children }: {
  meses: ResumoMes[];
  semanas: { id: string; rotulo: string; valor: number }[];
  procedimentos: Record<number, FatiaRosca[]>;
  children: React.ReactNode;
}) {
  const [valor, setValor] = React.useState(() =>
    String(meses[Math.max(meses.length - 2, 0)].mes),
  );

  const i = meses.findIndex((m) => String(m.mes) === valor);
  const atual = meses[i];
  const anterior = meses[i - 1];
  const emCurso = i === meses.length - 1;

  const varDe = (pegar: (m: ResumoMes) => number) =>
    anterior && !emCurso ? variacao(pegar(atual), pegar(anterior)) : undefined;

  return (
    <div className="grid gap-5">
    <section aria-label="Indicadores do mês" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-heading-3">
          {maiuscula(atual.nome)} de 2026
          {emCurso && (
            <span className="text-muted-foreground text-body-sm ml-2 font-normal">
              mês em curso, até o dia 11
            </span>
          )}
        </h2>

        <Select value={valor} onValueChange={setValor}>
          <SelectTrigger
            aria-label="Escolher mês"
            className="min-w-[150px]"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="rounded-md">
            {meses.map((m) => (
              <SelectItem key={m.mes} value={String(m.mes)}>
                {maiuscula(m.nome)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/*
        Três números, não seis. Ticket médio e faltas são métricas de
        análise: entram no resumo lá embaixo, não no primeiro olhar. O que
        a Helena precisa ver em um segundo é quanto entrou, quanto de
        agenda houve e quanto foi atendido sem pagar.
      */}
      <div className="grid gap-4 md:grid-cols-3">
        <CartaoIndicador
          destaque
          icone={<Wallet />}
          rotulo="Faturamento"
          valor={brl(atual.faturamento)}
          variacao={varDe((m) => m.faturamento)}
          apoio={emCurso ? "Parcial até 11/12" : anterior ? `vs ${maiuscula(anterior.nome)}` : "Mês de referência"}
        />
        <CartaoIndicador
          icone={<Users />}
          rotulo="Consultas na agenda"
          valor={num(atual.consultas)}
          variacao={varDe((m) => m.consultas)}
          apoio={`${atual.realizadas} realizadas · ${atual.faltas} faltas`}
        />
        <CartaoIndicador
          icone={<Receipt />}
          rotulo="Atendido e não pago"
          valor={brl(atual.emAberto)}
          variacao={varDe((m) => m.emAberto)}
          subirEhBom={false}
          rotuloVariacao={anterior && atual.emAberto !== anterior.emAberto
            ? atual.emAberto < anterior.emAberto ? "menos em aberto" : "mais em aberto"
            : undefined}
        />
      </div>
    </section>
    {children}
    <div className="grid gap-4 xl:grid-cols-12">
      <Cartao className="flex flex-col gap-5 xl:col-span-8">
        <CabecalhoCartao titulo="Faturamento por semana" apoio="Realizadas e pagas · outubro a dezembro" acao={<Etiqueta tom="neutra">Trimestre</Etiqueta>} />
        <GraficoBarras barras={semanas.map((s, i) => ({ ...s, destaque: i === semanas.length - 1 }))} formatar={brl} formatarEixo={(n) => n === 0 ? "0" : `${Math.round(n / 1000)}k`} altura={240} preencher />
        <p className="text-label text-muted-foreground">Semana atual: <span data-numero className="text-foreground font-medium">{brl(semanas[semanas.length - 1].valor)}</span> · até 11/12</p>
      </Cartao>
      <Cartao className="flex flex-col gap-5 xl:col-span-4">
        <CabecalhoCartao titulo="Receita por procedimento" apoio={`${maiuscula(atual.nome)}${emCurso ? " · até 11/12" : " · mês fechado"}`} />
        <Rosca fatias={procedimentos[atual.mes]} formatar={brl} centroValor={brlCurto(atual.faturamento)} centroRotulo={atual.nome} />
      </Cartao>
    </div>
    </div>
  );
}
