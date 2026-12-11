"use client";

import { useEffect, useState, type ReactNode } from "react";
import { EsqueletoPagina } from "./esqueletos";

/** Um segundo de carregamento ilustrativo a cada entrada em uma tela. */
export function TransicaoTela({ caminho, children }: { caminho: string; children: ReactNode }) {
  const [pronto, setPronto] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setPronto(true), 1000);
    return () => window.clearTimeout(timer);
  }, []);
  return <>
    {!pronto && <EsqueletoPagina cobrancas={caminho === "/cobrancas"} />}
    <div hidden={!pronto} aria-hidden={!pronto}>{children}</div>
  </>;
}
