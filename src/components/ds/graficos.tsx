/**
 * Gráficos do design system Aurora.
 *
 * Feitos à mão (divs e SVG). São três formas simples e nenhuma lib de
 * gráfico entrega os detalhes que importam aqui — barra clicável que
 * filtra a lista, rosca com legenda numérica — sem 40 kB de dependência.
 *
 * O valor de cada barra aparece ao passar o mouse, em CSS, sem estado.
 */
import * as React from "react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ *
 * Gráfico de barras
 * ------------------------------------------------------------------ */
export interface Barra {
  id: string;
  rotulo: string;
  valor: number;
  destaque?: boolean;
}

export function GraficoBarras({
  barras,
  formatar,
  formatarEixo,
  altura = 230,
  preencher = false,
  linhas = 4,
  className,
}: {
  barras: Barra[];
  formatar: (n: number) => string;
  formatarEixo?: (n: number) => string;
  altura?: number;
  /** Cresce com o cartão, mantendo altura mínima quando os cartões empilham. */
  preencher?: boolean;
  linhas?: number;
  className?: string;
}) {
  const maximo = Math.max(...barras.map((b) => b.valor), 1);
  // Arredonda o topo para cima, para o eixo ter números redondos.
  const passo = Math.pow(10, Math.floor(Math.log10(maximo))) / 2;
  const topo = Math.ceil(maximo / passo) * passo;
  const eixo = formatarEixo ?? formatar;

  const ticks = Array.from({ length: linhas + 1 }, (_, i) => (topo / linhas) * i)
    .reverse();

  return (
    <div
      className={cn(
        "grid grid-cols-[auto_minmax(0,1fr)] grid-rows-[minmax(0,1fr)_auto] gap-x-3 gap-y-2.5",
        preencher && "min-h-0 flex-1",
        className,
      )}
      style={preencher ? { minHeight: altura + 24 } : { gridTemplateRows: `${altura}px auto` }}
    >
      <ul
        className="text-muted-foreground text-caption col-start-1 row-start-1 flex flex-col justify-between tabular-nums"
        aria-hidden
      >
        {ticks.map((t) => (
          <li key={t} className="-translate-y-1/2 first:translate-y-0 last:-translate-y-full">
            {eixo(t)}
          </li>
        ))}
      </ul>

        <div className="relative col-start-2 row-start-1 min-h-0 min-w-0">
          {ticks.map((t, i) => (
            <span
              key={t}
              aria-hidden
              className="bg-hairline absolute inset-x-0 h-px"
              style={{ top: `${(i / linhas) * 100}%` }}
            />
          ))}

          <div className="absolute inset-0 flex items-end gap-[6px]">
            {barras.map((b) => (
              <div
                key={b.id}
                className="group relative flex h-full min-w-0 flex-1 items-end"
              >
                <span
                  className="sr-only"
                  aria-label={`${b.rotulo}: ${formatar(b.valor)}`}
                />
                <span
                  className={cn(
                    "w-full rounded-t-sm transition-colors",
                    b.destaque
                      ? "bg-indigo"
                      : "bg-indigo-claro group-hover:bg-indigo",
                  )}
                  style={{ height: `${Math.max((b.valor / topo) * 100, 1.5)}%` }}
                />
                <span
                  data-numero
                  className="bg-foreground pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 -translate-x-1/2 rounded-md px-2 py-1 text-caption font-medium whitespace-nowrap text-white opacity-0 shadow-2 transition group-hover:opacity-100"
                >
                  {formatar(b.valor)}
                </span>
              </div>
            ))}
          </div>
        </div>

        <ul className="text-muted-foreground text-caption col-start-2 row-start-2 flex min-w-0 gap-[6px]">
          {barras.map((b) => (
            <li
              key={b.id}
              className={cn(
                "min-w-0 flex-1 truncate text-center",
                b.destaque && "text-foreground font-semibold",
              )}
            >
              {b.rotulo}
            </li>
          ))}
        </ul>
    </div>
  );
}

/* ------------------------------------------------------------------ *
 * Rosca
 * ------------------------------------------------------------------ */
export interface FatiaRosca {
  nome: string;
  valor: number;
  cor: string;
}

export function Rosca({
  fatias,
  formatar,
  centroRotulo,
  centroValor,
  className,
}: {
  fatias: FatiaRosca[];
  formatar: (n: number) => string;
  centroRotulo?: string;
  centroValor?: string;
  className?: string;
}) {
  const total = fatias.reduce((s, f) => s + f.valor, 0) || 1;
  const raio = 56;
  const circunferencia = 2 * Math.PI * raio;

  const segmentos = fatias.map((f, indice) => {
    const fracao = f.valor / total;
    const acumulado = fatias.slice(0, indice).reduce((soma, fatia) => soma + fatia.valor / total, 0);
    return {
      ...f,
      fracao,
      dash: fracao * circunferencia,
      offset: -acumulado * circunferencia,
    };
  });

  return (
    <div className={cn("flex flex-col items-center gap-5", className)}>
      <div className="relative shrink-0">
        <svg viewBox="0 0 140 140" className="size-[168px]" role="presentation">
          <g transform="rotate(-90 70 70)">
            {segmentos.map((s) => (
              <circle
                key={s.nome}
                cx={70}
                cy={70}
                r={raio}
                fill="none"
                stroke={s.cor}
                strokeWidth={20}
                strokeDasharray={`${Math.max(s.dash - 2, 0)} ${circunferencia}`}
                strokeDashoffset={s.offset}
                strokeLinecap="butt"
              />
            ))}
          </g>
        </svg>
        {(centroValor || centroRotulo) && (
          <div className="absolute inset-0 flex flex-col items-center justify-center px-9 text-center">
            {centroValor && (
              <span data-numero className="text-body font-semibold">
                {centroValor}
              </span>
            )}
            {centroRotulo && (
              <span className="text-muted-foreground text-caption">
                {centroRotulo}
              </span>
            )}
          </div>
        )}
      </div>

      <ul className="w-full space-y-2.5">
        {segmentos.map((s) => (
          <li key={s.nome} className="text-body-sm flex items-center gap-2.5">
            <span
              aria-hidden
              className="size-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: s.cor }}
            />
            <span className="min-w-0 flex-1 truncate">{s.nome}</span>
            <span data-numero className="font-semibold">
              {formatar(s.valor)}
            </span>
            <span
              data-numero
              className="text-muted-foreground text-caption w-9 text-right"
            >
              {Math.round(s.fracao * 100)}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ------------------------------------------------------------------ *
 * Barra de progresso
 * ------------------------------------------------------------------ */
export function BarraProgresso({
  fracao,
  cor = "var(--indigo)",
  className,
}: {
  fracao: number;
  cor?: string;
  className?: string;
}) {
  return (
    <div className={cn("bg-surface-3 h-1.5 overflow-hidden rounded-chip", className)}>
      <div
        className="h-full rounded-chip transition-[width] duration-500"
        style={{
          width: `${Math.max(Math.min(fracao, 1), 0) * 100}%`,
          backgroundColor: cor,
        }}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ *
 * Barra empilhada horizontal — distribuição em faixas.
 * ------------------------------------------------------------------ */
export interface Faixa {
  id: string;
  rotulo: string;
  valor: number;
  qtd: number;
  cor: string;
}

export function BarraFaixas({
  faixas,
  formatar,
  className,
}: {
  faixas: Faixa[];
  formatar: (n: number) => string;
  className?: string;
}) {
  const total = faixas.reduce((s, f) => s + f.valor, 0) || 1;

  return (
    <div className={cn("space-y-3", className)}>
      <div className="flex h-2.5 gap-1 overflow-hidden">
        {faixas.map((f) =>
          f.valor > 0 ? (
            <span
              key={f.id}
              className="rounded-chip"
              style={{
                width: `${(f.valor / total) * 100}%`,
                backgroundColor: f.cor,
              }}
            />
          ) : null,
        )}
      </div>
      <ul className="space-y-1.5">
        {faixas.map((f) => (
          <li key={f.id} className="text-body-sm flex items-center gap-2">
            <span
              aria-hidden
              className="size-2 shrink-0 rounded-full"
              style={{ backgroundColor: f.cor }}
            />
            <span className="text-muted-foreground flex-1">{f.rotulo}</span>
            <span data-numero className="font-semibold">
              {formatar(f.valor)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ------------------------------------------------------------------ *
 * Mini curva — para previsão dentro de cartão pequeno.
 * ------------------------------------------------------------------ */
export function MiniCurva({
  pontos,
  cor = "var(--indigo)",
  className,
  altura = 64,
}: {
  pontos: number[];
  cor?: string;
  className?: string;
  altura?: number;
}) {
  const id = React.useId().replace(/:/g, "");
  if (pontos.length < 2) return null;

  const largura = 200;
  const max = Math.max(...pontos);
  const min = Math.min(...pontos);
  const faixa = max - min || 1;
  const px = (i: number) => 4 + (i / (pontos.length - 1)) * (largura - 8);
  const py = (v: number) => altura - 8 - ((v - min) / faixa) * (altura - 22);

  const linha = pontos
    .map((v, i) => {
      if (i === 0) return `M ${px(0)} ${py(v)}`;
      const meio = (px(i - 1) + px(i)) / 2;
      return `C ${meio} ${py(pontos[i - 1])}, ${meio} ${py(v)}, ${px(i)} ${py(v)}`;
    })
    .join(" ");

  return (
    <svg
      viewBox={`0 0 ${largura} ${altura}`}
      className={cn("w-full", className)}
      role="presentation"
    >
      <defs>
        <linearGradient id={`g-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={cor} stopOpacity={0.22} />
          <stop offset="100%" stopColor={cor} stopOpacity={0} />
        </linearGradient>
      </defs>
      <path d={`${linha} L ${largura} ${altura} L 0 ${altura} Z`} fill={`url(#g-${id})`} />
      <path
        d={linha}
        fill="none"
        stroke={cor}
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
