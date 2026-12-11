/** Motor local da demonstração. Não agenda tarefas reais nem envia mensagens. */
export interface ConfigCobranca {
  ativa: boolean;
  intervaloDias: number;
  limiteTentativas: number;
  horario: string;
}

export interface EnvioSimulado {
  dia: number;
  horario: string;
  tentativa: number;
  tom: "lembrete" | "cobranca" | "ultima";
}

export interface PlanoPaciente {
  pausada: boolean;
  canceladaEm?: string;
  proximoDia: number | null;
  revisaoDia: number | null;
  envios: EnvioSimulado[];
}

export interface AutomacaoCobrancas {
  config: ConfigCobranca;
  diaAtual: number;
  pacientes: Record<string, PlanoPaciente>;
}

export type SituacaoAutomacao = "fora" | "agendada" | "aguardando" | "pausada" | "cancelada" | "revisao" | "pago";
export type Pagamentos = Record<string, { pagoEm?: string; cobradoEm?: string }>;

export const CONFIG_PADRAO: ConfigCobranca = {
  ativa: false,
  intervaloDias: 3,
  limiteTentativas: 3,
  horario: "09:00",
};

export const AUTOMACAO_INICIAL: AutomacaoCobrancas = {
  config: CONFIG_PADRAO,
  diaAtual: 0,
  pacientes: {},
};

export function dataSimulada(dia: number) {
  return new Date(Date.UTC(2026, 11, 11 + dia)).toISOString().slice(0, 10);
}

export function dataExibida(dia: number, comAno = false) {
  const [ano, mes, data] = dataSimulada(dia).split("-");
  return `${data}/${mes}${comAno ? `/${ano}` : ""}`;
}

export function situacaoAutomacao(estado: AutomacaoCobrancas, paciente: string, pagamentos: Pagamentos): SituacaoAutomacao {
  if (pagamentos[paciente]?.pagoEm) return "pago";
  const plano = estado.pacientes[paciente];
  if (!plano) return "fora";
  if (plano.canceladaEm) return "cancelada";
  if (plano.pausada) return "pausada";
  if (plano.revisaoDia !== null && estado.diaAtual >= plano.revisaoDia) return "revisao";
  if (!estado.config.ativa) return "pausada";
  return plano.envios.length ? "aguardando" : "agendada";
}

export function ativarCobrancas(
  estado: AutomacaoCobrancas,
  config: ConfigCobranca,
  pacientes: readonly { paciente: string }[],
  pagamentos: Pagamentos,
): AutomacaoCobrancas {
  const planos = { ...estado.pacientes };
  for (const { paciente } of pacientes) {
    if (pagamentos[paciente]?.pagoEm) continue;
    const plano = planos[paciente];
    const envios = plano?.envios ?? [];
    const ultimoDia = envios.at(-1)?.dia;
    const limite = envios.length >= config.limiteTentativas;
    planos[paciente] = {
      pausada: plano?.pausada ?? false,
      canceladaEm: plano?.canceladaEm,
      envios,
      proximoDia: limite ? null : Math.max(estado.diaAtual + 1, ultimoDia === undefined ? estado.diaAtual + 1 : ultimoDia + config.intervaloDias),
      revisaoDia: limite && ultimoDia !== undefined ? ultimoDia + config.intervaloDias : null,
    };
  }
  return { ...estado, config: { ...config, ativa: true }, pacientes: planos };
}

export function alternarPaciente(estado: AutomacaoCobrancas, paciente: string): AutomacaoCobrancas {
  const plano = estado.pacientes[paciente];
  if (!plano) return estado;
  const pausada = !plano.pausada;
  return {
    ...estado,
    pacientes: {
      ...estado.pacientes,
      [paciente]: {
        ...plano,
        pausada,
        proximoDia: !pausada && plano.proximoDia !== null ? Math.max(estado.diaAtual + 1, plano.proximoDia) : plano.proximoDia,
      },
    },
  };
}

export function proximoCiclo(estado: AutomacaoCobrancas, pagamentos: Pagamentos): number | null {
  if (!estado.config.ativa) return null;
  const datas: number[] = [];
  for (const [paciente, plano] of Object.entries(estado.pacientes)) {
    if (plano.canceladaEm || plano.pausada || pagamentos[paciente]?.pagoEm) continue;
    if (plano.proximoDia !== null) datas.push(Math.max(estado.diaAtual + 1, plano.proximoDia));
    else if (plano.revisaoDia !== null && plano.revisaoDia > estado.diaAtual) datas.push(plano.revisaoDia);
  }
  return datas.length ? Math.min(...datas) : null;
}

export function simularCiclo(estado: AutomacaoCobrancas, pagamentos: Pagamentos): AutomacaoCobrancas {
  const dia = proximoCiclo(estado, pagamentos);
  if (dia === null) return estado;
  const planos = Object.fromEntries(Object.entries(estado.pacientes).map(([paciente, plano]) => {
    if (plano.canceladaEm || plano.pausada || pagamentos[paciente]?.pagoEm || plano.proximoDia === null || plano.proximoDia > dia) return [paciente, plano];
    if (plano.envios.length >= estado.config.limiteTentativas) return [paciente, { ...plano, proximoDia: null }];
    const tentativa = plano.envios.length + 1;
    const ultima = tentativa >= estado.config.limiteTentativas;
    const tom: EnvioSimulado["tom"] = tentativa === 1 ? "lembrete" : ultima ? "ultima" : "cobranca";
    return [paciente, {
      ...plano,
      envios: [...plano.envios, { dia, horario: estado.config.horario, tentativa, tom }],
      proximoDia: ultima ? null : dia + estado.config.intervaloDias,
      revisaoDia: ultima ? dia + estado.config.intervaloDias : null,
    }];
  }));
  return { ...estado, diaAtual: dia, pacientes: planos };
}

/** Evita recuperar um estado incompleto de versões anteriores da demonstração. */
export function automacaoValida(valor: unknown): valor is AutomacaoCobrancas {
  if (!valor || typeof valor !== "object") return false;
  const e = valor as AutomacaoCobrancas;
  if (!e.config || typeof e.config.ativa !== "boolean" || ![1, 3, 7].includes(e.config.intervaloDias) || ![1, 3, 5].includes(e.config.limiteTentativas) || !["09:00", "11:00", "14:00"].includes(e.config.horario)) return false;
  if (!Number.isInteger(e.diaAtual) || e.diaAtual < 0 || !e.pacientes || typeof e.pacientes !== "object" || Array.isArray(e.pacientes)) return false;
  return Object.values(e.pacientes).every((p) => p && typeof p.pausada === "boolean" && (p.canceladaEm === undefined || /^\d{4}-\d{2}-\d{2}$/.test(p.canceladaEm)) && (p.proximoDia === null || Number.isInteger(p.proximoDia)) && (p.revisaoDia === null || Number.isInteger(p.revisaoDia)) && Array.isArray(p.envios) && p.envios.every((v) => Number.isInteger(v.dia) && Number.isInteger(v.tentativa) && typeof v.horario === "string" && ["lembrete", "cobranca", "ultima"].includes(v.tom)));
}

/** Visão pronta para apresentação: não exige ativação nem avanço de ciclos na interface. */
export function prepararAcompanhamento(estado: AutomacaoCobrancas, pacientes: readonly { paciente: string }[], pagamentos: Pagamentos): AutomacaoCobrancas {
  if (Object.keys(estado.pacientes).length === 0) {
    return simularCiclo(ativarCobrancas(estado, estado.config, pacientes, pagamentos), pagamentos);
  }
  const base: AutomacaoCobrancas = {
    ...estado,
    config: { ...estado.config, ativa: true },
    pacientes: Object.fromEntries(Object.entries(estado.pacientes).map(([nome, plano]) => [nome, plano.pausada
      ? { ...plano, pausada: false, canceladaEm: plano.canceladaEm ?? dataSimulada(estado.diaAtual), proximoDia: null, revisaoDia: null }
      : plano])),
  };
  const novos = pacientes.filter((p) => !base.pacientes[p.paciente] && !pagamentos[p.paciente]?.pagoEm);
  return novos.length ? ativarCobrancas(base, base.config, novos, pagamentos) : base;
}

/** Cancelar interrompe as mensagens, preservando dívida e histórico. */
export function cancelarCobranca(estado: AutomacaoCobrancas, paciente: string, pagamentos: Pagamentos): AutomacaoCobrancas {
  const plano = estado.pacientes[paciente];
  if (!plano || plano.canceladaEm || pagamentos[paciente]?.pagoEm) return estado;
  return { ...estado, pacientes: { ...estado.pacientes, [paciente]: { ...plano, pausada: false, canceladaEm: dataSimulada(estado.diaAtual), proximoDia: null, revisaoDia: null } } };
}

export function retomarCobranca(estado: AutomacaoCobrancas, paciente: string, pagamentos: Pagamentos): AutomacaoCobrancas {
  const plano = estado.pacientes[paciente];
  if (!plano?.canceladaEm || pagamentos[paciente]?.pagoEm) return estado;
  const ultimoDia = plano.envios.at(-1)?.dia ?? estado.diaAtual;
  const limite = plano.envios.length >= estado.config.limiteTentativas;
  return { ...estado, pacientes: { ...estado.pacientes, [paciente]: {
    ...plano, pausada: false, canceladaEm: undefined,
    proximoDia: limite ? null : Math.max(estado.diaAtual + 1, ultimoDia + estado.config.intervaloDias),
    revisaoDia: limite ? Math.max(estado.diaAtual, ultimoDia + estado.config.intervaloDias) : null,
  } } };
}
