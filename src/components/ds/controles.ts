/** Escala compartilhada por botões, campos e selects. */
export type TamanhoControle = "sm" | "md" | "lg";

export const ALTURA_CONTROLE: Record<TamanhoControle, string> = {
  sm: "h-8",
  md: "h-10",
  lg: "h-11",
};

export const LARGURA_ICONE: Record<TamanhoControle, string> = {
  sm: "w-8",
  md: "w-10",
  lg: "w-11",
};

export const FOCO_CONTROLE =
  "outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/22";

export const BASE_CAMPO =
  "text-body rounded-controle border border-border-strong bg-surface px-3 py-0 transition-colors " +
  "placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-45 " +
  FOCO_CONTROLE;
