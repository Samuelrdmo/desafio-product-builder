"use client";

/** Tela 2: rotina de cobranças com cadência e histórico inteiramente simulados. */
import * as React from "react";
import {
  Check,
  ChevronDown,
  Clock,
  Hourglass,
  Eye,
  Search,
  TriangleAlert,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { BarraProgresso } from "@/components/ds/graficos";
import {
  BotaoIcone,
  Cartao,
  Etiqueta,
  IconeQuadrado,
  Numero,
} from "@/components/ds/primitivos";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  brl,
  dataCurta,
  faixaDe,
  type Devedor,
  type FaixaId,
} from "@/lib/dados";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { AcompanharCobranca, EtiquetaAutomacao } from "./automacao-cobrancas";
import { AUTOMACAO_INICIAL, automacaoValida, cancelarCobranca, dataExibida, dataSimulada, prepararAcompanhamento, retomarCobranca, situacaoAutomacao, type Pagamentos } from "@/lib/cobranca-automatica";
import { LinhasEsqueleto } from "./esqueletos";
import { usePersistencia } from "@/lib/use-persistencia";

/* ------------------------------------------------------------------ *
 * Estado de trabalho — sobrevive ao refresh.
 * ------------------------------------------------------------------ */
type Ordem = "prioridade" | "antigo" | "valor";
const CHAVE = "aurora:cobrancas";
const CHAVE_AUTOMACAO = "aurora:automacao-cobrancas:v1";
const REGISTRO_VAZIO: Pagamentos = {};

const ROTULO_ORDEM: Record<Ordem, string> = {
  prioridade: "Prioridade de acompanhamento",
  antigo: "Mais antigos",
  valor: "Maior valor",
};

const FAIXAS_UI: {
  id: FaixaId;
  rotulo: string;
  tom: "indigo" | "alerta" | "perda";
  cor: string;
  icone: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "ate30", rotulo: "Até 30 dias", tom: "indigo", cor: "var(--indigo)", icone: Clock },
  { id: "d31a60", rotulo: "31 a 60 dias", tom: "alerta", cor: "var(--alerta)", icone: Hourglass },
  { id: "mais60", rotulo: "Mais de 60 dias", tom: "perda", cor: "var(--perda)", icone: TriangleAlert },
];

/* ================================================================== *
 * Tela
 * ================================================================== */
export function FilaCobrancas({
  devedores,
  totalGeral,
  faturamentoTrimestre,
}: {
  devedores: Devedor[];
  totalGeral: number;
  faturamentoTrimestre: number;
}) {
  const { valor: registro, gravar, pronto } = usePersistencia(CHAVE, REGISTRO_VAZIO);
  const { valor: estadoArmazenado, gravar: gravarAutomacao } = usePersistencia(CHAVE_AUTOMACAO, AUTOMACAO_INICIAL, automacaoValida);
  const automacao = React.useMemo(() => prepararAcompanhamento(estadoArmazenado, devedores, registro), [estadoArmazenado, devedores, registro]);

  React.useEffect(() => {
    if (pronto && JSON.stringify(automacao) !== JSON.stringify(estadoArmazenado)) gravarAutomacao(automacao);
  }, [pronto, automacao, estadoArmazenado, gravarAutomacao]);

  const [busca, setBusca] = React.useState("");
  const [buscaAplicada, setBuscaAplicada] = React.useState("");
  const buscando = busca.trim().toLowerCase() !== buscaAplicada.trim().toLowerCase();
  React.useEffect(() => {
    if (!buscando) return;
    const timer = window.setTimeout(() => setBuscaAplicada(busca), 1000);
    return () => window.clearTimeout(timer);
  }, [busca, buscando]);
  const [faixa, setFaixa] = React.useState<FaixaId | null>(null);
  const [ordem, setOrdem] = React.useState<Ordem>("prioridade");
  const [expandido, setExpandido] = React.useState<string | null>(null);
  const [aberto, setAberto] = React.useState<string | null>(null);

  const porPaciente = React.useMemo(
    () => new Map(devedores.map((d) => [d.paciente, d])),
    [devedores],
  );

  /* ---------------- números do topo ---------------- */
  const emFila = devedores.filter(
    (d) => !registro[d.paciente]?.pagoEm,
  );
  const emAberto = emFila.reduce((s, d) => s + d.total, 0);
  const recuperado = totalGeral - emAberto;
  const resolvidos = devedores.length - emFila.length;
  const itensAbertos = emFila.flatMap((d) => d.itens);
  const porFaixa = FAIXAS_UI.map((f) => {
    const dentro = itensAbertos.filter((c) => faixaDe(c.dias + automacao.diaAtual) === f.id);
    return { ...f, valor: dentro.reduce((s, c) => s + c.valor, 0), qtd: dentro.length };
  });

  /* ---------------- a fila ---------------- */
  const termo = buscaAplicada.trim().toLowerCase();
  const lista = devedores.filter((d) =>
    (!faixa || d.itens.some((i) => faixaDe(i.dias + automacao.diaAtual) === faixa)) &&
    (!termo || d.paciente.toLowerCase().includes(termo) || d.itens.some((i) => i.procedimento.toLowerCase().includes(termo))),
  ).sort((a, b) => {
    const pagos = Number(!!registro[a.paciente]?.pagoEm) - Number(!!registro[b.paciente]?.pagoEm);
    if (pagos) return pagos;
    if (ordem === "antigo") return b.diasMaisAntigo - a.diasMaisAntigo;
    if (ordem === "valor") return b.total - a.total;
    const revisao = Number(situacaoAutomacao(automacao, b.paciente, registro) === "revisao") - Number(situacaoAutomacao(automacao, a.paciente, registro) === "revisao");
    return revisao || b.prioridade - a.prioridade;
  });

  const selecionado = aberto ? porPaciente.get(aberto) : undefined;

  /* ---------------- ações ---------------- */
  const marcarPago = React.useCallback(
    (d: Devedor) => {
      const anterior = registro;
      gravar({
        ...registro,
        [d.paciente]: { ...registro[d.paciente], pagoEm: dataSimulada(automacao.diaAtual) },
      });
      setAberto((atual) => (atual === d.paciente ? null : atual));
      toast.success(`${brl(d.total)} baixados`, {
        description: `${d.paciente} · ${d.itens.length} atendimento${
          d.itens.length > 1 ? "s" : ""
        } com pagamento registrado.`,
        action: { label: "Desfazer", onClick: () => gravar(anterior) },
      });
    },
    [registro, gravar, automacao.diaAtual],
  );

  function reabrir(d: Devedor) {
    const copia = { ...registro };
    delete copia[d.paciente];
    gravar(copia);
  }

  function cancelar(d: Devedor) {
    const anterior = automacao;
    gravarAutomacao(cancelarCobranca(automacao, d.paciente, registro));
    toast.message("Cobrança cancelada", {
      description: `${d.paciente} não receberá novas mensagens. O saldo continua em aberto.`,
      action: { label: "Desfazer", onClick: () => gravarAutomacao(anterior) },
    });
  }

  function retomar(d: Devedor) {
    gravarAutomacao(retomarCobranca(automacao, d.paciente, registro));
    toast.success("Cobrança retomada", { description: d.paciente });
  }

  const tudoResolvido = pronto && emFila.length === 0;
  const progresso = totalGeral ? recuperado / totalGeral : 0;

  /* ================================================================ */
  return (
    <div id="conteudo" className="mx-auto w-full max-w-[1240px] px-4 py-6 md:px-6 lg:px-8">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-heading-1">
            Cobranças
          </h1>
          <p className="text-muted-foreground mt-1.5 max-w-[60ch] text-sm leading-relaxed">
            Acompanhe as cobranças automáticas e os pagamentos em um só lugar.
          </p>
        </div>
      </header>

      {/* ---------- cartões de recorte ---------- */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Cartao destaque className="flex flex-col gap-4">
          <div className="flex items-start justify-between gap-3">
            <IconeQuadrado tom="branco">
              <Wallet />
            </IconeQuadrado>
            <span className="rounded-chip bg-white/18 px-2.5 py-1 text-xs font-semibold">
              {((emAberto / faturamentoTrimestre) * 100).toFixed(0)}% do
              trimestre
            </span>
          </div>
          <div>
            <p className="text-[13px] font-medium text-white/90">
              Em aberto agora
            </p>
            <Numero tamanho="lg" className="mt-1">
              {brl(emAberto)}
            </Numero>
            <p className="mt-1.5 text-xs text-white/90">
              {emFila.reduce((s, d) => s + d.itens.length, 0)} atendimentos ·{" "}
              {emFila.length} pacientes
            </p>
          </div>
          <div className="mt-auto border-t border-white/15 pt-3">
            <div className="mb-2 flex items-baseline justify-between text-xs">
              <span className="text-white/90">
                {resolvidos} de {devedores.length} resolvidos
              </span>
              <span data-numero className="font-semibold">
                {brl(recuperado)}
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-chip bg-white/20">
              <div
                className="h-full rounded-chip bg-white transition-[width] duration-500"
                style={{ width: `${Math.max(progresso * 100, 1)}%` }}
              />
            </div>
          </div>
        </Cartao>

        {porFaixa.map((f) => {
          const ativa = faixa === f.id;
          const IconeFaixa = f.icone;
          return (
            <button
              key={f.id}
              type="button"
              aria-pressed={ativa}
              onClick={() => setFaixa(ativa ? null : f.id)}
              className={cn(
                "cartao-base rounded-card focus-visible:ring-ring flex flex-col gap-4 p-5 text-left transition",
                "hover:border-indigo/30 hover:bg-surface-2/50 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none",
                ativa && "ring-indigo ring-2",
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <IconeQuadrado tom={f.tom}>
                  <IconeFaixa />
                </IconeQuadrado>
                {ativa && <Etiqueta tom="indigo">filtrando</Etiqueta>}
              </div>
              <div>
                <p className="text-muted-foreground text-[13px] font-medium">
                  {f.rotulo}
                </p>
                <Numero tamanho="lg" className="mt-1">
                  {brl(f.valor)}
                </Numero>
                <p className="text-muted-foreground mt-1.5 text-xs">
                  {f.qtd} atendimentos
                </p>
              </div>
              <div className="mt-auto border-t pt-3">
                <BarraProgresso
                  fracao={emAberto ? f.valor / emAberto : 0}
                  cor={f.cor}
                />
              </div>
            </button>
          );
        })}
      </div>



      {/* ---------- a fila ---------- */}
      <Cartao className="mt-4 flex flex-col gap-5">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative min-w-[220px] flex-1">
            <Search
              className="text-muted-foreground pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2"
              aria-hidden
            />
            <Input
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar paciente ou procedimento"
              aria-label="Buscar paciente ou procedimento"
              className="pl-10"
            />
          </div>

          <span aria-live="polite" role="status" className="text-muted-foreground px-1 text-[13px] whitespace-nowrap">
            {buscando ? "Buscando…" : `${lista.length} ${lista.length === 1 ? "paciente" : "pacientes"}`}
          </span>

          <Select value={ordem} onValueChange={(v) => setOrdem(v as Ordem)}>
            <SelectTrigger
              aria-label="Ordenar a fila"
              className="min-w-[230px]"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="rounded-bloco">
              {(Object.keys(ROTULO_ORDEM) as Ordem[]).map((o) => (
                <SelectItem key={o} value={o}>
                  {ROTULO_ORDEM[o]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {tudoResolvido && (
          <div className="bg-sucesso-soft/50 text-sucesso flex items-center gap-3 rounded-bloco border border-sucesso/10 p-4" role="status">
            <Check className="size-5 shrink-0" aria-hidden />
            <p className="text-body-sm">Todos os {devedores.length} pacientes estão pagos. {brl(totalGeral)} recuperados.</p>
          </div>
        )}

          <div className="overflow-x-auto">
            <table aria-busy={buscando} className="w-full min-w-[880px] border-collapse">
              <caption className="sr-only">
                Pacientes da cobrança, incluindo pagos, ordenados por{" "}
                {ROTULO_ORDEM[ordem].toLowerCase()}
              </caption>
              <thead>
                <tr className="bg-sunken text-muted-foreground text-left text-[11px] font-semibold tracking-[0.04em] uppercase">
                  <th scope="col" className="rounded-l-controle py-3 pl-4">
                    Paciente
                  </th>
                  <th scope="col" className="py-3">
                    Mais antigo
                  </th>
                  <th scope="col" className="py-3">
                    Situação
                  </th>
                  <th scope="col" className="py-3">
                    Próxima ação
                  </th>
                  <th scope="col" className="py-3 text-right">
                    Total
                  </th>
                  <th scope="col" className="rounded-r-controle py-3 pr-4">
                    <span className="sr-only">Ações</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {buscando ? <LinhasEsqueleto /> : lista.map((d) => {
                  const estado = situacaoAutomacao(automacao, d.paciente, registro);
                  const plano = automacao.pacientes[d.paciente];
                  const expandida = expandido === d.paciente;

                  return (
                    <React.Fragment key={d.paciente}>
                      <tr
                        className="border-hairline hover:bg-sunken/60 border-b transition"
                      >
                        <th
                          scope="row"
                          className="py-3 pl-4 text-left font-normal"
                        >
                          <div className="flex items-center gap-3">
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold">
                                {d.paciente}
                              </p>
                              {d.itens.length > 1 ? (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setExpandido(expandida ? null : d.paciente)
                                  }
                                  aria-expanded={expandida}
                                  className="text-indigo mt-0.5 inline-flex items-center gap-1 text-[12px] font-semibold"
                                >
                                  {d.itens.length} atendimentos
                                  <ChevronDown
                                    className={cn(
                                      "size-3.5 transition",
                                      expandida && "rotate-180",
                                    )}
                                    aria-hidden
                                  />
                                </button>
                              ) : (
                                <p className="text-muted-foreground mt-0.5 truncate text-[12px]">
                                  {d.itens[0].procedimento}
                                </p>
                              )}
                            </div>
                          </div>
                        </th>

                        <td className="py-3 whitespace-nowrap">
                          <span data-numero className="text-sm">
                            {estado === "pago" ? "Quitado" : `${d.diasMaisAntigo + automacao.diaAtual} dias`}
                          </span>
                          <span className="text-muted-foreground block text-[12px]">
                            {dataCurta(estado === "pago" ? registro[d.paciente].pagoEm! : d.itens[0].data)}
                          </span>
                        </td>

                        <td className="py-3">
                          <EtiquetaAutomacao situacao={estado} tentativas={plano ? { atual: plano.envios.length, limite: automacao.config.limiteTentativas } : undefined} />
                        </td>
                        <td className="py-3 text-body-sm whitespace-nowrap">
                          {estado === "pago" ? <span className="text-muted-foreground">Concluído</span>
                            : estado === "cancelada" ? <span className="text-muted-foreground">Sem novos envios</span>
                            : estado === "revisao" ? <span className="text-alerta">Revisar caso</span>
                            : estado === "pausada" ? <span className="text-muted-foreground">Aguardando retomada</span>
                            : plano?.proximoDia != null ? <><span data-numero>{dataExibida(Math.max(automacao.diaAtual + 1, plano.proximoDia))}</span><span className="text-caption text-muted-foreground block">às {automacao.config.horario}</span></>
                            : plano?.revisaoDia != null ? <><span data-numero>{dataExibida(plano.revisaoDia)}</span><span className="text-caption text-muted-foreground block">revisão manual</span></>
                            : <span className="text-muted-foreground">Não programada</span>}
                        </td>

                        <td
                          data-numero
                          className="py-3 text-right text-sm font-semibold whitespace-nowrap"
                        >
                          {brl(d.total)}
                        </td>

                        <td className="py-3 pr-4 pl-3">
                          <div className="flex items-center justify-end gap-2">
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <BotaoIcone
                                  onClick={() => setAberto(d.paciente)}
                                  aria-label={`Ver status de ${d.paciente}`}
                                >
                                  <Eye className="size-4" aria-hidden />
                                </BotaoIcone>
                              </TooltipTrigger>
                              <TooltipContent>Ver status</TooltipContent>
                            </Tooltip>
                          </div>
                        </td>
                      </tr>

                      {expandida &&
                        d.itens.map((i) => (
                          <tr
                            key={i.id}
                            className="border-hairline bg-sunken/50 border-b"
                          >
                            <td className="py-2.5 pl-7 text-[13px]">
                              {i.procedimento}
                              <span className="text-muted-foreground">
                                {" · "}
                                {i.profissional}
                              </span>
                            </td>
                            <td className="text-muted-foreground py-2.5 text-[13px]">
                              {dataCurta(i.data)}
                            </td>
                            <td colSpan={2} className="text-muted-foreground py-2.5 text-[13px]">
                              {i.dias + automacao.diaAtual} dias
                            </td>
                            <td
                              data-numero
                              className="py-2.5 text-right text-[13px] font-medium"
                            >
                              {brl(i.valor)}
                            </td>
                            <td />
                          </tr>
                        ))}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>

            {!buscando && lista.length === 0 && (
              <p className="text-muted-foreground py-14 text-center text-sm">
                Nenhum paciente neste recorte.
              </p>
            )}
          </div>
      </Cartao>

      {selecionado && <AcompanharCobranca
        key={selecionado.paciente}
        devedor={selecionado}
        estado={automacao}
        pagamentos={registro}
        aoFechar={() => setAberto(null)}
        aoCancelar={() => cancelar(selecionado)}
        aoRetomar={() => retomar(selecionado)}
        aoPagar={() => marcarPago(selecionado)}
        aoReabrir={() => reabrir(selecionado)}
      />}
    </div>
  );
}
