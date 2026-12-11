"use client";

import { CalendarClock, Check, ChevronDown, FlaskConical, ShieldCheck, Undo2, CircleX } from "lucide-react";
import { Botao, Etiqueta, Numero } from "@/components/ds/primitivos";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { brl, mensagemPara, type Devedor } from "@/lib/dados";
import { dataExibida, situacaoAutomacao, type AutomacaoCobrancas, type Pagamentos, type SituacaoAutomacao } from "@/lib/cobranca-automatica";

const NOME_TOM = { lembrete: "Lembrete", cobranca: "Cobrança", ultima: "Última tentativa" };

export function EtiquetaAutomacao({ situacao, tentativas }: {
  situacao: SituacaoAutomacao;
  tentativas?: { atual: number; limite: number };
}) {
  const tons = { fora: "perda", agendada: "alerta", aguardando: "alerta", pausada: "neutra", cancelada: "neutra", revisao: "perda", pago: "sucesso" } as const;
  const nomes = { fora: "Em aberto", agendada: "Programada", aguardando: "Aguardando resposta", pausada: "Pausada", cancelada: "Cancelada", revisao: "Revisão manual", pago: "Pago" };
  return <Etiqueta tom={tons[situacao]}>{nomes[situacao]}{situacao === "aguardando" && tentativas && <span data-numero aria-label={`${tentativas.atual} de ${tentativas.limite} tentativas`}>· {tentativas.atual}/{tentativas.limite}</span>}</Etiqueta>;
}

export function AcompanharCobranca({ devedor, estado, pagamentos, aoFechar, aoCancelar, aoRetomar, aoPagar, aoReabrir }: {
  devedor: Devedor;
  estado: AutomacaoCobrancas;
  pagamentos: Pagamentos;
  aoFechar: () => void;
  aoCancelar: () => void;
  aoRetomar: () => void;
  aoPagar: () => void;
  aoReabrir: () => void;
}) {
  const plano = estado.pacientes[devedor.paciente];
  const situacao = situacaoAutomacao(estado, devedor.paciente, pagamentos);
  const pago = situacao === "pago";
  const cancelada = situacao === "cancelada";
  const dias = devedor.diasMaisAntigo + estado.diaAtual;

  return (
    <Dialog open onOpenChange={(v) => !v && aoFechar()}>
      <DialogContent className="flex max-h-[calc(100dvh-2rem)] flex-col gap-0 overflow-hidden rounded-card p-0 sm:max-w-[600px]">
        <DialogHeader className="gap-1 border-b p-5 pr-12 text-left"><DialogTitle className="text-heading-3">Status de {devedor.paciente}</DialogTitle><DialogDescription className="text-body-sm">Histórico e próximos passos da cobrança automática.</DialogDescription></DialogHeader>
        <div className="min-h-0 space-y-5 overflow-y-auto p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-bloco border bg-surface-2 p-4"><div><p className="text-label text-muted-foreground">{pago ? "Pagamento registrado" : "Total em aberto"}</p><Numero tamanho="lg" className="mt-1">{brl(devedor.total)}</Numero><p className="text-label text-muted-foreground mt-1">{devedor.itens.length} atendimentos · {pago ? `pago em ${pagamentos[devedor.paciente].pagoEm!.split("-").reverse().join("/")}` : `mais antigo há ${dias} dias`}</p></div><EtiquetaAutomacao situacao={situacao} tentativas={plano ? { atual: plano.envios.length, limite: estado.config.limiteTentativas } : undefined} /></div>

          {pago && <p className="text-body-sm text-sucesso rounded-bloco bg-sucesso-soft/50 p-3">Pagamento registrado. Nenhuma tentativa de cobrança será realizada.</p>}
          {cancelada && <p className="text-body-sm text-muted-foreground rounded-bloco border bg-surface-2 p-3">Cobrança automática cancelada{plano?.canceladaEm ? ` em ${plano.canceladaEm.split("-").reverse().join("/")}` : ""}. Nenhuma nova mensagem será enviada. O saldo permanece em aberto.</p>}
          {!plano ? (!pago && <div className="space-y-2 py-2"><h3 className="text-body font-medium">Este paciente ainda não entrou na rotina.</h3><p className="text-body-sm text-muted-foreground leading-relaxed">Ao iniciar, o sistema programa as tentativas e acompanha o pagamento. Não é preciso enviar uma cobrança por vez.</p></div>) : <div className="space-y-3">
            <h3 className="text-body font-medium">Linha do tempo</h3>
            {plano.envios.length === 0 && <p className="text-body-sm text-muted-foreground">Nenhuma mensagem simulada ainda.</p>}
            {plano.envios.map((envio) => <details key={envio.tentativa} className="group rounded-bloco border"><summary className="focus-visible:ring-ring/22 flex cursor-pointer list-none items-center gap-3 rounded-bloco p-3 outline-none focus-visible:ring-3 [&::-webkit-details-marker]:hidden"><span className="bg-sucesso-soft text-sucesso flex size-7 shrink-0 items-center justify-center rounded-full"><Check className="size-3.5" aria-hidden /></span><span className="grid flex-1 gap-0.5"><span className="text-body-sm font-medium">{envio.tentativa}ª tentativa · {NOME_TOM[envio.tom]}</span><span className="text-label text-muted-foreground">{dataExibida(envio.dia)} às {envio.horario} · envio simulado</span></span><ChevronDown className="text-muted-foreground size-4 transition-transform group-open:rotate-180" aria-hidden /></summary><p className="text-body-sm border-t bg-surface-2/50 p-4 leading-relaxed whitespace-pre-wrap">{mensagemPara({ ...devedor, diasMaisAntigo: devedor.diasMaisAntigo + envio.dia }, envio.tom)}</p></details>)}
            {!pago && !cancelada && plano.proximoDia !== null && <div className="flex items-start gap-3 rounded-bloco border border-dashed p-3"><CalendarClock className="text-indigo mt-0.5 size-5 shrink-0" aria-hidden /><div><p className="text-body-sm font-medium">Próxima tentativa · {plano.envios.length + 1} de {estado.config.limiteTentativas}</p><p className="text-label text-muted-foreground mt-1">{situacao === "pausada" ? "Pausada · retome para continuar" : `${dataExibida(Math.max(estado.diaAtual + 1, plano.proximoDia))} às ${estado.config.horario} · se o pagamento continuar em aberto`}</p></div></div>}
            {!pago && !cancelada && plano.revisaoDia !== null && <div className="flex items-start gap-3 rounded-bloco bg-alerta-soft/50 p-3"><ShieldCheck className="text-alerta mt-0.5 size-5 shrink-0" aria-hidden /><div><p className="text-body-sm font-medium">{situacao === "revisao" ? "Encaminhado para revisão manual" : `Revisão manual em ${dataExibida(plano.revisaoDia)}`}</p><p className="text-label text-muted-foreground mt-1">Limite de tentativas atingido. Nenhum novo envio automático após esta etapa.</p></div></div>}
          </div>}

          <details className="group border-t pt-3"><summary className="text-body-sm focus-visible:ring-ring/22 flex cursor-pointer list-none items-center justify-between gap-3 rounded-controle outline-none focus-visible:ring-3 [&::-webkit-details-marker]:hidden">Ver atendimentos<ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden /></summary><ul className="mt-2 divide-y">{devedor.itens.map((i) => <li key={i.id} className="text-body-sm flex justify-between gap-3 py-3"><span>{i.procedimento}<span className="text-muted-foreground block text-label">{i.data.split("-").reverse().join("/")}</span></span><span data-numero className="shrink-0 font-medium">{brl(i.valor)}</span></li>)}</ul></details>
          <p className="text-label text-muted-foreground inline-flex items-center gap-1.5"><FlaskConical className="size-3.5" aria-hidden />Histórico de demonstração. Nenhuma mensagem foi enviada de verdade.</p>
        </div>
        <div className="flex shrink-0 flex-wrap justify-between gap-2 border-t bg-surface-2/35 p-4">
          <div>{!pago && plano && (cancelada
            ? <Botao variante="contorno" onClick={aoRetomar}><Undo2 className="size-4" aria-hidden />Retomar cobrança</Botao>
            : <Botao variante="contorno" className="border-perda/20 text-perda hover:bg-perda-soft" onClick={aoCancelar}><CircleX className="size-4" aria-hidden />Cancelar cobrança</Botao>)}</div>
          <div className="flex flex-wrap gap-2">
            {pago ? <Botao variante="contorno" onClick={aoReabrir}><Undo2 className="size-4" aria-hidden />Reabrir cobrança</Botao> : <Botao variante={plano ? "primario" : "contorno"} onClick={aoPagar}><Check className="size-4" aria-hidden />Marcar como pago</Botao>}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
