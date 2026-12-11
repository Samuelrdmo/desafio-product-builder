import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export function Esqueleto({ className, ...props }: ComponentProps<"div">) {
  return <div aria-hidden className={cn("bg-surface-3 motion-safe:animate-pulse rounded-controle", className)} {...props} />;
}

export function LinhasEsqueleto({ quantidade = 6 }: { quantidade?: number }) {
  return Array.from({ length: quantidade }, (_, i) => (
    <tr key={i} aria-hidden className="border-b border-hairline">
      <td className="py-4 pl-4"><Esqueleto className="h-4 w-28" /><Esqueleto className="mt-2 h-3 w-36" /></td>
      <td><Esqueleto className="h-4 w-14" /><Esqueleto className="mt-2 h-3 w-10" /></td>
      <td><Esqueleto className="h-6 w-40 rounded-full" /></td>
      <td><Esqueleto className="h-4 w-14" /><Esqueleto className="mt-2 h-3 w-12" /></td>
      <td className="text-right"><Esqueleto className="ml-auto h-4 w-20" /></td>
      <td className="py-3 pr-4 pl-3"><Esqueleto className="ml-auto size-10" /></td>
    </tr>
  ));
}

export function EsqueletoPagina({ cobrancas = false }: { cobrancas?: boolean }) {
  return (
    <div role="status" aria-label="Carregando tela" className="mx-auto w-full max-w-[1240px] space-y-6 px-4 py-6 md:px-6 lg:px-8">
      <span className="sr-only">Carregando {cobrancas ? "cobranças" : "visão geral"}…</span>
      <div><Esqueleto className="h-8 w-44" /><Esqueleto className="mt-3 h-4 w-full max-w-80" /></div>
      {!cobrancas && <div className="flex justify-between"><Esqueleto className="h-6 w-44" /><Esqueleto className="h-10 w-36" /></div>}
      <div className={cn("grid gap-4 sm:grid-cols-2", cobrancas ? "xl:grid-cols-4" : "lg:grid-cols-3")}>
        {Array.from({ length: cobrancas ? 4 : 3 }, (_, i) => <div key={i} className="rounded-card border p-5"><Esqueleto className="size-9" /><Esqueleto className="mt-5 h-3 w-32" /><Esqueleto className="mt-3 h-8 w-36" /><Esqueleto className="mt-4 h-3 w-40" />{cobrancas && <Esqueleto className="mt-6 h-2 w-full" />}</div>)}
      </div>
      {cobrancas ? <div className="rounded-card border p-5"><div className="mb-5 flex gap-4"><Esqueleto className="h-10 flex-1" /><Esqueleto className="h-10 w-48" /></div><div className="overflow-hidden"><table className="w-full min-w-[880px]"><tbody><LinhasEsqueleto /></tbody></table></div></div>
        : <><div className="rounded-card border p-5"><Esqueleto className="h-10 w-48" /><div className="mt-6 grid gap-6 sm:grid-cols-2"><div><Esqueleto className="h-7 w-4/5" /><Esqueleto className="mt-3 h-7 w-2/3" /><Esqueleto className="mt-5 h-4 w-full" /><Esqueleto className="mt-3 h-4 w-5/6" /><Esqueleto className="mt-7 h-16 w-full" /></div><Esqueleto className="h-60 w-full rounded-bloco" /></div></div><div className="grid gap-4 md:grid-cols-3"><Esqueleto className="h-64 rounded-card md:col-span-2" /><Esqueleto className="h-64 rounded-card" /></div></>}
    </div>
  );
}

export function CarregamentoInicial() {
  return <div className="bg-canvas h-dvh p-2"><div className="bg-card h-full overflow-hidden rounded-painel border"><div className="flex h-14 items-center gap-3 border-b px-4"><Esqueleto className="size-8" /><Esqueleto className="h-4 w-28" /></div><EsqueletoPagina /></div></div>;
}
