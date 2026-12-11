/**
 * Primitivos do design system Aurora.
 *
 * Forma: superfície branca e uma linha de 1px. Sem sombra — profundidade
 * aqui é borda, não blur. Raio por camada: cartão 12px, controle 6px,
 * etiqueta em pílula.
 *
 * Cor: uma primária (verde Aurora) para ação e para o dado principal. Verde,
 * âmbar e rosa só aparecem quando o número significa entrou, atrasando ou
 * perdido — sempre no mesmo formato: fundo suave, borda discreta, texto na
 * cor cheia. Uma fórmula só, para qualquer tom.
 */
import * as React from "react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { ALTURA_CONTROLE, LARGURA_ICONE, FOCO_CONTROLE, type TamanhoControle } from "./controles";

/** A fórmula de tom, usada por etiqueta, ícone e selo. */
export const TONS = {
  neutra: "border-border bg-surface-2 text-muted-foreground",
  indigo: "border-indigo/10 bg-indigo/[0.07] text-indigo",
  sucesso: "border-sucesso/10 bg-sucesso/[0.07] text-sucesso",
  alerta: "border-alerta/10 bg-alerta/[0.07] text-alerta",
  perda: "border-perda/10 bg-perda/[0.07] text-perda",
} as const;

export type Tom = keyof typeof TONS;

/* ------------------------------------------------------------------ *
 * Cartão
 * ------------------------------------------------------------------ */
export function Cartao({
  destaque = false,
  className,
  ...props
}: React.ComponentProps<"section"> & { destaque?: boolean }) {
  return (
    <section
      className={cn(
        "rounded-card border p-5",
        destaque
          ? "aurora-destaque border-indigo-forte bg-indigo text-white"
          : "bg-card border-border",
        className,
      )}
      {...props}
    />
  );
}

/* ------------------------------------------------------------------ *
 * Texto
 * ------------------------------------------------------------------ */
export function Rotulo({ className, ...props }: React.ComponentProps<"p">) {
  return <p className={cn("rotulo", className)} {...props} />;
}

export function TituloCartao({
  className,
  ...props
}: React.ComponentProps<"h2">) {
  return <h2 className={cn("text-body-lg font-medium", className)} {...props} />;
}

export function CabecalhoCartao({
  titulo,
  apoio,
  acao,
  className,
}: {
  titulo: React.ReactNode;
  apoio?: React.ReactNode;
  acao?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex items-start justify-between gap-4", className)}>
      <div className="grid min-w-0 gap-0.5">
        <TituloCartao>{titulo}</TituloCartao>
        {apoio ? (
          <p className="text-caption text-muted-foreground">{apoio}</p>
        ) : null}
      </div>
      {acao ? <div className="shrink-0">{acao}</div> : null}
    </div>
  );
}

export function Numero({
  tamanho = "lg",
  className,
  ...props
}: React.ComponentProps<"div"> & { tamanho?: "xl" | "lg" | "md" }) {
  return (
    <div
      data-numero
      className={cn(
        tamanho === "xl" && "numero-xl",
        tamanho === "lg" && "numero-lg",
        tamanho === "md" && "numero-md",
        className,
      )}
      {...props}
    />
  );
}

/* ------------------------------------------------------------------ *
 * Selo de variação
 * ------------------------------------------------------------------ */
export function SeloVariacao({
  valor,
  subirEhBom = true,
  emDestaque = false,
  descricao,
  className,
}: {
  valor: number;
  subirEhBom?: boolean;
  /** No cartão colorido, o fundo sólido preserva a cor semântica do selo. */
  emDestaque?: boolean;
  descricao?: string;
  className?: string;
}) {
  const subiu = valor >= 0;
  const positivo = subirEhBom ? subiu : !subiu;
  const Icone = subiu ? ArrowUpRight : ArrowDownRight;

  return (
    <span
      className={cn(
        "text-label inline-flex h-6 items-center gap-1 rounded-full border pr-2 pl-1.5 font-medium",
        emDestaque
          ? positivo
            ? "border-sucesso/20 bg-sucesso-soft text-sucesso"
            : "border-perda/20 bg-perda-soft text-perda"
          : positivo
            ? TONS.sucesso
            : TONS.perda,
        className,
      )}
    >
      <Icone className="size-3.5" aria-hidden />
      <span data-numero>
        {subiu ? "+" : "−"}
        {Math.abs(valor).toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%
      </span>
      {descricao && <span>{descricao}</span>}
    </span>
  );
}

/* ------------------------------------------------------------------ *
 * Ícone em quadrado — o selinho dos cartões de indicador.
 * ------------------------------------------------------------------ */
export function IconeQuadrado({
  tom = "indigo",
  className,
  ...props
}: Omit<React.ComponentProps<"span">, "color"> & {
  tom?: Tom | "cheio" | "branco";
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-8 shrink-0 items-center justify-center rounded-md border [&_svg]:size-4",
        tom === "cheio" && "aurora-destaque border-indigo-forte bg-indigo text-white",
        tom === "branco" && "border-white/20 bg-white/15 text-white",
        tom !== "cheio" && tom !== "branco" && TONS[tom],
        className,
      )}
      {...props}
    />
  );
}

/* ------------------------------------------------------------------ *
 * Cartão de indicador — a unidade do topo do dashboard.
 * Rótulo e ícone na mesma linha, número embaixo, apoio no rodapé.
 * ------------------------------------------------------------------ */
export function CartaoIndicador({
  icone,
  rotulo,
  valor,
  variacao,
  subirEhBom = true,
  rotuloVariacao,
  apoio,
  destaque = false,
  className,
}: {
  icone: React.ReactNode;
  rotulo: string;
  valor: string;
  variacao?: number;
  subirEhBom?: boolean;
  rotuloVariacao?: string;
  apoio?: string;
  destaque?: boolean;
  className?: string;
}) {
  return (
    <Cartao
      destaque={destaque}
      className={cn("grid content-start gap-3 p-4", className)}
    >
      <div className="flex items-center justify-between gap-3">
        <p
          className={cn(
            "text-body-sm truncate",
            destaque ? "text-white/90" : "text-muted-foreground",
          )}
        >
          {rotulo}
        </p>
        <IconeQuadrado tom={destaque ? "branco" : "indigo"}>
          {icone}
        </IconeQuadrado>
      </div>

      <Numero tamanho="lg" className="truncate">
        {valor}
      </Numero>

      <div className="flex min-h-5.5 flex-wrap items-center gap-2">
        {variacao !== undefined && (
          <SeloVariacao
            valor={variacao}
            subirEhBom={subirEhBom}
            emDestaque={destaque}
            descricao={rotuloVariacao}
          />
        )}
        {apoio ? (
          <p
            className={cn(
              "text-caption truncate",
              destaque ? "text-white/90" : "text-muted-foreground",
            )}
          >
            {apoio}
          </p>
        ) : null}
      </div>
    </Cartao>
  );
}

/* ------------------------------------------------------------------ *
 * Botões — borda sempre presente, mesmo quando transparente, para que
 * trocar de variante não mexa um pixel no layout.
 * ------------------------------------------------------------------ */
const BASE_BOTAO =
  "group/botao relative inline-flex shrink-0 items-center justify-center gap-2 rounded-controle border font-medium whitespace-nowrap select-none " +
  "transition-[background-color,color,border-color,box-shadow] duration-150 ease-standard " +
  FOCO_CONTROLE + " " +
  "disabled:pointer-events-none disabled:opacity-45 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4.5";

const BOTOES = {
  primario:
    "border-transparent bg-indigo text-white hover:bg-indigo-forte active:bg-indigo-forte",
  escuro:
    "border-transparent bg-foreground text-white hover:bg-foreground/90",
  soft: "border-indigo/25 bg-indigo/10 text-indigo hover:bg-indigo/16",
  claro:
    "border-border bg-surface-3 text-foreground hover:bg-surface-hover active:bg-surface-2",
  contorno:
    "border-border-strong bg-transparent text-foreground hover:bg-surface-2 active:bg-surface-3",
  fantasma:
    "border-transparent bg-transparent text-muted-foreground hover:bg-surface-hover hover:text-foreground",
  sucesso: "border-sucesso/10 bg-sucesso/[0.07] text-sucesso hover:bg-sucesso/20",
} as const;

/** Também aplicado a links de ação para manter as mesmas dimensões. */
export function estiloBotao(variante: keyof typeof BOTOES = "primario", tamanho: TamanhoControle = "md") {
  return cn(
    BASE_BOTAO,
    ALTURA_CONTROLE[tamanho],
    tamanho === "sm" ? "text-body-sm gap-1.5 px-2.5" : "text-body px-3.5",
    BOTOES[variante],
  );
}

export function Botao({
  variante = "primario",
  tamanho = "md",
  className,
  ...props
}: React.ComponentProps<"button"> & {
  variante?: keyof typeof BOTOES;
  tamanho?: TamanhoControle;
}) {
  return <button type="button" className={cn(estiloBotao(variante, tamanho), className)} {...props} />;
}

export function BotaoIcone({
  className,
  tom = "contorno",
  tamanho = "md",
  ...props
}: React.ComponentProps<"button"> & {
  tom?: keyof typeof BOTOES;
  tamanho?: TamanhoControle;
}) {
  return (
    <button
      type="button"
      className={cn(BASE_BOTAO, ALTURA_CONTROLE[tamanho], LARGURA_ICONE[tamanho], BOTOES[tom], className)}
      {...props}
    />
  );
}

/* ------------------------------------------------------------------ *
 * Etiqueta de estado — cor nunca é o único sinal, sempre tem texto.
 * ------------------------------------------------------------------ */
export function Etiqueta({
  tom = "neutra",
  className,
  ...props
}: React.ComponentProps<"span"> & { tom?: Tom }) {
  return (
    <span
      className={cn(
        "text-label inline-flex h-6 max-w-full min-w-0 items-center gap-1.5 truncate rounded-full border px-2.5 font-medium whitespace-nowrap [&_svg]:shrink-0",
        TONS[tom],
        className,
      )}
      {...props}
    />
  );
}

/* ------------------------------------------------------------------ *
 * Inicial — o avatar da linha. Pacientes são anônimos no arquivo,
 * então o quadrado mostra o número da ficha.
 * ------------------------------------------------------------------ */


export function Inicial({
  texto,
  className,
}: {
  texto: string;
  className?: string;
}) {
  const digitos = texto.replace(/\D/g, "");
  const marca = digitos ? digitos.slice(-3) : texto.slice(0, 2).toUpperCase();

  return (
    <span
      aria-hidden
      className={cn(
        "text-label flex size-8 shrink-0 items-center justify-center rounded-md border font-medium tabular-nums",
        TONS.neutra,
        className,
      )}
    >
      {marca}
    </span>
  );
}

/* ------------------------------------------------------------------ *
 * Página — a mesma caixa de respiro em toda tela: largura máxima,
 * recuo e o cabeçalho com título e apoio.
 * ------------------------------------------------------------------ */
export function Pagina({
  titulo,
  apoio,
  acoes,
  children,
  className,
}: {
  titulo: React.ReactNode;
  apoio?: React.ReactNode;
  acoes?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      id="conteudo"
      className={cn(
        "mx-auto grid w-full max-w-[1240px] content-start gap-5 px-4 py-6 md:px-6 lg:px-8",
        className,
      )}
    >
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="grid min-w-0 gap-1">
          <h1 className="text-heading-1">{titulo}</h1>
          {apoio ? (
            <p className="text-muted-foreground text-body">{apoio}</p>
          ) : null}
        </div>
        {acoes ? (
          <div className="flex flex-wrap items-center gap-2">{acoes}</div>
        ) : null}
      </header>

      {children}
    </div>
  );
}
