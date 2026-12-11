/**
 * O formato de um registro de src/data/dados.json — o arquivo do desafio,
 * usado como veio, sem edição.
 *
 * O único campo que o app acrescenta é `telefone`: o arquivo original não
 * traz contato, e a Tela 2 precisa de um número para montar o link do
 * WhatsApp. Ele é derivado do número da ficha em src/lib/dados.ts e está
 * declarado no LEIA-ME.
 */
export type Status = "realizada" | "faltou" | "cancelada" | "agendada";

export type Origem =
  | "Instagram"
  | "Google"
  | "WhatsApp"
  | "Indicação"
  | "Tráfego pago";

/** Procedimentos sem valor — não entram no ticket médio. */
export const SEM_VALOR = ["Avaliação", "Retorno"];

export interface ConsultaBruta {
  id: string;
  /** ISO, "2026-11-04". */
  data: string;
  /** "14:30". */
  hora: string;
  paciente: string;
  procedimento: string;
  profissional: string;
  /** Em reais, já com desconto aplicado quando houve. */
  valor: number;
  status: Status;
  /** Só é verdadeiro em consultas realizadas. */
  pago: boolean;
  forma_pagamento: string | null;
  origem: Origem;
}

export interface Consulta extends ConsultaBruta {
  /** E.164, derivado da ficha. Usado só para montar o link do WhatsApp. */
  telefone: string;
}

/** Hoje, segundo o brief: sexta, 11/12/2026. */
export const HOJE = new Date(2026, 11, 11);
