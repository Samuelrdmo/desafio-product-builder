/**
 * Toda a leitura dos dados mora aqui. Nenhuma tela calcula nada sozinha.
 * src/data/dados.json é o arquivo do desafio, sem edição. Só este arquivo
 * conhece o formato bruto; os componentes recebem números prontos.
 */
import arquivo from "@/data/dados.json";
import {
  HOJE,
  type Consulta,
  type ConsultaBruta,
  type Status,
} from "./tipos";

/**
 * O arquivo do desafio não traz telefone, e a Tela 2 precisa de um para
 * abrir o WhatsApp. Derivo um número fixo a partir da ficha: mesmo paciente,
 * mesmo número, sempre. É o único dado inventado no app.
 */
function telefoneDe(paciente: string) {
  const ficha = Number(paciente.replace(/\D/g, "")) || 0;
  const linha = String(10_000_000 + ((ficha * 7919) % 90_000_000));
  return `+55119${linha}`;
}

export const consultas: Consulta[] = (
  arquivo.consultas as ConsultaBruta[]
).map((c) => ({ ...c, telefone: telefoneDe(c.paciente) }));

export const CLINICA = arquivo.clinica;

/* ------------------------------------------------------------------ *
 * Formatação
 * ------------------------------------------------------------------ */
export const brl = (n: number) =>
  n.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0,
  });

export const brlExato = (n: number) =>
  n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export const num = (n: number) => n.toLocaleString("pt-BR");

export const pct = (n: number, casas = 0) =>
  `${n > 0 ? "+" : ""}${n.toLocaleString("pt-BR", {
    minimumFractionDigits: casas,
    maximumFractionDigits: casas,
  })}%`;

const MESES = [
  "janeiro",
  "fevereiro",
  "março",
  "abril",
  "maio",
  "junho",
  "julho",
  "agosto",
  "setembro",
  "outubro",
  "novembro",
  "dezembro",
];

export const nomeDoMes = (mes: number) => MESES[mes - 1];

export const dataCurta = (iso: string) => {
  const [, m, d] = iso.split("-");
  return `${d}/${m}`;
};

export const diasDesde = (iso: string) => {
  const [a, m, d] = iso.split("-").map(Number);
  const alvo = new Date(a, m - 1, d);
  return Math.round((HOJE.getTime() - alvo.getTime()) / 86_400_000);
};

/**
 * Como chamar a pessoa na mensagem. Com nomes reais, o primeiro nome.
 * Os dados do desafio são anonimizados ("Paciente 016"), e aí o rótulo
 * inteiro é o nome — "Oi, Paciente" não existe.
 */
export const primeiroNome = (paciente: string) =>
  /^paciente\s+\d+$/i.test(paciente.trim())
    ? paciente.trim()
    : paciente.trim().split(" ")[0];

/* ------------------------------------------------------------------ *
 * Recortes básicos
 * ------------------------------------------------------------------ */
const mesDe = (c: Consulta) => Number(c.data.slice(5, 7));
const noMes = (mes: number) => consultas.filter((c) => mesDe(c) === mes);
const soma = (lista: Consulta[]) => lista.reduce((s, c) => s + c.valor, 0);
const porStatus = (lista: Consulta[], status: Status) =>
  lista.filter((c) => c.status === status);

/** Faturamento, na definição do brief: realizadas E pagas. */
const faturamento = (lista: Consulta[]) =>
  soma(lista.filter((c) => c.status === "realizada" && c.pago));

/* ------------------------------------------------------------------ *
 * Resumo de um mês
 * ------------------------------------------------------------------ */
export interface ResumoMes {
  mes: number;
  nome: string;
  consultas: number;
  realizadas: number;
  faturamento: number;
  /** Realizadas mas não pagas: dinheiro trabalhado que não entrou. */
  emAberto: number;
  emAbertoQtd: number;
  faltas: number;
  faltasValor: number;
  cancelamentos: number;
  cancelamentosValor: number;
  ticketMedio: number;
  /** Faltas sobre consultas que deveriam ter acontecido. */
  taxaFalta: number;
}

export function resumoDoMes(mes: number): ResumoMes {
  const lista = noMes(mes);
  const realizadas = porStatus(lista, "realizada");
  const faltas = porStatus(lista, "faltou");
  const cancelamentos = porStatus(lista, "cancelada");
  const abertas = realizadas.filter((c) => !c.pago && c.valor > 0);
  const comValor = realizadas.filter((c) => c.valor > 0);
  const compareceram = realizadas.length + faltas.length;

  return {
    mes,
    nome: nomeDoMes(mes),
    consultas: lista.length,
    realizadas: realizadas.length,
    faturamento: faturamento(lista),
    emAberto: soma(abertas),
    emAbertoQtd: abertas.length,
    faltas: faltas.length,
    faltasValor: soma(faltas),
    cancelamentos: cancelamentos.length,
    cancelamentosValor: soma(cancelamentos),
    // Avaliação e Retorno são gratuitos: entram na agenda, não no ticket.
    ticketMedio: comValor.length ? soma(comValor) / comValor.length : 0,
    taxaFalta: compareceram ? (faltas.length / compareceram) * 100 : 0,
  };
}

export const variacao = (atual: number, anterior: number) =>
  anterior === 0 ? 0 : ((atual - anterior) / anterior) * 100;

/* ------------------------------------------------------------------ *
 * Quebras
 * ------------------------------------------------------------------ */
export interface Fatia {
  nome: string;
  valor: number;
  qtd: number;
}

function agrupar(lista: Consulta[], chave: (c: Consulta) => string): Fatia[] {
  const mapa = new Map<string, Fatia>();
  for (const c of lista) {
    const nome = chave(c);
    const atual = mapa.get(nome) ?? { nome, valor: 0, qtd: 0 };
    atual.valor += c.valor;
    atual.qtd += 1;
    mapa.set(nome, atual);
  }
  return [...mapa.values()].sort((a, b) => b.valor - a.valor);
}

export const faturamentoPorProcedimento = (mes: number) =>
  agrupar(
    noMes(mes).filter((c) => c.status === "realizada" && c.pago),
    (c) => c.procedimento,
  );

export const faturamentoPorProfissional = (mes: number) =>
  agrupar(
    noMes(mes).filter((c) => c.status === "realizada" && c.pago),
    (c) => c.profissional,
  );

export const consultasPorOrigem = (mes: number) =>
  agrupar(noMes(mes), (c) => c.origem);

export interface MudancaDeOrigem {
  nome: string;
  antes: number;
  depois: number;
  delta: number;
}

/** De onde a agenda encolheu (ou cresceu) entre dois meses. */
export function origensQueMudaram(
  mes: number,
  anterior: number,
): MudancaDeOrigem[] {
  const nomes = [...new Set(consultas.map((c) => c.origem))];
  return nomes
    .map((nome) => {
      const antes = noMes(anterior).filter((c) => c.origem === nome).length;
      const depois = noMes(mes).filter((c) => c.origem === nome).length;
      return { nome, antes, depois, delta: depois - antes };
    })
    .sort((a, b) => a.delta - b.delta);
}

/** Agenda confirmada daqui pra frente — o que ainda vai acontecer. */
export function agendaFutura() {
  const lista = porStatus(consultas, "agendada");
  return { qtd: lista.length, valor: soma(lista) };
}

/* ------------------------------------------------------------------ *
 * O diagnóstico — a frase que a Tela 1 precisa dizer
 * ------------------------------------------------------------------ */
export interface Diagnostico {
  atual: ResumoMes;
  anterior: ResumoMes;
  varFaturamento: number;
  varConsultas: number;
  varTicket: number;
  varFaltas: number;
  /** De onde a agenda encolheu. */
  origens: MudancaDeOrigem[];
  /** Os dois vazamentos do trimestre, lado a lado. */
  trimestre: {
    faturamento: number;
    emAberto: number;
    emAbertoQtd: number;
    emAbertoPacientes: number;
    emAbertoPct: number;
    faltasValor: number;
    faltasQtd: number;
  };
}

export function diagnostico(): Diagnostico {
  // Novembro é o último mês fechado; dezembro ainda está correndo.
  const atual = resumoDoMes(11);
  const anterior = resumoDoMes(10);

  const abertas = consultas.filter((c) => c.status === "realizada" && !c.pago && c.valor > 0);
  const faltas = porStatus(consultas, "faltou");
  const fat = faturamento(consultas);

  return {
    atual,
    anterior,
    varFaturamento: variacao(atual.faturamento, anterior.faturamento),
    varConsultas: variacao(atual.consultas, anterior.consultas),
    varTicket: variacao(atual.ticketMedio, anterior.ticketMedio),
    varFaltas: variacao(atual.faltas, anterior.faltas),
    origens: origensQueMudaram(11, 10),
    trimestre: {
      faturamento: fat,
      emAberto: soma(abertas),
      emAbertoQtd: abertas.length,
      emAbertoPacientes: new Set(abertas.map((c) => c.paciente)).size,
      emAbertoPct: (soma(abertas) / fat) * 100,
      faltasValor: soma(faltas),
      faltasQtd: faltas.length,
    },
  };
}

/* ------------------------------------------------------------------ *
 * Cobranças — o modelo da Tela 2
 * ------------------------------------------------------------------ */
export interface Cobranca extends Consulta {
  dias: number;
}

export interface Devedor {
  paciente: string;
  telefone: string;
  total: number;
  /** Do atendimento mais antigo em aberto. */
  diasMaisAntigo: number;
  itens: Cobranca[];
  /** Valor × tempo, normalizado. Define a ordem padrão da fila. */
  prioridade: number;
}

export const FAIXAS = [
  { id: "ate30", rotulo: "Até 30 dias", min: 0, max: 30 },
  { id: "d31a60", rotulo: "31 a 60 dias", min: 31, max: 60 },
  { id: "mais60", rotulo: "Mais de 60 dias", min: 61, max: Infinity },
] as const;

export type FaixaId = (typeof FAIXAS)[number]["id"];

export const faixaDe = (dias: number): FaixaId =>
  dias > 60 ? "mais60" : dias > 30 ? "d31a60" : "ate30";

/** Uma linha por paciente, não por atendimento. Ver LEIA-ME. */
export function devedores(): Devedor[] {
  const abertas: Cobranca[] = consultas
    .filter((c) => c.status === "realizada" && !c.pago && c.valor > 0)
    .map((c) => ({ ...c, dias: diasDesde(c.data) }));

  const mapa = new Map<string, Devedor>();
  for (const c of abertas) {
    const atual = mapa.get(c.paciente) ?? {
      paciente: c.paciente,
      telefone: c.telefone,
      total: 0,
      diasMaisAntigo: 0,
      itens: [],
      prioridade: 0,
    };
    atual.total += c.valor;
    atual.diasMaisAntigo = Math.max(atual.diasMaisAntigo, c.dias);
    atual.itens.push(c);
    mapa.set(c.paciente, atual);
  }

  const lista = [...mapa.values()];
  for (const d of lista) {
    d.itens.sort((a, b) => b.dias - a.dias);
    // Dinheiro pesa mais que tempo, mas tempo nunca é ignorado.
    d.prioridade = d.total * (1 + d.diasMaisAntigo / 60);
  }
  return lista.sort((a, b) => b.prioridade - a.prioridade);
}

export function resumoCobrancas() {
  const lista = devedores();
  const itens = lista.flatMap((d) => d.itens);
  const total = itens.reduce((s, c) => s + c.valor, 0);

  const porFaixa = FAIXAS.map((f) => {
    const dentro = itens.filter((c) => c.dias >= f.min && c.dias <= f.max);
    return {
      ...f,
      qtd: dentro.length,
      valor: dentro.reduce((s, c) => s + c.valor, 0),
      fatia: total ? (dentro.reduce((s, c) => s + c.valor, 0) / total) * 100 : 0,
    };
  });

  return {
    total,
    atendimentos: itens.length,
    pacientes: lista.length,
    reincidentes: lista.filter((d) => d.itens.length > 1).length,
    porFaixa,
    porProcedimento: agrupar(itens, (c) => c.procedimento),
    porProfissional: agrupar(itens, (c) => c.profissional),
  };
}

/** Quanto do que foi realizado em cada procedimento ficou sem pagar. */
export function taxaDeInadimplencia() {
  const realizadas = consultas.filter((c) => c.status === "realizada");
  const mapa = new Map<string, { nome: string; total: number; aberto: number; valorAberto: number }>();
  for (const c of realizadas) {
    const atual =
      mapa.get(c.procedimento) ?? { nome: c.procedimento, total: 0, aberto: 0, valorAberto: 0 };
    atual.total += 1;
    if (!c.pago) {
      atual.aberto += 1;
      atual.valorAberto += c.valor;
    }
    mapa.set(c.procedimento, atual);
  }
  return [...mapa.values()]
    .filter((p) => p.aberto > 0)
    .map((p) => ({ ...p, taxa: (p.aberto / p.total) * 100 }))
    .sort((a, b) => b.taxa - a.taxa);
}

/* ------------------------------------------------------------------ *
 * Mensagem de cobrança
 * ------------------------------------------------------------------ */
export const PIX = "contato@clinicaaurora.com.br";

export type TomCobranca = "lembrete" | "cobranca" | "ultima";

export const tomPara = (dias: number): TomCobranca =>
  dias > 60 ? "ultima" : dias > 30 ? "cobranca" : "lembrete";

export const ROTULO_TOM: Record<TomCobranca, string> = {
  lembrete: "Lembrete",
  cobranca: "Cobrança",
  ultima: "Última",
};

/**
 * Uma mensagem por paciente, com todos os atendimentos em aberto dele
 * e a chave Pix dentro. O tom muda conforme o atraso.
 */
export function mensagemPara(d: Devedor, tom = tomPara(d.diasMaisAntigo)) {
  const nome = primeiroNome(d.paciente);
  const linhas = d.itens
    .map((i) => `• ${i.procedimento} — ${dataCurta(i.data)} — ${brl(i.valor)}`)
    .join("\n");
  const varios = d.itens.length > 1;

  const abertura: Record<TomCobranca, string> = {
    lembrete: `Oi, ${nome}! Aqui é da Clínica Aurora.`,
    cobranca: `Oi, ${nome}, tudo bem? Aqui é da Clínica Aurora.`,
    ultima: `Oi, ${nome}. Aqui é da Clínica Aurora.`,
  };

  const corpo: Record<TomCobranca, string> = {
    lembrete: varios
      ? `Passando só pra lembrar que ficaram ${d.itens.length} atendimentos em aberto por aqui:`
      : `Passando só pra lembrar do pagamento do seu atendimento:`,
    cobranca: varios
      ? `Vi que ficaram ${d.itens.length} atendimentos sem pagamento registrado, o mais antigo há ${d.diasMaisAntigo} dias:`
      : `Vi que ficou um atendimento sem pagamento registrado, de ${d.diasMaisAntigo} dias atrás:`,
    ultima: varios
      ? `Ainda constam ${d.itens.length} atendimentos em aberto aqui, o mais antigo há ${d.diasMaisAntigo} dias:`
      : `Ainda consta em aberto aqui um atendimento de ${d.diasMaisAntigo} dias atrás:`,
  };

  const fecho: Record<TomCobranca, string> = {
    lembrete: `Total: *${brl(d.total)}*\nChave Pix: ${PIX}\n\nSe já tiver pago, me avisa que eu acerto aqui. Obrigada!`,
    cobranca: `Total: *${brl(d.total)}*\nChave Pix: ${PIX}\n\nConsegue resolver ainda esta semana? Se já pagou, me manda o comprovante que eu dou baixa.`,
    ultima: `Total: *${brl(d.total)}*\nChave Pix: ${PIX}\n\nPrecisamos regularizar para liberar novos agendamentos. Se ficou difícil, me fala que a gente parcela.`,
  };

  return `${abertura[tom]}\n\n${corpo[tom]}\n${linhas}\n\n${fecho[tom]}`;
}

export function linkWhatsApp(d: Devedor, texto: string) {
  const numero = d.telefone.replace(/\D/g, "");
  return `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;
}

/* ------------------------------------------------------------------ *
 * Séries para gráfico
 * ------------------------------------------------------------------ */
const INICIO_SERIE = new Date(2026, 8, 28); // segunda-feira anterior a 01/10

/** Faturamento por semana, da primeira semana de outubro até hoje. */
export function faturamentoPorSemana() {
  const baldes = new Map<number, number>();

  for (const c of consultas) {
    if (c.status !== "realizada" || !c.pago) continue;
    const [a, m, d] = c.data.split("-").map(Number);
    const semana = Math.floor(
      (new Date(a, m - 1, d).getTime() - INICIO_SERIE.getTime()) / (7 * 86_400_000),
    );
    if (semana < 0) continue;
    baldes.set(semana, (baldes.get(semana) ?? 0) + c.valor);
  }

  const ultima = Math.max(...baldes.keys());
  return Array.from({ length: ultima + 1 }, (_, i) => {
    const inicio = new Date(INICIO_SERIE.getTime() + i * 7 * 86_400_000);
    return {
      id: `s${i}`,
      rotulo: `${String(inicio.getDate()).padStart(2, "0")}/${String(
        inicio.getMonth() + 1,
      ).padStart(2, "0")}`,
      valor: baldes.get(i) ?? 0,
      mes: inicio.getMonth() + 1,
    };
  });
}

/** Versão curta, para caber no centro de uma rosca: R$ 162 mil. */
export const brlCurto = (n: number) =>
  n >= 1000 ? `R$ ${Math.round(n / 1000)} mil` : brl(n);
/* ------------------------------------------------------------------ *
 * Análise automática
 * --------------------------------------------------------------------
 * O texto da Tela 1. Não é um parágrafo fixo: as frases são montadas a
 * partir dos números do período, direção inclusive ("subiu"/"caiu").
 * Trocar o arquivo de dados muda a análise.
 *
 * É o lugar natural para plugar um modelo de verdade depois. O formato
 * do que ele precisa devolver já está definido aqui: uma manchete, dois
 * parágrafos de leitura, os destaques e as três contas que sustentam o
 * argumento.
 * ------------------------------------------------------------------ */
export interface Destaque {
  rotulo: string;
  tom: "sucesso" | "alerta" | "perda" | "neutra";
}

export interface Leitura {
  rotulo: string;
  valor: string;
  apoio: string;
  texto: string;
  tom: "perda" | "alerta" | "indigo";
}

export interface Analise {
  manchete: string;
  resumo: string;
  leitura: string[];
  destaques: Destaque[];
  contas: Leitura[];
  conclusao: string;
}

export function analiseAutomatica(): Analise {
  const d = diagnostico();
  const { atual, anterior, origens, trimestre } = d;
  const agenda = agendaFutura();

  const difConsultas = atual.consultas - anterior.consultas;
  const encolheu = difConsultas < 0;
  const ticketSubiu = d.varTicket >= 0;
  const quedas = origens.filter((o) => o.delta < 0).slice(0, 2);
  const somaQuedas = quedas.reduce((s, o) => s + Math.abs(o.delta), 0);
  const estavel = [...origens].sort(
    (a, b) => Math.abs(a.delta) - Math.abs(b.delta),
  )[0];

  const abs = (n: number) => Math.abs(n).toFixed(0);
  const mes = nomeDoMes(atual.mes);
  const anteriorNome = nomeDoMes(anterior.mes);
  const maiuscula = (s: string) => s[0].toUpperCase() + s.slice(1);

  return {
    manchete: `${maiuscula(mes)} ficou mais ${
      encolheu ? "vazio" : "cheio"
    }, não mais ${ticketSubiu ? "barato" : "caro"}.`,

    resumo: quedas.length >= 2 && encolheu
      ? `${quedas[0].nome} e ${quedas[1].nome.toLowerCase()} somam ${somaQuedas} consultas a menos. O ticket médio ${ticketSubiu ? "subiu" : "caiu"} ${abs(d.varTicket)}% no período.`
      : `A agenda teve ${abs(difConsultas)} consultas ${encolheu ? "a menos" : "a mais"}. O ticket médio ${ticketSubiu ? "subiu" : "caiu"} ${abs(d.varTicket)}%.`,

    leitura: [
      `Foram ${abs(difConsultas)} consultas ${
        encolheu ? "a menos" : "a mais"
      } que ${anteriorNome}, ${abs(d.varConsultas)}% ${
        encolheu ? "de queda" : "de alta"
      } na agenda. O ticket médio ${
        ticketSubiu ? "subiu" : "caiu"
      } ${abs(d.varTicket)}%, para ${brl(atual.ticketMedio)}: quem veio gastou ${
        ticketSubiu ? "mais" : "menos"
      }. O preço não é o problema, a quantidade de gente entrando é.`,

      quedas.length >= 2
        ? `A queda tem endereço. ${quedas[0].nome} trouxe ${abs(
            quedas[0].delta,
          )} consultas a menos e ${quedas[1].nome.toLowerCase()}, ${abs(
            quedas[1].delta,
          )}. Juntas explicam ${somaQuedas} das ${abs(
            difConsultas,
          )} que sumiram. ${estavel.nome} ficou estável.`
        : `A variação se espalhou por todas as origens, sem uma causa única.`,
    ],

    destaques: [
      {
        rotulo: `${encolheu ? "−" : "+"}${abs(difConsultas)} consultas`,
        tom: encolheu ? "perda" : "sucesso",
      },
      {
        rotulo: `Ticket médio ${ticketSubiu ? "+" : "−"}${abs(d.varTicket)}%`,
        tom: ticketSubiu ? "sucesso" : "perda",
      },
      ...quedas.map((o) => ({
        rotulo: `${o.nome} ${o.delta}`,
        tom: "alerta" as const,
      })),
    ],

    contas: [
      {
        rotulo: "Atendido e não pago",
        valor: brl(trimestre.emAberto),
        apoio: `${trimestre.emAbertoQtd} atendimentos · ${trimestre.emAbertoPacientes} pacientes`,
        texto: `${trimestre.emAbertoPct.toFixed(
          0,
        )}% do faturamento do trimestre. Trabalho já entregue, só o pagamento não entrou.`,
        tom: "perda",
      },
      {
        rotulo: "Agenda perdida",
        valor: brl(trimestre.faltasValor),
        apoio: `${trimestre.faltasQtd} faltas no trimestre`,
        texto:
          "Quase o mesmo valor do furo ao lado, mas esse não volta com uma mensagem. Exige confirmação e política.",
        tom: "alerta",
      },
      {
        rotulo: "Agenda futura",
        valor: brl(agenda.valor),
        apoio: `${agenda.qtd} consultas até 31/12`,
        texto:
          "Concentrada na segunda quinzena. Esse valor ainda depende de comparecimento.",
        tom: "indigo",
      },
    ],

    conclusao: `Comece pelo primeiro. É o único dos três que depende só de uma mensagem, e são ${brl(
      trimestre.emAberto,
    )} parados.`,
  };
}
