"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeftRight, ArrowRight, CalendarDays, CalendarRange, Plus, Receipt, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Botao, Cartao, Etiqueta, Numero, estiloBotao } from "@/components/ds/primitivos";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { Analise } from "@/lib/dados";
import { cn } from "@/lib/utils";

export function AssistenteIA({ analise: a }: { analise: Analise }) {
  const [aberto, setAberto] = React.useState(false);
  const [prioridade, ...contexto] = a.contas;

  function gerarAnalise() {
    setAberto(false);
    toast.success("Análise atualizada", { description: "Comparativo de novembro com outubro de 2026." });
  }

  return (
    <>
      <Cartao className="overflow-hidden p-0" aria-labelledby="analise-titulo">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-3 md:px-6">
          <div className="flex items-center gap-3">
            <span className="from-indigo to-indigo-claro flex size-9 items-center justify-center rounded-xl bg-linear-to-br text-white">
              <Sparkles className="size-4.5" aria-hidden />
            </span>
            <div>
              <h2 id="analise-titulo" className="text-body font-semibold">Aurora IA</h2>
              <p className="text-label text-muted-foreground">Seu assistente de gestão</p>
            </div>
          </div>
          <Botao onClick={() => setAberto(true)}>
            <Plus className="size-4" aria-hidden />Nova análise
          </Botao>
        </div>

        <div className="grid gap-6 p-5 md:p-6 xl:grid-cols-[1.35fr_1fr] xl:gap-8">
          <div className="flex flex-col items-start gap-3">
            <h3 className="text-heading-2 max-w-[32ch] text-balance">{a.manchete}</h3>
            <p className="text-body text-muted-foreground max-w-[62ch] leading-relaxed">{a.resumo}</p>
            <ul className="flex flex-wrap gap-2" aria-label="Variações de novembro em relação a outubro de 2026">
              {a.destaques.slice(0, 2).map((d) => (
                <li key={d.rotulo}><Etiqueta tom={d.tom}>{d.rotulo}</Etiqueta></li>
              ))}
            </ul>
            <dl className="mt-1 grid w-full grid-cols-2 gap-4 border-t pt-3">
              {contexto.map((c) => (
                <div key={c.rotulo} className="grid content-start gap-1">
                  <dt className="text-label text-muted-foreground">{c.rotulo}</dt>
                  <dd data-numero className="text-body-lg font-semibold">{c.valor}</dd>
                  <dd className="text-label text-muted-foreground">{c.apoio}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="bg-surface-2 flex flex-col items-start gap-3 rounded-xl border p-5">
            <div className="flex w-full items-center justify-between gap-3">
              <p className="text-body-sm flex items-center gap-2 font-medium">
                <Receipt className="text-indigo size-4" aria-hidden />Sugestão para hoje
              </p>
              <Etiqueta tom="indigo">A receber</Etiqueta>
            </div>
            <div className="grid gap-1">
              <Numero tamanho="xl">{prioridade.valor}</Numero>
              <p className="text-body-sm text-muted-foreground">{prioridade.apoio}</p>
            </div>
            <p className="text-body-sm text-muted-foreground leading-relaxed">
              Comece pelos atendimentos realizados que ainda não foram pagos.
            </p>
            <Link href="/cobrancas" className={cn("mt-auto", estiloBotao())}>
              Revisar cobranças<ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
        </div>
      </Cartao>

      {aberto && <NovaAnalise aoFechar={() => setAberto(false)} aoGerar={gerarAnalise} />}
    </>
  );
}

type TipoAnalise = "comparativa" | "trimestral" | "anual";

const TIPOS = [
  { valor: "comparativa", titulo: "Comparativa", apoio: "Mês a mês", icone: ArrowLeftRight },
  { valor: "trimestral", titulo: "Trimestral", apoio: "Visão de 3 meses", icone: CalendarRange },
  { valor: "anual", titulo: "Anual", apoio: "Visão de 12 meses", icone: CalendarDays },
] as const;

const MESES = [
  { valor: "10", nome: "Outubro" },
  { valor: "11", nome: "Novembro" },
  { valor: "12", nome: "Dezembro · parcial" },
];

function NovaAnalise({ aoFechar, aoGerar }: { aoFechar: () => void; aoGerar: () => void }) {
  const [tipo, setTipo] = React.useState<TipoAnalise>("comparativa");
  const [mes, setMes] = React.useState("11");
  const [referencia, setReferencia] = React.useState("10");
  const disponivel = tipo === "comparativa" && mes === "11" && referencia === "10";
  const mesesIguais = tipo === "comparativa" && mes === referencia;

  const nota = mesesIguais
    ? "Escolha meses diferentes para comparar."
    : tipo === "trimestral"
      ? "A análise trimestral está aqui para demonstrar o fluxo. Nesta prévia, está disponível o comparativo de novembro com outubro."
      : tipo === "anual"
        ? "A análise anual está aqui para demonstrar o fluxo. Nesta prévia, está disponível o comparativo de novembro com outubro."
        : "Disponível nesta prévia: novembro × outubro de 2026.";

  return (
    <Dialog open onOpenChange={(v) => !v && aoFechar()}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-card p-0 sm:max-w-[540px]">
        <form onSubmit={(e) => { e.preventDefault(); if (disponivel) aoGerar(); }}>
          <DialogHeader className="gap-1 border-b p-5 pr-12 text-left">
            <DialogTitle className="text-heading-3">Nova análise</DialogTitle>
            <DialogDescription className="text-body-sm">Escolha o tipo e o período que deseja analisar.</DialogDescription>
          </DialogHeader>

          <div className="grid gap-5 p-5">
            <fieldset>
              <legend className="text-body-sm mb-2 font-medium">Tipo de análise</legend>
              <div className="grid grid-cols-3 gap-2">
                {TIPOS.map((t) => {
                  const Icone = t.icone;
                  return (
                    <label key={t.valor} className="relative cursor-pointer">
                      <input type="radio" name="tipo-analise" value={t.valor} checked={tipo === t.valor} onChange={() => setTipo(t.valor)} className="peer sr-only" />
                      <span className="peer-checked:border-indigo peer-checked:bg-indigo/[0.06] peer-focus-visible:ring-ring/22 flex h-full flex-col items-start gap-2 rounded-controle border p-3 transition-colors peer-focus-visible:ring-3">
                        <Icone className={cn("size-4", tipo === t.valor ? "text-indigo" : "text-muted-foreground")} aria-hidden />
                        <span className="grid gap-0.5">
                          <span className="text-body-sm font-medium">{t.titulo}</span>
                          <span className="text-caption text-muted-foreground">{t.apoio}</span>
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            {tipo === "comparativa" ? (
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="grid gap-2">
                  <label htmlFor="mes-analisado" className="text-body-sm font-medium">Mês analisado</label>
                  <Select value={mes} onValueChange={setMes}>
                    <SelectTrigger id="mes-analisado" className="w-full"><SelectValue /></SelectTrigger>
                    <SelectContent position="popper" align="start">
                      {MESES.map((m) => <SelectItem key={m.valor} value={m.valor}>{m.nome}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <label htmlFor="mes-referencia" className="text-body-sm font-medium">Comparar com</label>
                  <Select value={referencia} onValueChange={setReferencia}>
                    <SelectTrigger id="mes-referencia" className="w-full"><SelectValue /></SelectTrigger>
                    <SelectContent position="popper" align="start">
                      {MESES.map((m) => <SelectItem key={m.valor} value={m.valor}>{m.nome}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            ) : tipo === "trimestral" ? (
              <div className="grid gap-2">
                <label htmlFor="trimestre-analise" className="text-body-sm font-medium">Trimestre</label>
                <Select defaultValue="4">
                  <SelectTrigger id="trimestre-analise" className="w-full"><SelectValue /></SelectTrigger>
                  <SelectContent position="popper"><SelectItem value="4">4º trimestre · outubro a dezembro</SelectItem></SelectContent>
                </Select>
              </div>
            ) : null}

            <div className="grid gap-2">
              <label htmlFor="ano-analise" className="text-body-sm font-medium">Ano</label>
              <Select defaultValue="2026">
                <SelectTrigger id="ano-analise" className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent position="popper"><SelectItem value="2026">2026</SelectItem></SelectContent>
              </Select>
            </div>
            <p id="disponibilidade-analise" role={mesesIguais ? "alert" : undefined} className={cn("text-label rounded-bloco p-3 leading-relaxed", mesesIguais ? "bg-perda-soft text-perda" : "bg-surface-2 text-muted-foreground")}>
              {nota}
            </p>
          </div>

          <div className="flex justify-end gap-2 border-t bg-surface-2/35 p-4">
            <Botao variante="fantasma" onClick={aoFechar}>Cancelar</Botao>
            <Botao type="submit" disabled={!disponivel} aria-describedby="disponibilidade-analise">
              <Sparkles className="size-4" aria-hidden />Gerar análise
            </Botao>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
