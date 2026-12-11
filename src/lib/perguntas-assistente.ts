import type { RespostaAssistente } from "./assistente";

const normalizar = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** Roteamento explícito dos temas disponíveis nesta demonstração local. */
export function responderPergunta(
  pergunta: string,
  respostas: RespostaAssistente[],
  anterior = "resumo",
): RespostaAssistente {
  const texto = normalizar(pergunta);
  if (/janeiro|fevereiro|marco|abril|maio|junho|julho|agosto|setembro|\b20(?!26)\d{2}\b/.test(texto)) {
    return {
      id: "ajuda",
      titulo: "Esse período não está disponível nesta prévia.",
      texto: "Os dados do desafio cobrem outubro, novembro e dezembro de 2026. Posso consultar um desses meses; dezembro é parcial até 11/12.",
    };
  }
  if ((texto.match(/outubro|novembro|dezembro/g) ?? []).length > 1) {
    return {
      id: "ajuda",
      titulo: "Vamos consultar um período por vez.",
      texto: "Nesta prévia, escolha um mês para a consulta. Para entender a comparação de novembro com outubro, use “Por que novembro caiu?”.",
    };
  }
  const mesAnterior = Number(anterior.split(":")[1]) || 11;
  const mes = /outubro|\b10\b/.test(texto) ? 10
    : /dezembro|\b12\b/.test(texto) ? 12
    : /novembro|\b11\b/.test(texto) ? 11 : mesAnterior;
  const periodoExplicito = /outubro|novembro|dezembro|\b(?:10|11|12)\b/.test(texto);
  let tema = "";

  if (/cobr|pagar|pagamento|inadimpl|receber|prioridade|primeiro/.test(texto)) tema = "cobrancas";
  else if (/origem|indicacao|trafego|captacao|caiu|queda|fraco|vazio|por que/.test(texto)) tema = "origens";
  else if (/falta|perd|cancelamento/.test(texto)) tema = "faltas";
  else if (/ticket|medio|media/.test(texto)) tema = `ticket:${mes}`;
  else if (/procedimento|tratamento/.test(texto)) tema = `procedimentos:${mes}`;
  else if (/fatur|receita|entrou|caixa|dinheiro/.test(texto)) tema = `faturamento:${mes}`;
  else if (/futur|confirm|resta|agendad|proximos dias/.test(texto)) tema = "agenda";
  else if (/consulta|agenda|atendimento/.test(texto)) tema = `consultas:${mes}`;
  else if (/resumo|resum|situacao|como esta|analise|recomenda|fazer|problema/.test(texto)) {
    tema = mes === 12 ? "agenda" : mes === 10 ? "faturamento:10" : "resumo";
  } else if (periodoExplicito && /^(?:e\s+)?(?:em |no |o |como foi |quanto foi )?(outubro|novembro|dezembro)[?!.\s]*$/.test(texto)) {
    const ultimoTema = anterior.split(":")[0];
    tema = ["faturamento", "ticket", "procedimentos", "consultas"].includes(ultimoTema)
      ? `${ultimoTema}:${mes}` : `faturamento:${mes}`;
  }

  return respostas.find((r) => r.id === tema) ?? {
    id: "ajuda",
    titulo: "Vamos focar em uma pergunta sobre a clínica.",
    texto: "Nesta prévia, posso consultar faturamento, ticket médio, procedimentos, consultas, origens, faltas e cobranças. Experimente indicar também o mês: outubro, novembro ou dezembro de 2026.",
    pontos: ["Exemplo: “Quanto entrou em novembro?”", "Exemplo: “Quem devo cobrar primeiro?”"],
  };
}
