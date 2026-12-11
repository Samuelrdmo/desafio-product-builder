"use client";

import * as React from "react";

const EVENTO = "aurora:estado-local";
const memoria = new Map<string, string>();
const servidor = () => "";
const naoAssinar = () => () => {};
const clientePronto = () => true;
const servidorPendente = () => false;

/** Estado da demonstração local; nenhuma informação sai do navegador. */
export function usePersistencia<T>(chave: string, inicial: T, validar?: (valor: unknown) => valor is T) {
  const assinar = React.useCallback((notificar: () => void) => {
    const armazenamento = (e: StorageEvent) => { if (e.key === chave || e.key === null) { memoria.delete(chave); notificar(); } };
    window.addEventListener("storage", armazenamento);
    window.addEventListener(EVENTO, notificar);
    return () => { window.removeEventListener("storage", armazenamento); window.removeEventListener(EVENTO, notificar); };
  }, [chave]);

  const ler = React.useCallback(() => {
    if (memoria.has(chave)) return memoria.get(chave)!;
    try { return window.localStorage.getItem(chave) ?? ""; } catch { return ""; }
  }, [chave]);

  const serializado = React.useSyncExternalStore(assinar, ler, servidor);
  const pronto = React.useSyncExternalStore(naoAssinar, clientePronto, servidorPendente);
  const valor = React.useMemo(() => {
    try {
      const salvo: unknown = JSON.parse(serializado);
      if (validar) return validar(salvo) ? salvo : inicial;
      return salvo && typeof salvo === "object" && !Array.isArray(salvo) ? salvo as T : inicial;
    } catch { return inicial; }
  }, [serializado, inicial, validar]);

  const gravar = React.useCallback((proximo: T) => {
    const texto = JSON.stringify(proximo);
    memoria.set(chave, texto);
    try { window.localStorage.setItem(chave, texto); } catch { /* mantém em memória */ }
    window.dispatchEvent(new Event(EVENTO));
  }, [chave]);

  return { valor, gravar, pronto };
}
