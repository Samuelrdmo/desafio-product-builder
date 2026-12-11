/** Respostas do protótipo, calculadas no servidor. Sem modelo generativo. */
import {
  agendaFutura,
  analiseAutomatica,
  brl,
  devedores,
  diagnostico,
  faturamentoPorProcedimento,
  resumoDoMes,
} from "./dados";

export interface RespostaAssistente {
  id: string;
  titulo: string;
  texto: string;
  pontos?: string[];
  acao?: string;
}

export function respostasAssistente(): RespostaAssistente[] {
  const a = analiseAutomatica();
  const d = diagnostico();
  const agenda = agendaFutura();
  const fila = devedores();
  const respostas: RespostaAssistente[] = [
    {
      id: "resumo",
      titulo: a.manchete,
      texto: a.resumo,
      pontos: [
        `${brl(d.trimestre.emAberto)} em atendimentos realizados e ainda não pagos.`,
        "Próximo passo: revisar os pagamentos em aberto e iniciar os contatos.",
      ],
      acao: "Revisar cobranças",
    },
    {
      id: "cobrancas",
      titulo: "Comece pelas cobranças com maior impacto.",
      texto: `Há ${brl(d.trimestre.emAberto)} em aberto, distribuídos entre ${fila.length} pacientes. A fila combina valor e tempo de atraso para definir a prioridade.`,
      pontos: fila.slice(0, 3).map((p) =>
        `${p.paciente}: ${brl(p.total)} · atendimento mais antigo há ${p.diasMaisAntigo} dias.`,
      ),
      acao: "Abrir fila de cobranças",
    },
    {
      id: "origens",
      titulo: "A queda está concentrada nas origens da agenda.",
      texto: a.leitura[1],
      pontos: d.origens.map((o) =>
        `${o.nome}: ${o.antes} em outubro → ${o.depois} em novembro (${o.delta > 0 ? "+" : ""}${o.delta}).`,
      ),
    },
    {
      id: "agenda",
      titulo: "Dezembro ainda tem receita potencial na agenda.",
      texto: `São ${agenda.qtd} consultas agendadas até 31/12, no valor de ${brl(agenda.valor)}. Esse valor ainda não é faturamento recebido: depende dos atendimentos e dos pagamentos.`,
      pontos: ["Confirme a presença dos pacientes e acompanhe eventuais remarcações."],
    },
    {
      id: "faltas",
      titulo: "As faltas merecem uma frente própria.",
      texto: `No trimestre, ${d.trimestre.faltasQtd} faltas representam ${brl(d.trimestre.faltasValor)} em atendimentos que não aconteceram. Esse valor não deve ser somado ao faturamento nem às cobranças de serviços realizados.`,
      pontos: ["Revise as confirmações de agenda e a política de cancelamento."],
    },
  ];

  for (const mes of [10, 11, 12]) {
    const m = resumoDoMes(mes);
    const periodo = `${m.nome} de 2026${mes === 12 ? " (parcial até 11/12)" : ""}`;
    const procedimentos = faturamentoPorProcedimento(mes);
    respostas.push(
      {
        id: `faturamento:${mes}`,
        titulo: `Entraram ${brl(m.faturamento)} em ${m.nome}.`,
        texto: `Em ${periodo}, esse é o total das consultas realizadas e pagas. Há ainda ${brl(m.emAberto)} em ${m.emAbertoQtd} atendimentos realizados sem pagamento.`,
        pontos: mes === 12
          ? ["O mês está em curso. Compare períodos equivalentes antes de concluir que houve queda."]
          : mes === 11 ? [a.resumo] : undefined,
      },
      {
        id: `ticket:${mes}`,
        titulo: `O ticket médio de ${m.nome} é ${brl(m.ticketMedio)}.`,
        texto: `Referência: ${periodo}. Avaliações e retornos gratuitos ficam fora dessa média.`,
        pontos: ["Ticket médio é diferente do total que entrou no caixa."],
      },
      {
        id: `procedimentos:${mes}`,
        titulo: `Os procedimentos que mais faturaram em ${m.nome}.`,
        texto: `Receita de consultas realizadas e pagas em ${periodo}.`,
        pontos: procedimentos.slice(0, 3).map((p) => `${p.nome}: ${brl(p.valor)}.`),
      },
      {
        id: `consultas:${mes}`,
        titulo: `${m.consultas} consultas na agenda de ${m.nome}.`,
        texto: `Em ${periodo}, ${m.realizadas} foram realizadas, ${m.faltas} tiveram falta e ${m.cancelamentos} foram canceladas.`,
        pontos: mes === 12 ? [`${agenda.qtd} consultas ainda estão agendadas até 31/12.`] : undefined,
      },
    );
  }
  return respostas;
}
