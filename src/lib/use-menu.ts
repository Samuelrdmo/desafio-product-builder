"use client";

import * as React from "react";
import { COOKIE_MENU } from "./acesso-demo";

const CHAVE_LEGADA = "aurora:menu-aberto";
const EVENTO = "aurora:menu-alterado";
const assinarPronto = () => () => {};
const cliente = () => true;
const servidor = () => false;

function salvarPreferencia(aberta: boolean) {
  const valor = aberta ? "1" : "0";
  document.cookie = `${COOKIE_MENU}=${valor}; Path=/; Max-Age=31536000; SameSite=Lax${location.protocol === "https:" ? "; Secure" : ""}`;
  try { localStorage.setItem(CHAVE_LEGADA, valor); } catch { /* cookie mantém a preferência */ }
}

/** O cookie permite ao servidor renderizar o menu no tamanho correto antes da hidratação. */
export function useMenu(menuInicial: boolean, possuiCookie: boolean) {
  const fallback = React.useCallback(() => menuInicial, [menuInicial]);
  const ler = React.useCallback(() => {
    const salvo = document.cookie.split("; ").find((parte) => parte.startsWith(`${COOKIE_MENU}=`))?.split("=")[1];
    if (salvo === "0" || salvo === "1") return salvo === "1";
    try {
      const legado = localStorage.getItem(CHAVE_LEGADA);
      if (legado !== null) return legado === "1";
    } catch { /* usa o valor do servidor */ }
    return menuInicial;
  }, [menuInicial]);
  const assinar = React.useCallback((notificar: () => void) => {
    window.addEventListener(EVENTO, notificar);
    window.addEventListener("storage", notificar);
    return () => { window.removeEventListener(EVENTO, notificar); window.removeEventListener("storage", notificar); };
  }, []);
  const aberta = React.useSyncExternalStore(assinar, ler, fallback);
  const pronto = React.useSyncExternalStore(assinarPronto, cliente, servidor);

  React.useEffect(() => {
    if (pronto && !possuiCookie) salvarPreferencia(aberta);
  }, [pronto, possuiCookie, aberta]);

  function alternar() {
    salvarPreferencia(!aberta);
    window.dispatchEvent(new Event(EVENTO));
  }
  return { aberta, pronto, alternar };
}
